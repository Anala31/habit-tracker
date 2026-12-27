// Hold-and-drag reordering, using the local copy of SortableJS.
export function makeSortable(list, onMove, extra = {}) {
  if (!window.Sortable) return console.warn("js/vendor/Sortable.min.js is missing");
  window.Sortable.get(list)?.destroy();
  list.oncontextmenu = (event) => event.preventDefault(); // no long-press menu
  new window.Sortable(list, {
    draggable: "[data-id]",
    delay: 300,               // hold this long on a touchscreen
    delayOnTouchOnly: true,
    touchStartThreshold: 5,   // moving sooner than that just scrolls
    forceFallback: true,
    fallbackOnBody: true,
    fallbackTolerance: 5,
    forceAutoScrollFallback: true,
    scrollSensitivity: 100,
    animation: 150,
    ...extra,
    onEnd: ({ item, to }) => {
      document.body.classList.remove("dragging");
      onMove(item.dataset.id, item.previousElementSibling?.dataset.id,
        item.nextElementSibling?.dataset.id, to);
    },
  });
}
