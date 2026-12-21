// NLPearl web chat widget, on every page of the docs.
// Mintlify loads every .js file of the repo on every page, so the widget is added here.
(function () {
  // The widget follows the docs theme: Mintlify puts the "dark" class on <html>.
  function docsTheme() {
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
  }

  function addWidget() {
    if (document.querySelector('nlpearl-wex')) return;

    var widget = document.createElement('nlpearl-wex');
    widget.setAttribute('widget-key', 'wk_hs8F6Nz-oR4mp1jsYkDqUPRK');
    widget.setAttribute('agent-name', 'Pearl');
    widget.setAttribute('theme', docsTheme());
    widget.setAttribute('mode', 'vertical');
    widget.setAttribute('chat-color', '#9BC15E');
    // The Wave orb behind frosted glass that bends the page (Noam 21/12).
    widget.setAttribute('orb', 'wave');
    widget.setAttribute('glass', '');
    widget.setAttribute('frost', '3');
    widget.setAttribute('lens', '100');
    document.body.appendChild(widget);

    new MutationObserver(function () {
      var theme = docsTheme();
      if (widget.getAttribute('theme') !== theme) widget.setAttribute('theme', theme);
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    var script = document.createElement('script');
    script.src = 'https://assets.nlpearl.ai/nlpearl-wex/wex.js';
    script.async = true;
    document.body.appendChild(script);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addWidget);
  } else {
    addWidget();
  }
})();
