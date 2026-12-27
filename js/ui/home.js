// Draws the habit list. textContent is used so typed text is never run as code.
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function habitRow(habit) {
  const row = element("div", "habit");
  const check = element("button", "check");
  check.setAttribute("aria-label", "Complete " + habit.title);
  check.setAttribute("aria-pressed", String(Boolean(habit.done)));
  row.append(check, element("button", "name", habit.title));
  if (habit.streak > 0) {
    const streak = element("span", "streak");
    streak.innerHTML = '<svg class="flame" viewBox="0 0 24 24"><path d="M13 2c1 5 7 7 7 13a8 7 0 0 1-16 0c0-3 1-5 3-6 0 2 1 3 2 3 0-4 1-7 4-10z"/></svg>';
    streak.append(String(habit.streak));
    row.append(streak);
  }
  return row;
}

function section(title, habits, open) {
  const details = element("details");
  details.open = open;
  details.append(element("summary", "", title), ...habits.map(habitRow));
  return details;
}

export function renderHome(categories, habits) {
  const list = document.querySelector("#habit-list");
  const pending = habits.filter((h) => !h.done);
  const done = habits.filter((h) => h.done);

  list.replaceChildren(
    ...categories.map((c) => section(c, pending.filter((h) => h.category === c), true))
  );
  const completed = section("Completed", done, false);
  completed.className = "completed";
  list.append(completed);

  document.querySelector("#progress").value = habits.length ? done.length / habits.length : 0;
}
