import { esc } from '../utils/Helpers.js';
import { dayKey, sameDay, weekRange, groupByDay, fmtTime } from '../utils/DateUtils.js';
import { CATEGORIES, catColor } from '../utils/Constants.js';
import { bindDraggables, bindAddDay, enableDrop } from './MonthView.js';

export function renderWeekView(state, visibleActivities, callbacks, totalAll = 0) {
  const [ws] = weekRange(state.view);
  const byDay = groupByDay(visibleActivities);
  const today = new Date();
  const mount = document.getElementById('viewMount');
  mount.innerHTML = '<div class="week-grid" id="weekGrid"></div>';
  const grid = document.getElementById('weekGrid');

  for (let i = 0; i < 7; i++) {
    const d = new Date(ws);
    d.setDate(ws.getDate() + i);
    const col = document.createElement('div');
    col.className = `week-col${sameDay(d, today) ? ' today' : ''}`;
    const list = byDay[dayKey(d)] || [];

    let ev = '';
    list.forEach((a) => {
      const done = a.status === 'Published';
      ev += `<div class="w-event${done ? ' done' : ''}" data-id="${a.id}" draggable="true" style="border-left-color:${catColor(a.category)}">
        <div class="wt">${fmtTime(a.datetime)}</div>
        <div class="wtitle">${esc(a.title)}</div>
        <div class="wcat" style="color:${catColor(a.category)}">${CATEGORIES[a.category].icon} ${esc(a.platform)}</div>
      </div>`;
    });

    if (!list.length) {
      ev = `<button class="add-day" style="position:static;opacity:1;width:100%;height:30px;border-radius:7px" data-date="${d.toISOString()}">＋</button>`;
    }

    col.innerHTML = `<div class="wc-head"><div class="dow">${d.toLocaleDateString('en-US', { weekday: 'short' })}</div><div class="dnum">${d.getDate()}</div></div><div class="wc-body">${ev}</div>`;
    col.querySelector('.wc-head').addEventListener('click', () => callbacks.onSelectDate(d));
    enableDrop(col, d, callbacks);
    grid.appendChild(col);
  }

  bindDraggables(state, visibleActivities, callbacks);
  bindAddDay(callbacks);
}
