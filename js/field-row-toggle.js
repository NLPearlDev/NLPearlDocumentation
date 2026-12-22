/* Endpoint pages (Noam 22/12): an object's whole row opens its fields, not
   only the chevron. Mintlify's name is a button that copies a link to the
   field: on these rows a click on it opens the row too, and the keyboard
   still copies the link. Links in the description keep their own click, and
   selecting text does not open the row. The hover is in custom.css. */
(function () {
  var FIELD = '[data-component-item="api-field"]';
  var CELL = '[data-component-item="field-header"], [data-component-item="field-body"]';
  var TRIGGER = ':scope > [data-component-item="field-children"] > [data-component-item="field-children-trigger"]';

  function triggerOf(target) {
    var cell = target.closest(CELL);
    var field = cell ? cell.parentElement : target;
    return field && field.matches(FIELD) ? field.querySelector(TRIGGER) : null;
  }

  document.addEventListener(
    "click",
    function (event) {
      /* detail is 0 for the keyboard, and for the click sent below. */
      if (!event.detail || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!(event.target instanceof Element)) return;

      var trigger = triggerOf(event.target);
      if (!trigger) return;

      var control = event.target.closest("a, button, input, select, textarea");
      if (control && !control.closest('[data-component-item="field-name"]')) return;
      if (!window.getSelection().isCollapsed) return;

      event.preventDefault();
      event.stopPropagation();
      trigger.click();
    },
    true
  );
})();
