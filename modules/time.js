// Trips run on Paris time, while the server (Vercel) runs on UTC
const TIME_ZONE = 'Europe/Paris';

const parisParts = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

const hourFormat = new Intl.DateTimeFormat('fr-FR', {
  timeZone: TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
});

const getParisOffset = (date) => {
  const parts = Object.fromEntries(parisParts.formatToParts(date).map((p) => [p.type, p.value]));
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
};

// "2026-12-24" + "08:15" (Paris) -> Date
const toParisDate = (day, time) => {
  const naive = new Date(`${day}T${time}:00Z`);
  return new Date(naive.getTime() - getParisOffset(naive));
};

// Round trip rejects days that do not exist, like 2026-02-31
const isValidDay = (day) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const date = new Date(`${day}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === day;
};

const formatHour = (date) => hourFormat.format(new Date(date));

module.exports = { toParisDate, isValidDay, formatHour };
