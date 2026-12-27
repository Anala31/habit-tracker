// The real app: real database, real clock.
import { start } from "./app.js";

start().catch((error) => {
  console.error(error);
  document.querySelector("#habit-list").textContent =
    "Your data could not be opened. Close the app and try again.";
});
