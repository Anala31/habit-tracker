// Decorative animations only. It watches the screen; it never reads or saves data.
const $ = (selector) => document.querySelector(selector);
const list = $("#habit-list");
const streak = $("#streak");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

function play(node, name) {
  node.classList.remove(name);
  void node.getBoundingClientRect(); // restarts the animation
  node.classList.add(name);
}

// Remember where a tapped habit was, before the app redraws the list.
let tapped = null;
document.addEventListener("click", (event) => {
  const row = event.target.closest?.("#habit-list .check")?.parentElement;
  if (row) tapped = { id: row.dataset.id, rect: row.getBoundingClientRect(), copy: row.cloneNode(true) };
}, true);

// The row moved into a closed section: show a short-lived copy where it was.
function ghost({ rect, copy }) {
  if (reduced.matches) return;
  delete copy.dataset.id;
  copy.classList.add("ghost-row", "just-done");
  const check = copy.querySelector(".check");
  check.setAttribute("aria-pressed", "true");
  const count = check.querySelector("span");
  if (count) count.textContent = count.textContent.replace(/^\d+\/(\d+)$/, "$1/$1");
  Object.assign(copy.style, {
    left: rect.left + "px", top: rect.top + "px",
    width: rect.width + "px", height: rect.height + "px",
  });
  document.body.append(copy);
  copy.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0, translate: "0 -4px" }],
    { duration: 450, easing: "ease-out" }).finished.finally(() => copy.remove());
}

let before = new Map();
let shownDate = null;
new MutationObserver(() => {
  const date = $("#past-date").textContent;
  const sameDay = date === shownDate;
  const now = new Map();
  for (const row of list.querySelectorAll(".habit[data-id]")) {
    const check = row.querySelector(".check");
    const state = { done: check.getAttribute("aria-pressed") === "true", text: check.textContent };
    const old = before.get(row.dataset.id);
    now.set(row.dataset.id, state);
    if (!sameDay || !old) continue; // changing day is not checking a habit
    if (old.done !== state.done) {
      if (!row.closest("details:not([open])")) {
        row.classList.add("row-in", state.done ? "just-done" : "just-undone");
      } else if (state.done && tapped?.id === row.dataset.id) ghost(tapped);
      tapped = null;
    } else if (old.text !== state.text) row.classList.add("just-counted");
  }
  before = now;
  shownDate = date;
  requestAnimationFrame(() => requestAnimationFrame(() =>
    document.documentElement.classList.add("motion-ready")));
}).observe(list, { childList: true });

// Pulse only when the number really changes (not on every redraw).
let lastStreak = null;
new MutationObserver(() => {
  if ($("#counter").closest("[hidden]")) return;
  const value = streak.textContent;
  if (lastStreak !== null && value !== lastStreak) play($("#counter .flame"), "pulse");
  lastStreak = value;
}).observe(streak, { childList: true });
