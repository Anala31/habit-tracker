// Connects the database, the rules and the screen.
import { openDatabase, getAll, save } from "./data/db.js";
import { setClock, addDays, currentDate, changedStart, DAY_START } from "./logic/dates.js";
import { syncDays, toggle, resultOf } from "./logic/days.js";
import { perfectStreak, habitStreak } from "./logic/streaks.js";
import { renderHome } from "./ui/home.js";
import { setupForms, openForm, openOptions, setFormData } from "./ui/habit-form.js";
import { renderSettings, setupSettings } from "./ui/settings.js";

const $ = (selector) => document.querySelector(selector);
let viewing = null; // a past date, or null for today
let shown;          // the date on screen
let lastClock;      // the clock's date at the last redraw
let setting;        // the day start setting
let cameFromHome = false;
let waiting = Promise.resolve();

// Runs changes one after another so quick taps cannot overwrite each other.
function inTurn(task) {
  waiting = waiting.then(task).catch((error) => {
    console.error(error);
    alert("Something went wrong. Please reload the app.");
  });
  return waiting;
}

async function loadSetting() {
  const found = (await getAll("settings")).find((s) => s.key === "dayStart");
  if (found) return found;
  // First run of this version: add the starter categories once.
  for (const [order, name] of ["Morning", "Afternoon", "Night"].entries()) {
    await save("categories", { id: name.toLowerCase(), name, order, collapsed: false });
  }
  const fresh = { key: "dayStart", value: DAY_START };
  await save("settings", fresh);
  return fresh;
}

function showScreen() {
  const settings = location.hash === "#settings";
  $("#home").hidden = settings;
  $("#settings").hidden = !settings;
}

async function draw() {
  setting = await loadSetting();
  const categories = (await getAll("categories")).sort((a, b) => a.order - b.order);
  const habits = await getAll("habits");
  habits.sort((a, b) => a.order - b.order);
  lastClock = currentDate(setting);
  const days = await syncDays(habits, lastClock);
  const current = days.at(-1);
  const day = days.find((d) => d.date === viewing) ?? current;
  const isPast = day !== current;
  if (!isPast) viewing = null;
  shown = day.date;

  setFormData(categories, current.date);
  const change = (edit) => inTurn(async () => {
    edit();
    if (isPast) day.result = resultOf(day);
    await save("days", day);
    await draw();
  });
  renderSettings(setting, categories, habits);
  renderHome({
    habits, categories, day, isPast,
    onCollapse: (category, collapsed) => inTurn(async () => {
      category.collapsed = collapsed;
      await save("categories", category);
    }),
    isFirst: day.date === days[0].date,
    onSelect: openOptions,
    onToggle: (id) => change(() => toggle(day.items[id])),
    onMinus: (id) => change(() => { day.items[id].count = Math.max(0, day.items[id].count - 1); }),
    perfect: perfectStreak(days),
    streaks: new Map(habits.map((h) => [h.id, habitStreak(h, days)])),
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
  setupSettings((value) => save("settings", changedStart(setting, value)));
  window.addEventListener("hashchange", showScreen);
  showScreen();
  $("#open-settings").addEventListener("click", () => {
    cameFromHome = true;
    location.hash = "settings";
  });
  $("#go-home").addEventListener("click", () => {
    if (cameFromHome) history.back();
    else location.replace("#");
  });
  $(".fab").addEventListener("click", () => openForm());
  $("#prev").addEventListener("click", () => go(addDays(shown, -1)));
  $("#next").addEventListener("click", () => go(addDays(shown, 1)));
  $("#back-to-today").addEventListener("click", () => go(null));
  await refresh();

  // Notice a new day while the app stays open.
  const check = () => { if (currentDate(setting) !== lastClock) refresh(); };
  document.addEventListener("visibilitychange", check);
  setInterval(check, 60000);
  navigator.storage?.persist?.();
}
