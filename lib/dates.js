// Birthday math is calendar-based, not duration-based: "days until" must ignore
// clock time and DST, so all arithmetic happens on UTC midnight boundaries.
function startOfUTCDay(d) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

// Given a birth date, return the next upcoming birthday occurrence relative to `today`:
// its calendar date, whole days until it, and the age the person will turn that day.
// A birthday landing on `today` returns daysUntil 0 (it's still being celebrated).
function nextBirthday(birthday, today = new Date()) {
  const b = new Date(birthday);
  const t = startOfUTCDay(today);
  let year = t.getUTCFullYear();
  let next = new Date(Date.UTC(year, b.getUTCMonth(), b.getUTCDate()));
  if (next < t) {
    year += 1;
    next = new Date(Date.UTC(year, b.getUTCMonth(), b.getUTCDate()));
  }
  const daysUntil = Math.round((next - t) / 86400000);
  return { date: next, daysUntil, turningAge: year - b.getUTCFullYear() };
}

module.exports = { nextBirthday, startOfUTCDay };
