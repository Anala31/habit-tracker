// The add, edit and delete windows.
import { save, remove } from "../data/db.js";
import { maxTimes } from "../logic/schedule.js";
import { playCollapseExpand, playConfirmDelete } from "./sounds.js";

const $ = (selector) => document.querySelector(selector);
let selected = null; // the habit being changed, or null when adding
let afterChange;
let categories = [];
let date; // today's logical date
let onConfirm;
let queue = {};
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function setFormData(list, today, queueInfo) {
  queue = queueInfo;
  categories = list;
  date = today;
}

export function askConfirm(text, action, label = "Delete") {
  $("#confirm-delete").textContent = label;
  const deletes = /^(Delete|Erase)/.test(label);
  // The delete sound plays only after the deletion worked. An action may return a last step.
  onConfirm = !deletes ? action : async () => {
    const then = await action();
    const sound = playConfirmDelete();
    if (typeof then === "function") { await sound; then(); }
  };
  $("#confirm-text").textContent = text;
  $("#confirm-dialog").showModal();
  if (!deletes) playCollapseExpand();
}

const showDays = () => {
  $("#slow-title").hidden = $("#slow-title").disabled = !$("#has-slow").checked;
  $("#after").hidden = !$("#queued").checked;
  $("#required").disabled = !$("#queued").checked;
  $("#weekdays").hidden = $("#repeat").value !== "weekly";
  $("#monthdays").hidden = $("#repeat").value !== "monthly";
  $("#form-error").textContent = "";
};
const checked = (id) => [...document.querySelectorAll(`#${id} input:checked`)].map((i) => Number(i.value));
function addBox(id, value, text) {
  const label = document.createElement("label");
  const box = document.createElement("input");
  box.type = "checkbox";
  box.value = value;
  label.append(box, text);
  $("#" + id).append(label);
}

export function openForm(habit = null, toQueue = false) {
  selected = habit;
  $("#form-heading").textContent = toQueue ? "Send to queue" : habit ? "Edit habit" : "New habit";
  $("#habit-form").reset();
  $("#title-input").value = habit ? habit.title : "";
  $("#category").replaceChildren(new Option("None", ""), ...categories.map((c) => new Option(c.name, c.id)));
  $("#category").value = categories.some((c) => c.id === habit?.categoryId) ? habit.categoryId : "";
  $("#repeat").value = habit?.repeat.type ?? "daily";
  for (const [id, key] of [["weekdays", "weekdays"], ["monthdays", "monthDays"]]) {
    document.querySelectorAll(`#${id} input`).forEach((box) => {
      box.checked = Boolean(habit?.repeat[key].includes(Number(box.value)));
    });
  }
  $("#times").value = habit?.minimum.times ?? 1;
  $("#period").value = habit?.minimum.period ?? "day";
  $("#queue-fields").hidden = Boolean(habit) && habit.status !== "queued" && !toQueue;
  $("#queued").checked = toQueue || habit?.status === "queued";
  $("#required").value = habit?.queueRequired ?? 7;
  $("#has-slow").checked = Boolean(habit?.slowTitle);
  $("#slow-title").value = habit?.slowTitle ?? "";
  showDays();
  $("#form-dialog").showModal();
  playCollapseExpand();
}

export function openOptions(habit) {
  selected = habit;
  $("#options-heading").textContent = habit.title;
  $("#to-queue").hidden = habit.status !== "active";
  $("#archive-habit").hidden = habit.status !== "active";
  $("#options-dialog").showModal();
  playCollapseExpand();
}

function newHabit(order) {
  return {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    slowTitle: "", categoryId: null,
    repeat: { type: "daily", weekdays: [], monthDays: [] },
    minimum: { times: 1, period: "day" },
    status: "active", activeSince: date, order,
  };
}

export async function attempt(change) {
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
  WEEKDAYS.forEach((name, i) => addBox("weekdays", (i + 1) % 7, name));
  for (let d = 1; d <= 31; d++) addBox("monthdays", d, String(d));
  for (const id of ["#repeat", "#period", "#times", "#queued", "#has-slow"]) $(id).addEventListener("change", showDays);

  document.querySelectorAll("[data-close]").forEach((button) =>
    button.addEventListener("click", () => button.closest("dialog").close()));

  $("#habit-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const title = $("#title-input").value.trim();
    if (!title || !$("#form-dialog").open) return;
    const repeat = { type: $("#repeat").value, weekdays: checked("weekdays"), monthDays: checked("monthdays") };
    if ((repeat.type === "weekly" && !repeat.weekdays.length) ||
        (repeat.type === "monthly" && !repeat.monthDays.length)) {
      $("#form-error").textContent = "Choose at least one day.";
      return;
    }
    const minimum = { times: Number($("#times").value), period: $("#period").value };
    const max = maxTimes(repeat, minimum.period);
    if (minimum.times > max) {
      $("#form-error").textContent = `With this Repeat setting, the most is ${max} per ${minimum.period}.`;
      return;
    }
    const habit = { ...(selected ?? newHabit(Date.now())), title, repeat, minimum,
      categoryId: $("#category").value || null };
    habit.slowTitle = $("#has-slow").checked ? $("#slow-title").value.trim() : "";
    const queued = !$("#queue-fields").hidden && $("#queued").checked;
    const required = Number($("#required").value);
    if (queued && queue.activeCount - (selected?.status === "active" ? 1 : 0) < 1) {
      $("#form-error").textContent = "Keep at least one other habit active, or the queue can never advance.";
      return;
    }
    if (queued && selected && selected.id === queue.headId && required <= queue.best) {
      $("#form-error").textContent = `Use at least ${queue.best + 1}: you already reached ${queue.best}.`;
      return;
    }
    if (queued) {
      if (selected?.status === "active") habit.order = Date.now(); // end of the queue
      delete habit.announce;
      Object.assign(habit, { status: "queued", queueRequired: required });
    }
    else if (selected?.status === "queued") {
      Object.assign(habit, { status: "active", activeSince: date, order: Date.now() });
    }
    $("#form-dialog").close(); // closing first prevents saving twice
    await attempt(() => save("habits", habit));
  });

  $("#to-queue").addEventListener("click", () => {
    $("#options-dialog").close();
    openForm(selected, true);
  });

  $("#archive-habit").addEventListener("click", () => {
    $("#options-dialog").close();
    const habit = selected;
    askConfirm(`Archive "${habit.title}"? Its history is kept, but its flame restarts if you bring it back.`,
      () => save("habits", { ...habit, status: "archived" }), "Archive");
  });

  $("#edit").addEventListener("click", () => {
    $("#options-dialog").close();
    openForm(selected);
  });

  $("#delete").addEventListener("click", () => {
    $("#options-dialog").close();
    const { id, title } = selected;
    askConfirm(`Delete "${title}" permanently?`, () => remove("habits", id));
  });

  $("#confirm-delete").addEventListener("click", async () => {
    $("#confirm-dialog").close();
    await attempt(onConfirm);
  });
}
