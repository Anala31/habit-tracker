// The Archive screen. Archiving never touches the day records, so history stays.
import { save, remove } from "../data/db.js";
import { element } from "./home.js";
import { attempt, askConfirm } from "./habit-form.js";

export function renderArchive(habits, date) {
  const rows = habits.filter((h) => h.status === "archived").map((habit) => {
    const row = element("div", "habit");
    const restore = element("button", "text-btn", "Unarchive");
    restore.addEventListener("click", () => attempt(() => save("habits",
      { ...habit, status: "active", activeSince: date, order: Date.now() })));
    const erase = element("button", "text-btn danger", "Delete");
    erase.addEventListener("click", () => askConfirm(
      `Delete "${habit.title}" permanently?`, () => remove("habits", habit.id)));
    row.append(element("span", "name", habit.title), restore, erase);
    return row;
  });
  if (!rows.length) rows.push(element("p", "empty", "Nothing is archived."));
  document.querySelector("#archive-list").replaceChildren(...rows);
}
