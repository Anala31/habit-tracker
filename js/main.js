// The real app: real database, real clock.
import { start } from "./app.js";

start().catch((error) => {
  console.error(error);
  document.querySelector("#habit-list").textContent =
    "Your data could not be opened. Close the app and try again.";
});

// Offline support. Only on the published https address, so it never gets in the way while developing.
if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("service-worker.js").catch(console.error);
}
