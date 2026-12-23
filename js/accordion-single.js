// One accordion open at a time in a group (Noam 21/12): opening one closes the
// others of the same <AccordionGroup>. Mintlify does not offer it, so each
// open sibling is closed through its own head, as a click would: Mintlify
// keeps its state, its animation and its aria-expanded.
(function () {
  var closing = false;

  document.addEventListener('click', function (event) {
    if (closing) return;
    var head = event.target.closest && event.target.closest('[data-component-item="accordion-trigger"]');
    if (!head) return;
    var item = head.closest('[data-component-item="accordion-item"]');
    var group = item && item.parentElement;
    if (!group || group.getAttribute('data-component-item') !== 'accordion') return;

    // Mintlify updates the head after this click: read it on the next frame.
    requestAnimationFrame(function () {
      if (head.getAttribute('aria-expanded') !== 'true') return;
      closing = true;
      var items = group.children;
      for (var i = 0; i < items.length; i++) {
        if (items[i] === item) continue;
        var other = items[i].querySelector(':scope > * > [data-component-item="accordion-trigger"][aria-expanded="true"]');
        if (other) other.click();
      }
      closing = false;
    });
  });
})();
