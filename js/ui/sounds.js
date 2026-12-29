// All sound effects. A sound that cannot play must never stop an action.
const NAMES = ["back-home", "check-habit", "collapse-expand-emergent-window", "confirm-delete",
  "open-screen", "perfect-day", "uncheck-habit"];
const Context = window.AudioContext || window.webkitAudioContext;
const context = Context ? new Context() : null; // silent until the first touch
const buffers = new Map();
let busyUntil = 0; // when the latest sound ends
let reward = null; // the latest perfect-day sound
let last = null;   // the counter as last drawn

// Load and decode everything ahead of time, without playing it.
if (context) for (const name of NAMES) {
  fetch(new URL(`../../assets/sounds/${name}.mp3`, import.meta.url))
    .then((response) => response.ok ? response.arrayBuffer() : Promise.reject(response.status))
    .then((bytes) => context.decodeAudioData(bytes))
    .then((buffer) => buffers.set(name, buffer))
    .catch((error) => console.warn("Sound not loaded:", name, error));
}

// Phones only allow audio after a touch. This also wakes it after the app was in the background.
const unlock = () => { if (context && context.state !== "running") context.resume().catch(() => {}); };
for (const type of ["pointerup", "touchend", "click", "keydown"]) document.addEventListener(type, unlock, true);

function play(name, at = 0) {
  try {
    const buffer = buffers.get(name);
    // Never queue a sound that would only be heard at some later touch.
    if (!buffer || (context.state !== "running" && !navigator.userActivation?.isActive)) return null;
    unlock();
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);
    const start = Math.max(context.currentTime, at);
    source.start(start);
    busyUntil = start + buffer.duration;
    return { source, start, length: buffer.duration };
  } catch (error) {
    console.warn("Sound not played:", name, error);
    return null;
  }
}

export const playBackHome = () => play("back-home");
export const playCheckHabit = () => play("check-habit");
export const playCollapseExpand = () => play("collapse-expand-emergent-window");
export const playOpenScreen = () => play("open-screen");
export const playUncheckHabit = () => play("uncheck-habit");

// Resolves when the sound has finished (or at once if it could not play).
export function playConfirmDelete() {
  const sound = play("confirm-delete");
  return new Promise((done) => setTimeout(done, sound ? sound.length * 1000 : 0));
}

// Called on every redraw. "mode" changes when the counter starts counting something else.
export function counterShown(mode, count, byUser) {
  if (last?.mode === mode && count < last.count && reward && context.currentTime < reward.start) {
    reward.source.stop(); // undone before the reward started
  }
  if (byUser && last?.mode === mode && count > last.count) {
    reward = play("perfect-day", busyUntil + 0.12); // after the current sound, plus a pause
  }
  last = { mode, count };
}
// For restored data: its count is not something you just earned.
export const forgetCounter = () => { last = null; };
