// The Queue screen.
import { save } from "../data/db.js";
import { moveItem } from "../logic/order.js";
import { element } from "./home.js";
import { attempt, askConfirm, openOptions } from "./habit-form.js";
import { makeSortable } from "./drag.js";

export function renderQueue(queued, progress, hasActive) {
  const rows = queued.map((habit, i) => {
    const row = element("div", "habit");
    row.dataset.id = habit.id;
    const name = element("button", "name", habit.title);
    name.addEventListener("click", () => openOptions(habit));
    row.append(name, element("span", "info",
      i ? `after ${habit.queueRequired} perfect days` : `next: ${progress}/${habit.queueRequired}`));
    return row;
  });
  if (!rows.length) rows.push(element("p", "empty", "The queue is empty. Add a habit with “Add to queue” turned on."));
  else if (!hasActive) rows.unshift(element("p", "danger", "You have no active habits, so the queue cannot advance."));

  const list = document.querySelector("#queue-list");
  list.replaceChildren(...rows);
  makeSortable(list, (id, prevId, nextId) => {
    const moved = moveItem(queued, id, prevId, nextId);
    const change = async () => { for (const habit of moved) await save("habits", habit); };
    if (moved[0].id !== queued[0].id && progress > 0) {
      attempt(async () => {}); // put the list back until you confirm
      askConfirm(`The count for "${queued[0].title}" will restart at 0.`, change, "Continue");
    } else attempt(change);
  });
}
