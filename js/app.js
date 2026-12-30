// Connects the database, the rules and the screen.
import { openDatabase, getAll, save } from "./data/db.js";
import { setClock, addDays, currentDate, changedStart, DAY_START } from "./logic/dates.js";
import { syncDays, toggle, resultOf, isDone } from "./logic/days.js";
import { perfectStreak, habitStreak } from "./logic/streaks.js";
import { advanceQueue, queueOf, queueProgress } from "./logic/queue.js";
import { renderQueue } from "./ui/queue-screen.js";
import { renderArchive } from "./ui/archive.js";
import { moveItem } from "./logic/order.js";
import { renderStats, scrollToToday } from "./ui/stats.js";
import { setupBackup, renderDateWarning } from "./ui/backup-screen.js";
import { renderHome } from "./ui/home.js";
import { setupForms, openForm, openOptions, setFormData, askConfirm } from "./ui/habit-form.js";
import { renderSettings, setupSettings } from "./ui/settings.js";
import { transition } from "./ui/motion.js";
import { playBackHome, playCheckHabit, playUncheckHabit, playOpenScreen, playCollapseExpand,
  counterShown } from "./ui/sounds.js";

const $ = (selector) => document.querySelector(selector);
let viewing = null; // a past date, or null for today
let shown;          // the date on screen
let lastClock;      // the clock's date at the last redraw
let setting;        // the day start setting
let cameFromHome = false;
let screenShown;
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

function showScreen(event) {
  const name = location.hash.slice(1);
  const screen = ["settings", "queue", "archive", "stats"].includes(name) ? name : "home";
  for (const id of ["home", "settings", "queue", "archive", "stats"]) $("#" + id).hidden = id !== screen;
  scrollToToday();
  // Only a real navigation has an event; loading the app does not.
  if (event && screen !== screenShown) screen === "home" ? playBackHome() : playOpenScreen();
  screenShown = screen;
}

let unlocked = []; // habits named in the open congratulations window

function announce(habits) {
  const fresh = habits.filter((h) => h.announce && h.status === "active");
  if (!fresh.length || document.querySelector("dialog[open]")) return;
  unlocked = fresh;
  $("#unlock-names").textContent = fresh.map((h) => h.title).join(", ");
  $("#unlock-dialog").showModal();
}

async function draw(byUser = false) {
  setting = await loadSetting();
  const categories = (await getAll("categories")).sort((a, b) => a.order - b.order);
  const habits = await getAll("habits");
  habits.sort((a, b) => a.order - b.order);
  lastClock = currentDate(setting);
  const state = (await getAll("settings")).find((s) => s.key === "queue") ??
    { key: "queue", headId: null, countingFrom: null };
  const days = await syncDays(habits, lastClock,
    (finished, date) => advanceQueue(habits, state, finished, date));
  habits.sort((a, b) => a.order - b.order); // an activated habit moves to the end
  const current = days.at(-1);
  const day = days.find((d) => d.date === viewing) ?? current;
  const isPast = day !== current;
  if (!isPast) viewing = null;
  shown = day.date;

  const queued = queueOf(habits);
  const head = queued[0];
  const hasActive = habits.some((h) => h.status === "active");
  const run = head ? queueProgress(days.slice(0, -1), state.countingFrom) : null;
  const count = head
    ? Math.min(run.current + (resultOf(current) === "perfect" ? 1 : 0), head.queueRequired)
    : perfectStreak(days);
  counterShown(head?.id ?? "streak", count, byUser);
  setFormData(categories, current.date, { headId: head?.id, best: run?.best ?? 0,
    activeCount: habits.filter((h) => h.status === "active").length });
  renderQueue(queued, count, hasActive);
  renderArchive(habits, current.date);
  renderDateWarning(days, lastClock);
  // Every habit gets a color once and keeps it.
  const colors = ["#3cb054", "#f5820f", "#2383e2", "#b44ee0", "#e8b90a", "#13a3b5", "#e5548a", "#8a7a3d"];
  for (const habit of habits.filter((h) => !h.color)) {
    habit.color = colors[habits.filter((h) => h.color).length % colors.length];
    await save("habits", habit);
  }
  // Same order as Home: by category, with uncategorized last.
  const rank = (h) => (categories.findIndex((c) => c.id === h.categoryId) + 1) || categories.length + 1;
  renderStats(habits.filter((h) => h.status === "active").sort((a, b) => rank(a) - rank(b)),
    days, new Map(habits.map((h) => [h.id, habitStreak(h, days)])), current.date);
  const change = (edit) => inTurn(async () => {
    edit();
    if (isPast) day.result = resultOf(day);
    await save("days", day);
    await draw(true);
  });
  // Changes one habit's count, with a sound only if it became done or undone.
  const mark = (id, edit) => change(() => {
    const item = day.items[id];
    const was = isDone(item);
    edit(item);
    if (isDone(item) !== was) was ? playUncheckHabit() : playCheckHabit();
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
    onToggle: (id) => {
      const edit = () => mark(id, toggle);
      if (!isPast || !head) return edit();
      // Ask first if correcting this past day would activate the next habit.
      const trial = structuredClone(day);
      toggle(trial.items[id]);
      const finished = days.slice(0, -1).map((d) => (d === day ? trial : d));
      if (queueProgress(finished, state.countingFrom).best < head.queueRequired) return edit();
      askConfirm(`This will activate "${head.title}". Continue?`, edit, "Continue");
    },
    onMinus: (id) => mark(id, (item) => { item.count = Math.max(0, item.count - 1); }),
    count,
    onMove: (id, prevId, nextId, categoryId) => inTurn(async () => {
      for (const habit of moveItem(habits, id, prevId, nextId)) {
        await save("habits", habit.id === id ? { ...habit, categoryId } : habit);
      }
      await draw();
    }),
    onSlow: () => change(() => { day.slowDay = !day.slowDay; }),
    goal: head ? "/" + head.queueRequired : "",
    streaks: new Map(habits.map((h) => [h.id, habitStreak(h, days)])),
  });
  announce(habits);
}

const refresh = () => inTurn(draw);

function go(date) {
  viewing = date;
  inTurn(async () => {
    const before = shown;
    await draw();
    if (shown !== before) playOpenScreen();
  });
}

export async function start({ database, now } = {}) {
  if (now) setClock(now);
  await openDatabase(database);
  setupForms(() => inTurn(() => draw(true)));
  setupBackup();
  // Once closed, the message is not shown again.
  $("#unlock-dialog").addEventListener("close", () => inTurn(async () => {
    for (const habit of unlocked) {
      delete habit.announce;
      await save("habits", habit);
    }
    await draw();
  }));
  setupSettings((value) => save("settings", changedStart(setting, value)));
  window.addEventListener("hashchange", (event) => transition(() => showScreen(event)));
  showScreen();
  // Only taps reach this, not the categories that open by themselves while dragging.
  $("#habit-list").addEventListener("click", (event) => {
    if (event.target.closest("summary")) playCollapseExpand();
  });
  for (const name of ["settings", "queue", "archive", "stats"]) {
    $("#open-" + name).addEventListener("click", () => {
      cameFromHome = true;
      location.hash = name;
    });
  }
  document.querySelectorAll(".go-home").forEach((button) => button.addEventListener("click", () => {
    if (cameFromHome) history.back();
    else location.replace("#");
  }));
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
