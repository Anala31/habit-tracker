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
  const row = event.target.closest?.("#habit-list .list .check")?.parentElement;
  if (!row) return;
  let next = row.nextElementSibling;
  while (next && !next.dataset.id) next = next.nextElementSibling;
  tapped = { id: row.dataset.id, category: row.parentElement.dataset.category,
    nextId: next?.dataset.id, copy: row.cloneNode(true) };
}, true);

// The habit moved into the closed "Completed" section: a copy keeps its old place
// while the check is seen, then closes, so it never covers the other habits.
function ghost({ category, nextId, copy }) {
  const box = [...list.querySelectorAll(".list")].find((b) => b.dataset.category === category);
  if (reduced.matches || !box) return;
  delete copy.dataset.id;
  copy.inert = true; // cannot be tapped
  copy.classList.add("just-done");
  const check = copy.querySelector(".check");
  check.setAttribute("aria-pressed", "true");
  const count = check.querySelector("span");
  if (count) count.textContent = count.textContent.replace(/^\d+\/(\d+)$/, "$1/$1");
  box.insertBefore(copy, [...box.children].find((row) => row.dataset.id === nextId) ?? null);

  const card = box.closest(".no-habits"); // it was the only one: close the whole category
  card?.classList.remove("no-habits");
  const target = card ?? copy;
  target.style.overflow = "hidden";
  const closing = target.animate([
    { height: target.offsetHeight + "px", minHeight: 0, opacity: 1 },
    { height: 0, minHeight: 0, paddingBlock: 0, marginBlock: 0, borderBlockWidth: 0, opacity: 0 },
  ], { delay: 320, duration: 220, easing: "ease-in-out", fill: "forwards" });
  closing.finished.then(() => {
    copy.remove();
    card?.classList.add("no-habits");
    closing.cancel();
    target.style.overflow = "";
  });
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

// Page transitions. Each value is the direction the moving screen travels.
const OPEN = { archive: "right", queue: "right", stats: "left", settings: "up" };
const BACK = { archive: "left", queue: "left", stats: "right", settings: "down" };
const screenName = () => (Object.hasOwn(OPEN, location.hash.slice(1)) ? location.hash.slice(1) : "home");
let from = screenName();
let latest;

// "swap" shows the new screen. The browser keeps a picture of the old one while it moves.
export function transition(swap) {
  const to = screenName();
  const move = from === "home" && to !== "home" ? "cover-" + OPEN[to]
    : to === "home" && from !== "home" ? "uncover-" + BACK[from] : null;
  from = to;
  const root = document.documentElement;
  if (!move || reduced.matches || !document.startViewTransition) {
    latest?.skipTransition();
    return swap();
  }
  root.dataset.move = move;
  const current = (latest = document.startViewTransition(swap));
  current.ready.catch(() => {}); // skipped by a quicker tap
  current.finished.finally(() => { if (latest === current) delete root.dataset.move; });
}
