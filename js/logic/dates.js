// The only place that reads the clock.
let clock = () => new Date();
export const setClock = (fn) => { clock = fn; }; // used only by the test page in dev/

export const DAY_START = "05:00"; // becomes a setting in Phase 4

const two = (n) => String(n).padStart(2, "0");
const toText = (d) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
const toDate = (text) => {
  const [y, m, d] = text.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
};

export function addDays(text, amount) {
  const date = toDate(text);
  date.setDate(date.getDate() + amount);
  return toText(date);
}

// Before DAY_START it still counts as yesterday.
export function today() {
  const now = clock();
  const [h, m] = DAY_START.split(":").map(Number);
  const early = now.getHours() * 60 + now.getMinutes() < h * 60 + m;
  return early ? addDays(toText(now), -1) : toText(now);
}

export const niceDate = (text) =>
  toDate(text).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
