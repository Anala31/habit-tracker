// Queued habits activate one at a time after a run of finished perfect days.
import { save } from "../data/db.js";
import { resultOf } from "./days.js";

export const queueOf = (habits) =>
  habits.filter((h) => h.status === "queued").sort((a, b) => a.order - b.order);

// current = run of perfect days now; best = longest run since "from".
export function queueProgress(finished, from) {
  let current = 0, best = 0;
  for (const day of finished.filter((d) => d.date >= from)) {
    const result = resultOf(day);
    if (result === "perfect") best = Math.max(best, ++current);
    else if (result === "missed") current = 0;
  }
  return { current, best };
}

// "date" is the day on which an activated habit first appears.
export async function advanceQueue(habits, state, finished, date) {
  // A different first habit always starts counting from scratch.
  const follow = async () => {
    const head = queueOf(habits)[0];
    if (state.headId !== (head?.id ?? null)) {
      Object.assign(state, { headId: head?.id ?? null, countingFrom: date });
      await save("settings", state);
    }
    return head;
  };
  const head = await follow();
  if (!head || queueProgress(finished, state.countingFrom).best < head.queueRequired) return;
  Object.assign(head, { status: "active", activeSince: date, order: Date.now(), announce: true });
  await save("habits", head);
  await follow();
}
