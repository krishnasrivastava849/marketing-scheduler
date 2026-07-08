import { esc } from '../utils/Helpers.js';
import { dayKey, sameDay, weekRange, groupByDay, fmtTime } from '../utils/DateUtils.js';
import { CATEGORIES, STATUS_LABEL, catColor, catBg } from '../utils/Constants.js';
import { getHeatLevel } from './StatsBar.js';
import { CONFIG } from '../config.js';

export function renderMonthView(state, visibleActivities, callbacks, totalAll = 0) {
  const { view: viewDate, selected } = state;
  const y = viewDate.getFullYear();
  const m = viewDate.getMonth();
  const byDay = groupByDay(visibleActivities);
  const first = new Date(y, m, 1);
  const startDow = first.getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const today = new Date();
  const selWeek = selected ? weekRange(selected) : null;
  const mount = document.getElementById('viewMount');

  mount.innerHTML =
    '<div class="weekdays"><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></div><div class="grid" id="grid"></div>';

  if (totalAll === 0) {
    const hint = document.createElement('div');
    hint.className = 'workspace-empty';
    hint.innerHTML = 'Your calendar is empty — click <strong>+</strong> on any day or use <strong>Add Activity</strong> to get started. You can also <strong>Import CSV</strong> from the sidebar.';
    mount.insertBefore(hint, mount.firstChild);
  }

  const grid = document.getElementById('grid');
  const totalCells = Math.ceil((startDow + daysInMonth) / 7) * 7;

  for (let i = 0; i < totalCells; i++) {
    const dayNum = i - startDow + 1;
    const inMonth = dayNum >= 1 && dayNum <= daysInMonth;
    const cellDate = new Date(y, m, dayNum);
    const cell = document.createElement('div');
    cell.className = `cell${inMonth ? '' : ' muted'}`;

    if (inMonth) {
      if (sameDay(cellDate, today)) cell.classList.add('today');
      if (selected && sameDay(cellDate, selected)) cell.classList.add('selected');
      if (selWeek && cellDate >= selWeek[0] && cellDate <= selWeek[1]
        && !(selected && sameDay(cellDate, selected))) {
        cell.classList.add('week-hl');
      }

      const list = byDay[dayKey(cellDate)] || [];
      const heat = getHeatLevel(list.length);
      if (heat > 0) cell.classList.add(`heat-${heat}`);

      const badge = list.length ? `<span class="badge">${list.length}</span>` : '';
      let chips = '';
      list.slice(0, CONFIG.maxChipsPerCell).forEach((a) => {
        const done = a.status === 'Published';
        chips += `<div class="chip${done ? ' done' : ''}" data-id="${a.id}" draggable="true" style="background:${catBg(a.category)};color:${catColor(a.category)}"><span class="ic">${CATEGORIES[a.category].icon}</span><span class="tx">${esc(a.title)}</span></div>`;
      });
      if (list.length > CONFIG.maxChipsPerCell) {
        chips += `<div class="more-chip">+${list.length - CONFIG.maxChipsPerCell} more</div>`;
      }
      const dots = list.slice(0, CONFIG.maxDotsPerCell).map((a) =>
        `<i style="background:${catColor(a.category)}"></i>`,
      ).join('');

      cell.innerHTML = `<div class="date-num">${dayNum}${badge}</div><div class="chips">${chips}</div><div class="dot-row">${dots}</div><button class="add-day" data-date="${cellDate.toISOString()}">＋</button>`;
      cell.dataset.date = cellDate.toISOString();
      cell.addEventListener('click', (e) => {
        if (e.target.closest('.add-day') || e.target.closest('.chip')) return;
        callbacks.onSelectDate(cellDate);
      });
      enableDrop(cell, cellDate, callbacks);
    }

    grid.appendChild(cell);
  }

  bindDraggables(state, visibleActivities, callbacks);
  bindAddDay(callbacks);
}

function enableDrop(cell, date, callbacks) {
  cell.addEventListener('dragover', (e) => {
    if (callbacks.getDragId()) {
      e.preventDefault();
      cell.classList.add('drop');
    }
  });
  cell.addEventListener('dragleave', () => cell.classList.remove('drop'));
  cell.addEventListener('drop', async (e) => {
    e.preventDefault();
    cell.classList.remove('drop');
    const dragId = callbacks.getDragId();
    if (dragId) await callbacks.onReschedule(dragId, date);
  });
}

function bindDraggables(state, visibleActivities, callbacks) {
  document.querySelectorAll('[data-id][draggable=true]').forEach((el) => {
    const activity = visibleActivities.find((a) => a.id === el.dataset.id);
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onEdit(el.dataset.id);
    });
    el.addEventListener('dragstart', (e) => {
      callbacks.setDragId(el.dataset.id);
      el.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
    });
    el.addEventListener('dragend', () => {
      el.classList.remove('dragging');
      callbacks.setDragId(null);
    });
    if (activity) callbacks.bindTooltip(el, activity);
  });
}

function bindAddDay(callbacks) {
  document.querySelectorAll('.add-day').forEach((b) => {
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onAdd(new Date(b.dataset.date));
    });
  });
}

export { bindDraggables, bindAddDay, enableDrop };
