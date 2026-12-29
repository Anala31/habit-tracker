// Export, import, erase, and the warning for a wrong phone date.
import { getAll, replaceAll, STORES } from "../data/db.js";
import { problemWith, withGap } from "../logic/backup-rules.js";
import { currentDate, niceDate } from "../logic/dates.js";
import { askConfirm } from "./habit-form.js";
import { forgetCounter } from "./sounds.js";

const $ = (selector) => document.querySelector(selector);

async function readAll() {
  const data = {};
  for (const name of STORES) data[name] = await getAll(name);
  return data;
}

async function exportBackup() {
  const data = { app: "habit-tracker", version: 1, ...(await readAll()) };
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
  link.download = `habit-backup-${data.days.at(-1).date}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

async function importBackup(file) {
  let data;
  try {
    data = JSON.parse(await file.text());
  } catch {
    return alert("This file is not a readable backup. Nothing was changed.");
  }
  const problem = problemWith(data);
  if (problem) return alert(problem + " Nothing was changed.");
  const today = currentDate(data.settings.find((s) => s.key === "dayStart"));
  askConfirm(`Replace ALL current data with this backup (${data.habits.length} habits, ${data.days.length} days)?`,
    async () => {
      await replaceAll(withGap(data, today));
      forgetCounter();
      alert("Backup restored.");
    }, "Replace");
}

export function setupBackup() {
  $("#export").addEventListener("click", exportBackup);
  $("#import").addEventListener("click", () => $("#import-file").click());
  $("#import-file").addEventListener("change", async (event) => {
    const [file] = event.target.files;
    event.target.value = ""; // lets you pick the same file again
    if (file) await importBackup(file);
  });
  $("#erase").addEventListener("click", () => askConfirm(
    "Erase every habit and all history? This cannot be undone.",
    async () => {
      await replaceAll({});
      // Reload after the sound; replaceState goes home without a navigation sound.
      return () => { history.replaceState(null, "", "#"); location.reload(); };
    }, "Erase"));
}

// Shown when the app holds days later than the phone's date.
export function renderDateWarning(days, today) {
  const latest = days.at(-1).date;
  $("#date-warning").hidden = latest <= today;
  if (latest <= today) return;
  $("#date-warning-text").textContent =
    `Your phone says ${niceDate(today)}, but the app has records up to ${niceDate(latest)} ${latest.slice(0, 4)}. ` +
    "If you just travelled, you can simply wait.";
  const extra = days.filter((d) => d.date > today).length;
  $("#fix-date").onclick = () => askConfirm(
    `Permanently delete ${extra} day record(s) after ${niceDate(today)}?`,
    () => rewind(today), "Delete days");
}

async function rewind(today) {
  const data = await readAll();
  const cap = (value) => (value > today ? today : value);
  data.days = data.days.filter((d) => d.date <= today);
  data.habits.forEach((h) => { h.activeSince = cap(h.activeSince); });
  for (const s of data.settings) {
    if (s.countingFrom) s.countingFrom = cap(s.countingFrom);
    if (s.changedOn) s.changedOn = cap(s.changedOn);
  }
  await replaceAll(data);
  forgetCounter();
}
