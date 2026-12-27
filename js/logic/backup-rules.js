// Checks a backup before it is allowed to replace anything.
import { addDays } from "./dates.js";

const text = (v) => typeof v === "string" && v !== "";
const date = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v);
const time = (v) => /^\d{2}:\d{2}$/.test(v);
const period = (v) => ["day", "week", "month"].includes(v);
const unique = (list, key) => new Set(list.map((x) => x[key])).size === list.length;

const habit = (h) => text(h.id) && text(h.title) && ["active", "queued", "archived"].includes(h.status) &&
  Number.isFinite(h.order) && date(h.activeSince) &&
  ["daily", "weekdays", "weekly", "monthly"].includes(h.repeat?.type) &&
  Array.isArray(h.repeat.weekdays) && Array.isArray(h.repeat.monthDays) &&
  h.minimum?.times >= 1 && period(h.minimum.period) &&
  (h.status !== "queued" || h.queueRequired >= 1) &&
  (h.color === undefined || /^#[0-9a-f]{6}$/i.test(h.color));
const category = (c) => text(c.id) && text(c.name) && Number.isFinite(c.order);
const day = (d) => date(d.date) && typeof d.items === "object" && d.items !== null &&
  Object.values(d.items).every((i) => i?.count >= 0 && i.times >= 1 && period(i.period));
const setting = (s) => text(s.key) &&
  (s.key !== "dayStart" || (time(s.value) && (s.next === undefined || time(s.next))));

// Returns a problem in words, or null when the backup is fine.
export function problemWith(data) {
  if (data?.app !== "habit-tracker") return "This is not a Habit Tracker backup.";
  if (data.version !== 1) return "This backup was made by a different version of the app.";
  for (const [name, isValid, key] of [["habits", habit, "id"], ["categories", category, "id"],
    ["days", day, "date"], ["settings", setting, "key"]]) {
    const list = data[name];
    if (!Array.isArray(list) || !list.every((x) => x && isValid(x)) || !unique(list, key)) {
      return `The ${name} in this file are damaged.`;
    }
  }
  return data.settings.some((s) => s.key === "dayStart") ? null : "The settings are missing.";
}

// Days between the backup and today count as neutral, not missed.
export function withGap(data, today) {
  const days = [...data.days].sort((a, b) => a.date.localeCompare(b.date));
  if (days.length) {
    for (let d = addDays(days.at(-1).date, 1); d < today; d = addDays(d, 1)) {
      days.push({ date: d, slowDay: false, items: {}, result: "neutral" });
    }
  }
  return { ...data, days };
}
