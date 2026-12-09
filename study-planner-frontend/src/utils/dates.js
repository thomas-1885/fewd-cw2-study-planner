// Format a Date as "YYYY-MM-DD" using LOCAL time (avoids UTC off-by-one errors)
export const toISODate = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;

export const todayISO = () => toISODate(new Date());

export const addDaysISO = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toISODate(d);
};

// NEW: latest allowed deadline, e.g. 5 years from today
export const maxDateISO = (years = 5) => {
  const d = new Date();
  d.setFullYear(d.getFullYear() + years);
  return toISODate(d);
};

// NEW: true only for a real calendar date in YYYY-MM-DD form
// (rejects "20266-01-01", "2026-02-31", "2026-13-01")
export const isRealISODate = (iso) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
};

// "2026-12-10" -> "Thu 10 Dec 2026"
export const formatDate = (iso) => {
  if (!iso) return "No deadline";
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
  });
};

// Whole days from today until the deadline (negative = overdue)
export const daysUntil = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  const deadline = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((deadline - today) / 86400000);
};

// 42 Date objects (6 weeks × 7 days) covering the given month, weeks starting on Monday.
// month is 0-based (0 = January), like JavaScript's Date.
export const getMonthGrid = (year, month) => {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7; // getDay(): Sun = 0 … convert so Mon = 0
  return Array.from({ length: 42 }, (_, i) => new Date(year, month, 1 - offset + i));
};