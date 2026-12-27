// Starting point of the app.
import { openDatabase, getAll } from "./data/db.js";
import { renderHome } from "./ui/home.js";
import { setupForms, openForm, openOptions } from "./ui/habit-form.js";

async function refresh() {
  const habits = await getAll("habits");
  habits.sort((a, b) => a.order - b.order);
  renderHome(habits, openOptions);
}

async function start() {
  await openDatabase();
  setupForms(refresh);
  document.querySelector(".fab").addEventListener("click", () => openForm());
  await refresh();
  navigator.storage?.persist?.(); // ask the browser not to auto-delete our data
}

start().catch((error) => {
  console.error(error);
  document.querySelector("#habit-list").textContent =
    "Your data could not be opened. Close the app and try again.";
});
