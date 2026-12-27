// The Statistics screen: one heatmap per habit. Columns are weeks, Monday on top.
import { element, flameBadge } from "./home.js";
import { openOptions } from "./habit-form.js";
import { cellState } from "../logic/heat.js";
import { addDays, periodStart } from "../logic/dates.js";

const MIN_WEEKS = 21; // fills the width of a phone

export function renderStats(habits, days, streaks, today) {
  const byDate = new Map(days.map((d) => [d.date, d]));
  const cards = habits.map((habit) => {
    const card = element("section", "card");
    card.style.setProperty("--habit", habit.color);

    const head = element("div", "card-head");
    const name = element("button", "name", habit.title);
    name.addEventListener("click", () => openOptions(habit));
    head.append(name);
    if (streaks.get(habit.id) > 0) head.append(flameBadge(habit, streaks.get(habit.id)));

    const heat = element("div", "heat");
    const first = days.find((d) => d.items[habit.id])?.date ?? today;
    let date = periodStart(first, "week");
    for (let i = 0; i < MIN_WEEKS * 7 || date <= today || i % 7; i++) {
      if (date === today) heat.dataset.week = Math.floor(i / 7);
      heat.append(element("i", cellState(byDate.get(date)?.items[habit.id], date, first, today)));
      date = addDays(date, 1);
    }
    card.append(head, heat);
    return card;
  });
  if (!cards.length) cards.push(element("p", "empty", "No active habits yet."));
  document.querySelector("#stats-list").replaceChildren(...cards);
  scrollToToday();
}

// Only works while the screen is visible, so it also runs when you open it.
export function scrollToToday() {
  for (const heat of document.querySelectorAll(".heat")) {
    heat.scrollLeft = (Number(heat.dataset.week) + 1) * 14 - heat.clientWidth;
  }
}
