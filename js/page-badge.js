// "Voice Pearls only" / "Text Pearls only" next to a node page's title (Noam
// 21/12). The page says it at its top with
//   <div className="nl-only" data-only="voice">Voice Pearls only</div>
// and Mintlify's title comes from the frontmatter, so this puts a copy of it
// at the end of the title. css/custom.css draws the pill, and hides the
// page's own once the copy is in (without this script, that one shows).
(function () {
  function sync() {
    var title = document.querySelector('[data-layout-item="page-title"]');
    if (!title) return;
    var marker = document.querySelector('article .nl-only');
    var pill = title.querySelector('.nl-only-pill');
    var want = marker ? marker.getAttribute('data-only') + '|' + marker.textContent.trim() : '';
    var have = pill ? pill.getAttribute('data-key') : '';
    if (want === have) return;
    if (pill) pill.remove();
    if (!marker) return;

    pill = document.createElement('span');
    pill.className = 'nl-only-pill';
    pill.setAttribute('data-only', marker.getAttribute('data-only'));
    pill.setAttribute('data-key', want);
    var icon = document.createElement('span');
    icon.className = 'nl-only-icon';
    icon.setAttribute('aria-hidden', 'true');
    pill.appendChild(icon);
    pill.appendChild(document.createTextNode(marker.textContent.trim()));
    title.appendChild(pill);
  }

  // Mintlify changes pages without reloading: check every 300ms, as
  // nav-top.js does for the menu.
  sync();
  setInterval(sync, 300);
})();
