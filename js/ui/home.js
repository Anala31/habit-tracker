// Draws the Home screen. textContent is used so typed text is never run as code.
import { isDone, progressOf, nameOn } from "../logic/days.js";
import { niceDate } from "../logic/dates.js";

const $ = (selector) => document.querySelector(selector);

export function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderHome({ habits, categories, day, isPast, isFirst, onToggle, onMinus, onSelect, onCollapse, count, goal, streaks, onSlow }) {
  const due = habits.filter((h) => day.items[h.id]);
  const done = due.filter((h) => isDone(day.items[h.id]));
  const pending = due.filter((h) => !done.includes(h));

  function row(habit) {
    const line = element("div", "habit");
    const check = element("button", "check");
    check.setAttribute("aria-label", "Complete " + nameOn(habit, day));
    check.setAttribute("aria-pressed", String(done.includes(habit)));
    check.addEventListener("click", () => onToggle(habit.id));
    const name = element("button", "name", nameOn(habit, day));
    name.disabled = isPast; // no editing on past days
    name.addEventListener("click", () => onSelect(habit));
    line.append(check, name);

    const streak = streaks.get(habit.id);
    if (!isPast && streak > 0) {
      const flame = element("span", "streak");
      flame.innerHTML = '<svg class="flame" viewBox="0 0 24 24"><path d="M13 2c1 5 7 7 7 13a8 7 0 0 1-16 0c0-3 1-5 3-6 0 2 1 3 2 3 0-4 1-7 4-10z"/></svg>';
      flame.append(streak + ({ week: "w", month: "m" }[habit.minimum.period] ?? ""));
      line.append(flame);
    }
    const { count: doneCount, times, period } = day.items[habit.id];
    if (period === "day" && times > 1) {
      check.classList.add("count");
      check.append(element("span", "", `${doneCount}/${times}`));
      if (doneCount > 0) {
        const minus = element("button", "minus", "−");
        minus.setAttribute("aria-label", "Undo one " + habit.title);
        minus.addEventListener("click", () => onMinus(habit.id));
        line.append(minus);
      }
    }
    return line;
  }

  function section(title, list, open) {
    const details = element("details");
    details.open = open;
    details.append(element("summary", "", title), ...list.map(row));
    return details;
  }

  const content = [];
  for (const category of categories) {
    const list = pending.filter((h) => h.categoryId === category.id);
    if (!list.length) continue;
    const details = section(category.name, list, !category.collapsed);
    details.firstChild.addEventListener("click", () => onCollapse(category, details.open));
    content.push(details);
  }
  const loose = pending.filter((h) => !categories.some((c) => c.id === h.categoryId));
  if (loose.length) {
    content.push(content.length ? section("Uncategorized", loose, true) : element("div"));
    if (content.at(-1).tagName === "DIV") content.at(-1).append(...loose.map(row));
  }
  if (done.length) {
    const completed = section("Completed", done, Boolean($(".completed")?.open));
    completed.className = "completed";
    content.push(completed);
  }
  if (!due.length) {
    content.push(element("p", "empty",
      isPast ? "Nothing was scheduled this day." :
      habits.length ? "Nothing scheduled today." : "No habits yet. Tap + to add one."));
  }
  $("#habit-list").replaceChildren(...content);

  const snail = $("#slow");
  snail.setAttribute("aria-pressed", String(day.slowDay));
  snail.disabled = isPast;
  snail.onclick = onSlow;

  $("#progress").value = progressOf(day);
  $("#streak").textContent = count;
  $("#goal").textContent = goal;
  $("#counter").hidden = isPast;
  $("#past-header").hidden = !isPast;
  $("#past-date").textContent = niceDate(day.date);
  $("#prev").style.visibility = isFirst ? "hidden" : "visible";
  $("#next").style.visibility = isPast ? "visible" : "hidden";
  $(".fab").hidden = isPast;
}
