/**
 * Combines an event Date and time string (e.g. "09:30" or "09:30 AM")
 * and returns true if the event is still upcoming.
 */
function isEventUpcoming(dateValue, timeStr) {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return false;

  const year = d.getUTCFullYear();
  const month = d.getUTCMonth();
  const day = d.getUTCDate();

  let hours = 23;
  let minutes = 59;

  if (typeof timeStr === 'string' && timeStr.trim()) {
    const match24 = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
    const match12 = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (match24) {
      hours = Math.min(23, parseInt(match24[1], 10));
      minutes = Math.min(59, parseInt(match24[2], 10));
    } else if (match12) {
      let h = parseInt(match12[1], 10);
      const m = parseInt(match12[2], 10);
      const period = match12[3].toUpperCase();
      if (period === 'PM' && h < 12) h += 12;
      if (period === 'AM' && h === 12) h = 0;
      hours = h;
      minutes = m;
    }
  }

  const eventDateTime = new Date(year, month, day, hours, minutes, 59, 999);
  return eventDateTime.getTime() > Date.now();
}

module.exports = { isEventUpcoming };
