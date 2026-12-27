// The only place that reads the clock.
let clock = () => new Date();
export const setClock = (fn) => { clock = fn; }; // used only by the test page in dev/

export const DAY_START = "05:00"; // the default; changeable in Settings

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
export function today(start = DAY_START) {
  const now = clock();
  const [h, m] = start.split(":").map(Number);
  const early = now.getHours() * 60 + now.getMinutes() < h * 60 + m;
  return early ? addDays(toText(now), -1) : toText(now);
}

export const niceDate = (text) =>
  toDate(text).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

// A new start time waits until the running day has ended.
export function currentDate(setting) {
  const old = today(setting.value);
  if (!setting.next || old <= setting.changedOn) return old;
  const fresh = today(setting.next);
  return fresh > setting.changedOn ? fresh : addDays(setting.changedOn, 1);
}
export const isPending = (s) => Boolean(s.next) && today(s.value) <= s.changedOn;
export const changedStart = (s, next) => ({
  key: "dayStart",
  value: s.next && !isPending(s) ? s.next : s.value,
  next,
  changedOn: currentDate(s),
});

// Weeks start on Monday.
export const periodStart = (text, period) => period === "week"
  ? addDays(text, -((toDate(text).getDay() + 6) % 7))
  : text.slice(0, 8) + "01";

export function periodDates(start, period) {
  const dates = [];
  for (let d = start; periodStart(d, period) === start; d = addDays(d, 1)) dates.push(d);
  return dates;
}
