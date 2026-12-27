// Draws the Home screen. textContent is used so typed text is never run as code.
import { isDone, progressOf, nameOn } from "../logic/days.js";
import { niceDate } from "../logic/dates.js";
import { makeSortable } from "./drag.js";

const $ = (selector) => document.querySelector(selector);

export function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function flameBadge(habit, streak) {
  const flame = element("span", "streak");
  flame.innerHTML = '<svg class="flame" viewBox="0 0 24 24"><path d="M13 2c1 5 7 7 7 13a8 7 0 0 1-16 0c0-3 1-5 3-6 0 2 1 3 2 3 0-4 1-7 4-10z"/></svg>';
  flame.append(streak + ({ week: "w", month: "m" }[habit.minimum.period] ?? ""));
  return flame;
}

export function renderHome({ habits, categories, day, isPast, isFirst, onToggle, onMinus, onSelect, onCollapse, count, goal, streaks, onSlow, onMove }) {
  const due = habits.filter((h) => day.items[h.id]);
  const done = due.filter((h) => isDone(day.items[h.id]));
  const pending = due.filter((h) => !done.includes(h));

  function row(habit) {
    const line = element("div", "habit");
    line.dataset.id = habit.id;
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
      line.append(flameBadge(habit, streak));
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

  // While dragging, open every category so it can receive the habit.
  const openAll = () => {
    document.body.classList.add("dragging");
    document.querySelectorAll("#habit-list details:not(.completed)").forEach((d) => { d.open = true; });
  };

  // One drop zone per category. Empty ones only show while dragging.
  function group(category, list) {
    const box = element("div", "list");
    box.dataset.category = category?.id ?? "";
    box.append(...list.map(row));
    if (!isPast) {
      makeSortable(box, (id, prevId, nextId, to) => onMove(id, prevId, nextId, to.dataset.category || null),
        { group: "habits", onStart: openAll });
    }
    if (!category && !categories.length) return box;
    const details = section(category?.name ?? "Uncategorized", [], !category?.collapsed);
    details.append(box);
    if (!list.length) details.classList.add("no-habits");
    if (category) details.firstChild.addEventListener("click", () => onCollapse(category, details.open));
    return details;
  }

  const content = categories.map((c) => group(c, pending.filter((h) => h.categoryId === c.id)));
  content.push(group(null, pending.filter((h) => !categories.some((c) => c.id === h.categoryId))));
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
