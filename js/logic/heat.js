// The look of one heatmap square. "item" is missing when the habit was not due.
import { isDone } from "./days.js";

export function cellState(item, date, first, today) {
  if (date < first || date > today) return "blank";
  if (!item) return "off";
  if (isDone(item)) return "done";
  if (item.count > 0) return "partial";
  return date === today ? "open" : "missed";
}
