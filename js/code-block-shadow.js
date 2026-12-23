/* Code blocks (Noam 21/12): Mintlify draws the code inside a shadow root,
   out of reach of custom.css, with a 28px line height and a 12px inset.
   This adds our rules to each block's shadow root: a 24px line height
   (Noam: 28px too airy, 20.8px too tight), and the code flush with the
   block's title, or 16px after the line numbers. The numbers' column is in custom.css
   (`.cb-pre`, `.cb-g`), on the same --cb-gutter and line height. */
(function () {
  if (typeof CSSStyleSheet === "undefined" || !("adoptedStyleSheets" in Document.prototype)) return;

  var sheet = new CSSStyleSheet();
  sheet.replaceSync(
    ".cb-code { padding-inline: 0 16px; line-height: 24px; }" +
    ":host([data-gutter]) .cb-code { padding-inline-start: calc(var(--cb-gutter) + 16px); }" +
    ":host([data-gutter]) cb-l { margin-inline-start: calc(-16px - var(--cb-gutter)); padding-inline-start: calc(var(--cb-gutter) + 16px); }"
  );

  function sync() {
    var hosts = document.querySelectorAll("article [data-cb-host]");
    for (var i = 0; i < hosts.length; i++) {
      var root = hosts[i].shadowRoot;
      if (!root || root.adoptedStyleSheets.indexOf(sheet) !== -1) continue;
      root.adoptedStyleSheets = root.adoptedStyleSheets.concat(sheet);
    }
  }

  sync();
  setInterval(sync, 300);
})();
