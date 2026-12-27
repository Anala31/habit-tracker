// Is this habit due on this date ("2026-12-31")?
export function isScheduled(habit, date) {
  const [y, m, d] = date.split("-").map(Number);
  const weekday = new Date(y, m - 1, d).getDay(); // 0 = Sunday
  const { type, weekdays, monthDays } = habit.repeat;
  if (type === "weekdays") return weekday >= 1 && weekday <= 5;
  if (type === "weekly") return weekdays.includes(weekday);
  if (type === "monthly") {
    // Days 29-31 move to the last day of shorter months.
    const last = new Date(y, m, 0).getDate();
    return monthDays.includes(d) || (d === last && monthDays.some((x) => x > last));
  }
  return true;
}

// The largest target the Repeat setting can ever satisfy.
export function maxTimes({ type, weekdays, monthDays }, period) {
  if (period === "day") return 20;
  if (type === "monthly") return Math.min(monthDays.length, period === "week" ? 7 : 31);
  const perWeek = type === "daily" ? 7 : type === "weekdays" ? 5 : weekdays.length;
  if (period === "week") return perWeek;
  return type === "daily" ? 31 : type === "weekdays" ? 23 : perWeek * 5;
}
