(function () {
  'use strict';

  function isExcludedHeading(heading, tocNav) {
    if (!heading) return true;
    if (typeof heading.closest === 'function') {
      return Boolean(
        heading.closest('.footnotes') ||
          heading.closest('.post-header') ||
          heading.closest('#post-toc')
      );
    }
    var cur = heading.parentElement;
    while (cur) {
      if (
        cur === tocNav ||
        (cur.classList &&
          (cur.classList.contains('footnotes') || cur.classList.contains('post-header')))
      ) {
        return true;
      }
      cur = cur.parentElement;
    }
    return false;
  }

  function buildToc(article) {
    var tocNav = document.getElementById('post-toc');
    if (!tocNav || !article) return;

    var rawHeadings = article.querySelectorAll('h2, h3');
    var headings = [];
    for (var i = 0; i < rawHeadings.length; i += 1) {
      var h = rawHeadings[i];
      if (!isExcludedHeading(h, tocNav) && h.textContent.trim().length > 0) {
        headings.push(h);
      }
    }

    if (headings.length < 3) return;

    var usedIds = new Set();
    var details = document.createElement('details');
    details.className = 'toc-details';

    var summary = document.createElement('summary');
    summary.appendChild(document.createTextNode('목차 '));
    var countSpan = document.createElement('span');
    countSpan.className = 'toc-count';
    countSpan.textContent = '(' + headings.length + ')';
    summary.appendChild(countSpan);
    details.appendChild(summary);

    var list = document.createElement('ol');
    list.className = 'toc-list';

    for (var j = 0; j < headings.length; j += 1) {
      var heading = headings[j];
      var id = (heading.id || '').trim();
      if (!id || usedIds.has(id)) {
        var idx = j + 1;
        var candidate = 'toc-heading-' + idx;
        while (usedIds.has(candidate)) {
          idx += 1;
          candidate = 'toc-heading-' + idx;
        }
        id = candidate;
        heading.id = id;
      }
      usedIds.add(id);

      var li = document.createElement('li');
      if (heading.tagName === 'H3') {
        li.className = 'toc-item-h3';
      }

      var link = document.createElement('a');
      link.href = '#' + id;
      link.textContent = heading.textContent.trim();
      li.appendChild(link);
      list.appendChild(li);
    }

    details.appendChild(list);
    if (typeof tocNav.replaceChildren === 'function') {
      tocNav.replaceChildren(details);
    } else {
      tocNav.textContent = '';
      tocNav.appendChild(details);
    }
    tocNav.hidden = false;
    tocNav.removeAttribute('hidden');
  }

  function fallbackCopy(text) {
    return new Promise(function (resolve, reject) {
      var textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      try {
        textarea.select();
        if (typeof textarea.setSelectionRange === 'function') {
          textarea.setSelectionRange(0, text.length);
        }
        var ok = typeof document.execCommand === 'function' && document.execCommand('copy');
        document.body.removeChild(textarea);
        if (ok) {
          resolve();
        } else {
          reject(new Error('execCommand copy failed'));
        }
      } catch (err) {
        if (textarea.parentNode) {
          document.body.removeChild(textarea);
        }
        reject(err);
      }
    });
  }

  function copyText(text) {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      return navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopy(text);
      });
    }
    return fallbackCopy(text);
  }

  function enhanceCodeBlocks(article) {
    if (!article) return;

    var pres = article.querySelectorAll('pre');
    for (var i = 0; i < pres.length; i += 1) {
      var pre = pres[i];
      var parent = pre.parentElement;
      var host;

      if (parent && parent.classList && parent.classList.contains('highlight')) {
        host = parent;
      } else {
        host = document.createElement('div');
        host.className = 'code-block';
        if (parent) {
          parent.insertBefore(host, pre);
        }
        host.appendChild(pre);
      }

      if (host.querySelector('.code-copy-btn')) continue;

      host.classList.add('code-block-host');

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'code-copy-btn';
      btn.setAttribute('aria-label', '코드 복사');
      btn.textContent = '복사';

      (function (button, preEl) {
        var resetTimer = null;
        button.addEventListener('click', function () {
          var codeEl = preEl.querySelector('code');
          var text = codeEl ? codeEl.textContent : preEl.textContent;

          if (resetTimer) {
            clearTimeout(resetTimer);
            resetTimer = null;
          }

          copyText(text).then(
            function () {
              button.textContent = '복사됨';
              button.setAttribute('aria-label', '코드 복사됨');
              button.classList.add('is-copied');
              resetTimer = setTimeout(function () {
                button.textContent = '복사';
                button.setAttribute('aria-label', '코드 복사');
                button.classList.remove('is-copied');
                resetTimer = null;
              }, 1800);
            },
            function () {
              button.textContent = '실패';
              button.setAttribute('aria-label', '복사 실패');
              button.classList.remove('is-copied');
              resetTimer = setTimeout(function () {
                button.textContent = '복사';
                button.setAttribute('aria-label', '코드 복사');
                resetTimer = null;
              }, 1800);
            }
          );
        });
      })(btn, pre);

      host.appendChild(btn);
    }
  }

  function initPostEnhancements() {
    var article = document.querySelector('main article');
    if (!article) return;
    buildToc(article);
    enhanceCodeBlocks(article);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPostEnhancements);
  } else {
    initPostEnhancements();
  }
})();
