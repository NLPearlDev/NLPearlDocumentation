// The top bar's search and its Docs | API Reference tabs, at the top of the menu.
// css/custom.css hides the bar from 63.875rem up and draws these ("Top of the
// menu"). Each click goes to Mintlify's own control, hidden with the bar: the
// switch clicks its tab (same page change, no reload), the box opens its search.
(function () {
  var IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

  function nativeTabs() {
    return Array.prototype.slice.call(
      document.querySelectorAll('[data-layout-item="navbar"] a[data-layout-item="tabs-item"]')
    );
  }

  function nativeSearch() {
    return document.querySelector('[data-layout-item="navbar"] [data-layout-item="search-entry"]');
  }

  // The chosen option follows Mintlify's: its tab carries aria-current="true".
  function update(box) {
    var tabs = nativeTabs();
    var links = box.querySelectorAll('.nl-segmented a');
    var index = 0;
    for (var i = 0; i < links.length; i++) {
      if (tabs[i] && tabs[i].getAttribute('aria-current') === 'true') {
        links[i].setAttribute('aria-current', 'page');
        index = i;
      } else {
        links[i].removeAttribute('aria-current');
      }
    }
    var track = box.querySelector('.nl-segmented');
    if (track.style.getPropertyValue('--nl-seg-index') !== String(index)) {
      track.style.setProperty('--nl-seg-index', String(index));
    }
  }

  function build() {
    var logoRow = document.querySelector('[data-layout-item="sidebar"] > div:has(> [data-layout-item="logo"])');
    var tabs = nativeTabs();
    var search = nativeSearch();
    if (!logoRow || !tabs.length || !search) return;

    var box = document.createElement('div');
    box.className = 'nl-nav-top';

    var track = document.createElement('div');
    track.className = 'nl-segmented';
    tabs.forEach(function (tab, i) {
      var link = document.createElement('a');
      link.href = tab.getAttribute('href');
      link.textContent = tab.textContent.trim();
      link.addEventListener('click', function (event) {
        // A new tab or window: the browser does it with the href.
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        var own = nativeTabs()[i];
        if (!own) return;
        event.preventDefault();
        own.click();
      });
      track.appendChild(link);
    });

    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'nl-search';
    var icon = search.querySelector('svg');
    if (icon) button.appendChild(icon.cloneNode(true));
    var label = document.createElement('span');
    label.textContent = 'Search';
    button.appendChild(label);
    var keys = document.createElement('kbd');
    keys.textContent = IS_MAC ? '⌘K' : 'Ctrl K';
    button.appendChild(keys);
    button.addEventListener('click', function () {
      var own = nativeSearch();
      if (own) own.click();
    });

    box.appendChild(track);
    box.appendChild(button);
    // Set before it is shown, so the pill does not slide in on arrival.
    update(box);
    logoRow.insertAdjacentElement('afterend', box);
  }

  // Mintlify redraws the menu when you change pages: check every 300ms.
  function sync() {
    var box = document.querySelector('[data-layout-item="sidebar"] .nl-nav-top');
    if (box) update(box);
    else build();
  }

  sync();
  setInterval(sync, 300);
})();
