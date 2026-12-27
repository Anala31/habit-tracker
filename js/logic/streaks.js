// Streaks are calculated from the day records; no counters are saved.
import { isDone, resultOf } from "./days.js";
import { periodStart, periodDates } from "./dates.js";
import { isScheduled } from "./schedule.js";

// "days" is oldest first and the last one is today. Unfinished today never breaks a streak.
export function perfectStreak(days) {
  let streak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    const result = resultOf(days[i]);
    if (result === "perfect") streak++;
    else if (result === "missed" && i < days.length - 1) break;
  }
  return streak;
}

export function habitStreak(habit, days) {
  const { period } = habit.minimum;
  const today = days.at(-1).date;
  const mine = days.filter((d) => d.date >= habit.activeSince && d.items[habit.id]).reverse();
  let streak = 0;

  if (period === "day") {
    for (const day of mine) {
      const item = day.items[habit.id];
      if (item.period !== period) break;
      if (isDone(item)) streak++;
      else if (day.date !== today) break;
    }
    return streak;
  }

  const groups = Map.groupBy
    ? Map.groupBy(mine, (d) => periodStart(d.date, period))
    : mine.reduce((map, d) => {
        const key = periodStart(d.date, period);
        return map.set(key, [...(map.get(key) ?? []), d]);
      }, new Map());

  for (const [start, group] of groups) {
    const all = group.map((d) => d.items[habit.id]);
    const items = all.filter((i) => i.period === period);
    if (items.length) {
      const open = start === periodStart(today, period) || start < habit.activeSince;
      const possible = open
        ? periodDates(start, period).filter((date) => isScheduled(habit, date)).length
        : all.length;
      // items[0] is the newest one.
      if (items.filter(isDone).length >= Math.min(items[0].times, possible)) streak++;
      else if (!open) break;
    }
    if (items.length < all.length) break; // the period type was changed
  }
  return streak;
}
