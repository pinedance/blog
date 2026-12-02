(function () {
  'use strict';

  var footnotesContainer = document.querySelector('.footnotes');
  var popup = document.querySelector('.note');
  if (!footnotesContainer || !popup) {
    return;
  }

  var list = footnotesContainer.querySelector('ol');
  if (!list) {
    return;
  }

  var activeTrigger = null;

  function closeNote() {
    popup.classList.remove('shown');
    if (activeTrigger) {
      activeTrigger.classList.remove('open');
      activeTrigger.setAttribute('aria-expanded', 'false');
      activeTrigger = null;
    }
  }

  function openNote(trigger) {
    if (activeTrigger && activeTrigger !== trigger) {
      activeTrigger.classList.remove('open');
      activeTrigger.setAttribute('aria-expanded', 'false');
    }

    popup.innerHTML = trigger.getAttribute('data-note') || '';
    popup.classList.add('shown');
    trigger.classList.add('open');
    trigger.setAttribute('aria-expanded', 'true');
    activeTrigger = trigger;
  }

  var items = Array.prototype.slice.call(list.children);
  for (var i = items.length - 1; i >= 0; i--) {
    var noteItem = items[i];
    var rawId = noteItem.getAttribute('id');
    if (!rawId) {
      continue;
    }

    var noteId = rawId.replace(/^fn:/, '');
    var refLink = document.getElementById('fnref:' + noteId);
    if (!refLink || !refLink.parentNode) {
      continue;
    }

    var reverseLinks = noteItem.querySelectorAll('.reversefootnote');
    for (var j = 0; j < reverseLinks.length; j++) {
      reverseLinks[j].remove();
    }

    var trigger = document.createElement('span');
    trigger.setAttribute('data-note', noteItem.innerHTML.trim());
    trigger.setAttribute('role', 'button');
    trigger.setAttribute('tabindex', '0');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-label', '각주 ' + noteId);
    trigger.textContent = noteId;

    trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      if (this.classList.contains('open')) {
        closeNote();
      } else {
        openNote(this);
      }
    });

    trigger.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        if (this.classList.contains('open')) {
          closeNote();
        } else {
          openNote(this);
        }
      }
    });

    refLink.parentNode.replaceChild(trigger, refLink);
  }

  popup.addEventListener('click', function (e) {
    e.stopPropagation();
  });

  document.addEventListener('click', function () {
    if (activeTrigger) {
      closeNote();
    }
  });

  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Escape' || e.keyCode === 27) && activeTrigger) {
      closeNote();
    }
  });
})();
