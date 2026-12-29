// The Settings screen: day start and categories.
import { save, remove } from "../data/db.js";
import { isPending } from "../logic/dates.js";
import { element } from "./home.js";
import { moveItem } from "../logic/order.js";
import { makeSortable } from "./drag.js";
import { attempt, askConfirm } from "./habit-form.js";
import { playCollapseExpand } from "./sounds.js";

const $ = (selector) => document.querySelector(selector);
let selected = null;
let data = { categories: [], habits: [] };

function openCategory(category = null) {
  selected = category;
  $("#category-heading").textContent = category ? "Edit category" : "New category";
  $("#category-name").value = category?.name ?? "";
  $("#category-delete").hidden = !category;
  $("#category-dialog").showModal();
  playCollapseExpand();
}

export function renderSettings(setting, categories, habits) {
  data = { categories, habits };
  $("#day-start").value = setting.next ?? setting.value;
  $("#start-note").textContent = isPending(setting) ? "Applies after the current day ends." : "";
  $("#category-list").replaceChildren(...categories.map((category) => {
    const button = element("button", "category", category.name);
    button.dataset.id = category.id;
    button.addEventListener("click", () => openCategory(category));
    return button;
  }));
  makeSortable($("#category-list"), (id, prevId, nextId) => attempt(async () => {
    for (const category of moveItem(categories, id, prevId, nextId)) await save("categories", category);
  }));
}

export function setupSettings(onStartChange) {
  $("#day-start").addEventListener("change", (event) => {
    const value = event.target.value;
    if (value && value <= "12:00") return attempt(() => onStartChange(value));
    alert("Choose a time between 00:00 and 12:00.");
    attempt(async () => {}); // redraw the saved value
  });
  $("#add-category").addEventListener("click", () => openCategory());

  $("#category-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const name = $("#category-name").value.trim();
    if (!name || !$("#category-dialog").open) return;
    $("#category-dialog").close();
    const order = Date.now();
    attempt(() => save("categories",
      { ...(selected ?? { id: "c" + order, order, collapsed: false }), name }));
  });

  $("#category-delete").addEventListener("click", () => {
    $("#category-dialog").close();
    const { id, name } = selected;
    askConfirm(`Delete "${name}"? Its habits become uncategorized.`, async () => {
      for (const habit of data.habits.filter((h) => h.categoryId === id)) {
        await save("habits", { ...habit, categoryId: null });
      }
      await remove("categories", id);
    });
  });
}
