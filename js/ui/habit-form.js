// The add, edit and delete windows.
import { save, remove } from "../data/db.js";
import { today } from "../logic/dates.js";

const $ = (selector) => document.querySelector(selector);
let selected = null; // the habit being changed, or null when adding
let afterChange;

export function openForm(habit = null) {
  selected = habit;
  $("#form-heading").textContent = habit ? "Edit habit" : "New habit";
  $("#habit-form").reset();
  $("#title-input").value = habit ? habit.title : "";
  $("#form-dialog").showModal();
}

export function openOptions(habit) {
  selected = habit;
  $("#options-heading").textContent = habit.title;
  $("#options-dialog").showModal();
}

function newHabit(order) {
  return {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    slowTitle: "", categoryId: null,
    repeat: { type: "daily", weekdays: [], monthDays: [] },
    minimum: { times: 1, period: "day" },
    status: "active", activeSince: today(), order,
  };
}

async function attempt(change) {
  try {
    await change();
    await afterChange();
  } catch (error) {
    console.error(error);
    alert("The change could not be saved. Please try again.");
  }
}

export function setupForms(onChange) {
  afterChange = onChange;

  document.querySelectorAll("[data-close]").forEach((button) =>
    button.addEventListener("click", () => button.closest("dialog").close()));

  $("#habit-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const title = $("#title-input").value.trim();
    if (!title || !$("#form-dialog").open) return;
    const habit = { ...(selected ?? newHabit(Date.now())), title };
    $("#form-dialog").close(); // closing first prevents saving twice
    await attempt(() => save("habits", habit));
  });

  $("#edit").addEventListener("click", () => {
    $("#options-dialog").close();
    openForm(selected);
  });

  $("#delete").addEventListener("click", () => {
    $("#options-dialog").close();
    $("#confirm-text").textContent = `Delete "${selected.title}" permanently?`;
    $("#confirm-dialog").showModal();
  });

  $("#confirm-delete").addEventListener("click", async () => {
    $("#confirm-dialog").close();
    await attempt(() => remove("habits", selected.id));
  });
}
