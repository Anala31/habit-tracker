// Draws the Home screen. textContent is used so typed text is never run as code.
import { isDone, progressOf } from "../logic/days.js";
import { niceDate } from "../logic/dates.js";

const $ = (selector) => document.querySelector(selector);

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderHome({ habits, day, isPast, isFirst, onToggle, onSelect }) {
  const due = habits.filter((h) => day.items[h.id]);

  function row(habit) {
    const line = element("div", "habit");
    const check = element("button", "check");
    check.setAttribute("aria-label", "Complete " + habit.title);
    check.setAttribute("aria-pressed", String(isDone(day.items[habit.id])));
    check.addEventListener("click", () => onToggle(habit.id));
    const name = element("button", "name", habit.title);
    name.disabled = isPast; // no editing on past days
    name.addEventListener("click", () => onSelect(habit));
    line.append(check, name);
    return line;
  }

  const content = due.filter((h) => !isDone(day.items[h.id])).map(row);
  const done = due.filter((h) => isDone(day.items[h.id]));
  if (done.length) {
    const section = element("details", "completed");
    section.open = Boolean($(".completed")?.open); // closed unless you opened it
    section.append(element("summary", "", "Completed"), ...done.map(row));
    content.push(section);
  }
  if (!due.length) {
    content.push(element("p", "empty",
      isPast ? "Nothing was scheduled this day." : "No habits yet. Tap + to add one."));
  }
  $("#habit-list").replaceChildren(...content);

  $("#progress").value = progressOf(day);
  $("#counter").hidden = isPast;
  $("#past-header").hidden = !isPast;
  $("#past-date").textContent = niceDate(day.date);
  $("#prev").style.visibility = isFirst ? "hidden" : "visible";
  $("#next").style.visibility = isPast ? "visible" : "hidden";
  $(".fab").hidden = isPast;
}
