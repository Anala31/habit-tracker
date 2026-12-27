// Connects the database, the rules and the screen.
import { openDatabase, getAll, save } from "./data/db.js";
import { setClock, addDays, today } from "./logic/dates.js";
import { syncDays, toggle, resultOf } from "./logic/days.js";
import { renderHome } from "./ui/home.js";
import { setupForms, openForm, openOptions } from "./ui/habit-form.js";

const $ = (selector) => document.querySelector(selector);
let viewing = null; // a past date, or null for today
let shown;          // the date on screen
let lastClock;      // the clock's date at the last redraw
let waiting = Promise.resolve();

// Runs changes one after another so quick taps cannot overwrite each other.
function inTurn(task) {
  waiting = waiting.then(task).catch((error) => {
    console.error(error);
    alert("Something went wrong. Please reload the app.");
  });
  return waiting;
}

async function draw() {
  const habits = await getAll("habits");
  habits.sort((a, b) => a.order - b.order);
  lastClock = today();
  const days = await syncDays(habits);
  const current = days.at(-1);
  const day = days.find((d) => d.date === viewing) ?? current;
  const isPast = day !== current;
  if (!isPast) viewing = null;
  shown = day.date;

  renderHome({
    habits, day, isPast,
    isFirst: day.date === days[0].date,
    onSelect: openOptions,
    onToggle: (id) => inTurn(async () => {
      toggle(day.items[id]);
      if (isPast) day.result = resultOf(day);
      await save("days", day);
      await draw();
    }),
  });
}

const refresh = () => inTurn(draw);

function go(date) {
  viewing = date;
  refresh();
}

export async function start({ database, now } = {}) {
  if (now) setClock(now);
  await openDatabase(database);
  setupForms(refresh);
  $(".fab").addEventListener("click", () => openForm());
  $("#prev").addEventListener("click", () => go(addDays(shown, -1)));
  $("#next").addEventListener("click", () => go(addDays(shown, 1)));
  $("#back-to-today").addEventListener("click", () => go(null));
  await refresh();

  // Notice a new day while the app stays open.
  const check = () => { if (today() !== lastClock) refresh(); };
  document.addEventListener("visibilitychange", check);
  setInterval(check, 60000);
  navigator.storage?.persist?.();
}
