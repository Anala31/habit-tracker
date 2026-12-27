// The Queue screen.
import { save } from "../data/db.js";
import { element } from "./home.js";
import { attempt, askConfirm, openOptions } from "./habit-form.js";

export function renderQueue(queued, progress, hasActive) {
  const rows = queued.map((habit, i) => {
    const row = element("div", "habit");
    const name = element("button", "name", habit.title);
    name.addEventListener("click", () => openOptions(habit));
    const info = element("span", "info",
      i ? `after ${habit.queueRequired} perfect days` : `next: ${progress}/${habit.queueRequired}`);
    const up = element("button", "minus", "↑"); // temporary until dragging (Phase 8)
    up.disabled = i === 0;
    up.setAttribute("aria-label", "Move up " + habit.title);
    up.addEventListener("click", () => {
      const above = queued[i - 1];
      const swap = async () => {
        await save("habits", { ...habit, order: above.order });
        await save("habits", { ...above, order: habit.order });
      };
      if (i === 1 && progress > 0) {
        askConfirm(`The count for "${above.title}" will restart at 0.`, swap, "Continue");
      } else attempt(swap);
    });
    row.append(name, info, up);
    return row;
  });
  if (!rows.length) rows.push(element("p", "empty", "The queue is empty. Add a habit with “Add to queue” turned on."));
  else if (!hasActive) rows.unshift(element("p", "danger", "You have no active habits, so the queue cannot advance."));
  document.querySelector("#queue-list").replaceChildren(...rows);
}
