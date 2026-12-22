// Local calendar helpers (dates are plain YYYY-MM-DD strings, like the API).
export const toISODate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function nextDays(count) {
  const days = [];
  const d = new Date();
  for (let i = 0; i < count; i++) {
    days.push(toISODate(d));
    d.setDate(d.getDate() + 1);
  }
  return days;
}

export const pretty = (iso, opts = { weekday: "short", day: "numeric", month: "short" }) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, opts);
