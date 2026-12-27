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
