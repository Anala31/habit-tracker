// Draws the habit list. textContent is used so typed text is never run as code.
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderHome(habits, onSelect) {
  const rows = habits.filter((h) => h.status === "active").map((habit) => {
    const row = element("div", "habit");
    const check = element("button", "check");
    check.disabled = true; // checking arrives in Phase 3
    check.setAttribute("aria-label", "Complete " + habit.title);
    const name = element("button", "name", habit.title);
    name.addEventListener("click", () => onSelect(habit));
    row.append(check, name);
    return row;
  });
  if (!rows.length) rows.push(element("p", "empty", "No habits yet. Tap + to add one."));
  document.querySelector("#habit-list").replaceChildren(...rows);
}
