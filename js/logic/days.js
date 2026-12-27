// One record per day: which habits were due and how often each was done.
import { getAll, save } from "../data/db.js";
import { addDays } from "./dates.js";
import { isScheduled } from "./schedule.js";

const target = (item) => (item.period === "day" ? item.times : 1);
export const isDone = (item) => item.count >= target(item);
// Each tap adds one; tapping a finished habit takes one back.
export const toggle = (item) => { item.count = isDone(item) ? target(item) - 1 : item.count + 1; };

export const nameOn = (habit, day) => (day.slowDay && habit.slowTitle) || habit.title;

export function progressOf(day) {
  const items = Object.values(day.items);
  if (!items.length) return 0;
  return items.reduce((sum, i) => sum + Math.min(i.count / target(i), 1), 0) / items.length;
}

export function resultOf(day) {
  const items = Object.values(day.items);
  if (!items.length) return "neutral";
  return items.every(isDone) ? "perfect" : "missed";
}

function addMissing(day, habits) {
  for (const h of habits.filter((h) => isScheduled(h, day.date))) {
    day.items[h.id] = { count: day.items[h.id]?.count ?? 0, times: h.minimum.times, period: h.minimum.period };
  }
  return day;
}

const emptyDay = (date) => ({ date, slowDay: false, items: {}, result: null });

// Brings the records up to today and returns them, oldest first.
// If the clock moved backwards, the newest record stays "today".
export async function syncDays(habits, now, advance) {
  const activeHabits = () => habits.filter((h) => h.status === "active");
  const days = await getAll("days"); // already sorted by date
  if (!days.length) days.push(emptyDay(now));

  while (days.at(-1).date < now) {
    const last = days.at(-1);
    last.result = resultOf(last);
    await save("days", last);
    const next = addDays(last.date, 1);
    await advance(days, next); // may activate a habit for the new day
    days.push(addMissing(emptyDay(next), activeHabits()));
  }

  // Today is still a draft, so it follows your current habits.
  const current = days.at(-1);
  await advance(days.slice(0, -1), current.date); // after a past-day correction
  const active = activeHabits();
  for (const id in current.items) {
    // A queued or archived habit keeps today's check if it was already done.
    const keep = active.some((h) => h.id === id && isScheduled(h, current.date)) ||
      (habits.some((h) => h.id === id && h.status !== "active") && isDone(current.items[id]));
    if (!keep) delete current.items[id];
  }
  await save("days", addMissing(current, active));
  return days;
}
