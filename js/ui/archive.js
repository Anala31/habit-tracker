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
    const erase = element("button", "icon-btn danger");
      erase.ariaLabel = `Delete ${habit.title}`;
      erase.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>`;
    erase.addEventListener("click", () => askConfirm(
      `Delete "${habit.title}" permanently?`, () => remove("habits", habit.id)));
    row.append(element("span", "name", habit.title), restore, erase);
    return row;
  });
  if (!rows.length) rows.push(element("p", "empty", "Nothing is archived."));
  document.querySelector("#archive-list").replaceChildren(...rows);
}
