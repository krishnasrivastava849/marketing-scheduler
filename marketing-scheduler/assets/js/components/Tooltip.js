import { esc } from '../utils/Helpers.js';
import { CATEGORIES, STATUS_LABEL } from '../utils/Constants.js';
import { fmtTime } from '../utils/DateUtils.js';
import { checklistProgress } from '../utils/Helpers.js';

let tt = null;

export function initTooltip() {
  tt = document.getElementById('tooltip');
}

export function showTip(e, activity) {
  if (!tt || !activity) return;
  const c = CATEGORIES[activity.category];
  const progress = checklistProgress(activity.checklist);
  tt.innerHTML = `
    <b>${esc(activity.title)}</b>
    <div class="tt-row">${c?.icon || ''} ${c?.label || activity.category} · ${esc(activity.platform)}</div>
    <div class="tt-row">🕒 ${fmtTime(activity.datetime)} · ${STATUS_LABEL[activity.status]} · ${activity.priority}</div>
    <div class="tt-row">👤 ${esc(activity.owner)} · ${esc(activity.campaign || '')}</div>
    ${progress ? `<div class="tt-row">✓ Checklist ${progress}%</div>` : ''}
  `;
  tt.classList.add('show');
  moveTip(e);
}

export function moveTip(e) {
  if (!tt) return;
  const pad = 14;
  let x = e.clientX + pad;
  let y = e.clientY + pad;
  const r = tt.getBoundingClientRect();
  if (x + r.width > innerWidth) x = e.clientX - r.width - pad;
  if (y + r.height > innerHeight) y = e.clientY - r.height - pad;
  tt.style.left = `${x}px`;
  tt.style.top = `${y}px`;
}

export function hideTip() {
  if (tt) tt.classList.remove('show');
}

export function bindTooltip(el, activity) {
  el.addEventListener('mouseenter', (e) => showTip(e, activity));
  el.addEventListener('mousemove', moveTip);
  el.addEventListener('mouseleave', hideTip);
}
