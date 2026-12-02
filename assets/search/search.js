(function () {
  'use strict';

  var DEBOUNCE_MS = 150;
  var MAX_RESULTS = 20;

  var searchInput = document.getElementById('search-input');
  var searchResults = document.getElementById('search-results');
  var searchClear = document.getElementById('search-clear');

  if (!searchInput || !searchResults || !searchClear) {
    return;
  }

  var searchContainer = searchInput.closest('.search-container');
  var scriptEl = document.getElementById('blog-search-script');
  var rawBaseUrl = scriptEl ? (scriptEl.getAttribute('data-baseurl') || '') : '';
  var baseUrl = rawBaseUrl.replace(/\/+$/, '');

  var indexPromise = null;
  var indexState = null;
  var debounceTimer = null;

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.onload = resolve;
      script.onerror = function () {
        reject(new Error('Failed to load script: ' + src));
      };
      document.head.appendChild(script);
    });
  }

  function ensureIndex() {
    if (indexState) {
      return Promise.resolve(indexState);
    }
    if (indexPromise) {
      return indexPromise;
    }

    var metadataPromise = fetch(baseUrl + '/assets/search/metadata.json').then(function (response) {
      if (!response.ok) {
        throw new Error('Failed to load search metadata: ' + response.status);
      }
      return response.json();
    });

    var lunrPromise = loadScript(baseUrl + '/assets/search/lunr/lunr.min.js').then(function () {
      return loadScript(baseUrl + '/assets/search/lunr/lunr.ngram.js');
    });

    indexPromise = Promise.all([metadataPromise, lunrPromise]).then(function (loaded) {
      var docs = loaded[0];
      var store = Object.create(null);

      var idx = window.lunr(function () {
        this.use(window.lunr.ngram);
        this.ref('url');
        this.field('title', { boost: 10 });
        this.field('categories', { boost: 5 });
        this.field('tags', { boost: 5 });
        this.field('body');

        docs.forEach(function (doc) {
          store[doc.url] = doc;
          this.add({
            url: doc.url,
            title: doc.title || '',
            categories: Array.isArray(doc.categories) ? doc.categories.join(' ') : '',
            tags: Array.isArray(doc.tags) ? doc.tags.join(' ') : '',
            body: doc.body || ''
          });
        }, this);
      });

      indexState = { idx: idx, store: store, docs: docs };
      return indexState;
    }).catch(function (err) {
      indexPromise = null;
      throw err;
    });

    return indexPromise;
  }

  function fallbackLiteralSearch(docs, query) {
    var needle = query.trim().toLowerCase();
    if (!needle) {
      return [];
    }

    var titleMatches = [];
    var otherMatches = [];

    for (var i = 0; i < docs.length; i++) {
      var doc = docs[i];
      var title = (doc.title || '').toLowerCase();
      if (title.indexOf(needle) !== -1) {
        titleMatches.push({ ref: doc.url });
        continue;
      }

      var categories = Array.isArray(doc.categories) ? doc.categories.join(' ').toLowerCase() : '';
      var tags = Array.isArray(doc.tags) ? doc.tags.join(' ').toLowerCase() : '';
      var body = (doc.body || '').toLowerCase();

      if (categories.indexOf(needle) !== -1 || tags.indexOf(needle) !== -1 || body.indexOf(needle) !== -1) {
        otherMatches.push({ ref: doc.url });
      }
    }

    return titleMatches.concat(otherMatches);
  }

  function showStatusMessage(message) {
    var li = document.createElement('li');
    li.textContent = message;
    searchResults.replaceChildren(li);
    searchResults.style.display = 'block';
    searchInput.setAttribute('aria-expanded', 'true');
  }

  function renderResults(items) {
    if (!items.length) {
      showStatusMessage('No results found.');
      return;
    }

    var fragment = document.createDocumentFragment();
    var limit = Math.min(items.length, MAX_RESULTS);

    for (var i = 0; i < limit; i++) {
      var item = items[i];
      var li = document.createElement('li');
      var link = document.createElement('a');
      var meta = document.createElement('p');

      link.setAttribute('href', item.url);
      link.textContent = item.title || item.url;
      meta.textContent = item.date || '';

      li.appendChild(link);
      li.appendChild(meta);
      fragment.appendChild(li);
    }

    searchResults.replaceChildren(fragment);
    searchResults.style.display = 'block';
    searchInput.setAttribute('aria-expanded', 'true');
  }

  function hideResults() {
    searchResults.style.display = 'none';
    searchInput.setAttribute('aria-expanded', 'false');
  }

  function clearSearch() {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    searchInput.value = '';
    searchResults.replaceChildren();
    hideResults();
    searchClear.style.display = 'none';
  }

  function executeSearch(query) {
    var trimmed = query.trim();
    if (!trimmed) {
      hideResults();
      searchClear.style.display = query.length > 0 ? 'block' : 'none';
      return;
    }

    searchClear.style.display = 'block';
    if (!indexState) {
      showStatusMessage('Loading search index...');
    }

    ensureIndex().then(function (state) {
      if (searchInput.value.trim() !== trimmed) {
        return;
      }

      var rawResults = [];
      try {
        rawResults = state.idx.search(trimmed);
      } catch (_) {
        rawResults = [];
      }

      if (!rawResults.length) {
        rawResults = fallbackLiteralSearch(state.docs, trimmed);
      }

      var resolved = [];
      for (var i = 0; i < rawResults.length; i++) {
        var doc = state.store[rawResults[i].ref];
        if (doc) {
          resolved.push(doc);
        }
      }

      renderResults(resolved);
    }).catch(function () {
      if (searchInput.value.trim() === trimmed) {
        showStatusMessage('Failed to load search index.');
      }
    });
  }

  searchInput.addEventListener('focus', function () {
    ensureIndex().catch(function () {});
    if (searchInput.value.trim()) {
      executeSearch(searchInput.value);
    }
  });

  searchInput.addEventListener('input', function () {
    var query = searchInput.value;
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }

    if (query.length === 0) {
      clearSearch();
      return;
    }

    searchClear.style.display = 'block';
    debounceTimer = setTimeout(function () {
      executeSearch(query);
    }, DEBOUNCE_MS);
  });

  searchInput.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.keyCode === 27) {
      clearSearch();
    }
  });

  searchClear.addEventListener('click', function () {
    clearSearch();
    searchInput.focus();
  });

  document.addEventListener('click', function (e) {
    if (searchContainer && !searchContainer.contains(e.target)) {
      hideResults();
    }
  });
})();
