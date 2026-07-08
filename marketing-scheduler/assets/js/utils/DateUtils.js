import { MONTHS } from './Constants.js';

export function dayKey(d) {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear()
    && a.getMonth() === b.getMonth()
    && a.getDate() === b.getDate();
}

export function pad2(n) {
  return String(n).padStart(2, '0');
}

export function toDateInput(d) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function fmtTime(dt) {
  return new Date(dt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function fmtLongDate(d) {
  return d.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });
}

export function weekRange(d) {
  const s = new Date(d);
  s.setDate(d.getDate() - d.getDay());
  s.setHours(0, 0, 0, 0);
  const e = new Date(s);
  e.setDate(s.getDate() + 6);
  e.setHours(23, 59, 59, 999);
  return [s, e];
}

export function isoFromParts(y, m, day, hh, mm) {
  return new Date(y, m, day, hh, mm).toISOString();
}

export function startOfDay(d) {
  const r = new Date(d);
  r.setHours(0, 0, 0, 0);
  return r;
}

export function endOfDay(d) {
  const r = new Date(d);
  r.setHours(23, 59, 59, 999);
  return r;
}

export function isOverdue(activity) {
  if (['Published', 'Archived'].includes(activity.status)) return false;
  return new Date(activity.datetime) < startOfDay(new Date());
}

export function formatPeriodTitle(mode, viewDate) {
  if (mode === 'month') {
    return `${MONTHS[viewDate.getMonth()]} ${viewDate.getFullYear()}`;
  }
  if (mode === 'week') {
    const [s, e] = weekRange(viewDate);
    return `${s.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${e.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${e.getFullYear()}`;
  }
  return `${MONTHS[viewDate.getMonth()]} ${viewDate.getFullYear()} · Agenda`;
}

export function groupByDay(list) {
  const m = {};
  list.forEach((a) => {
    const d = new Date(a.datetime);
    (m[dayKey(d)] = m[dayKey(d)] || []).push(a);
  });
  Object.values(m).forEach((l) => l.sort((a, b) => new Date(a.datetime) - new Date(b.datetime)));
  return m;
}
