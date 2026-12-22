// Dates and times in the campus time zone (default India), as plain strings.
const TZ = process.env.CAMPUS_TZ || "Asia/Kolkata";
const BOOKING_WINDOW_DAYS = Number(process.env.BOOKING_WINDOW_DAYS || 14);

function nowParts(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(now)
      .map((p) => [p.type, p.value])
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

function addDays(date, days) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const isValidDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(new Date(`${s}T00:00:00Z`).getTime()) && new Date(`${s}T00:00:00Z`).toISOString().startsWith(s);

// A slot can be booked if it hasn't started yet and is within the booking window.
function bookable(date, slot, now = new Date()) {
  const { date: today, time } = nowParts(now);
  if (!isValidDate(date)) return "Choose a valid date";
  if (date < today) return "That date has passed";
  if (date > addDays(today, BOOKING_WINDOW_DAYS)) return `You can book up to ${BOOKING_WINDOW_DAYS} days ahead`;
  if (date === today && slot.slice(0, 5) <= time) return "That slot has already started";
  return null;
}

module.exports = { nowParts, addDays, bookable, isValidDate, BOOKING_WINDOW_DAYS };
