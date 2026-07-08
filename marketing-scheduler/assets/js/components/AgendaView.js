import { esc } from '../utils/Helpers.js';
import { sameDay, groupByDay, fmtTime } from '../utils/DateUtils.js';
import { CATEGORIES, STATUS_LABEL, catColor, catBg } from '../utils/Constants.js';

export function renderAgendaView(state, visibleActivities, callbacks, totalAll = 0) {
  const y = state.view.getFullYear();
  const m = state.view.getMonth();
  const vis = visibleActivities.filter((a) => {
    const d = new Date(a.datetime);
    return d.getFullYear() === y && d.getMonth() === m;
  });
  vis.sort((a, b) => new Date(a.datetime) - new Date(b.datetime));
  const byDay = groupByDay(vis);
  const today = new Date();
  const mount = document.getElementById('viewMount');

  if (!vis.length) {
    const empty = totalAll === 0;
    mount.innerHTML = `
      <div class="ag-empty">
        <div class="big">${empty ? '🚀' : '🗓️'}</div>
        <div class="title">${empty ? 'Your calendar is empty' : 'No activities this month'}</div>
        <div class="desc">${empty
    ? 'Add your first activity or import a CSV from the sidebar to begin scheduling.'
    : 'No activities match your filters for this month. Clear filters or add a new activity.'}</div>
        <button class="cta" id="agendaEmptyAdd">＋ Add Activity</button>
      </div>`;
    document.getElementById('agendaEmptyAdd')?.addEventListener('click', () => callbacks.onAdd(new Date()));
    return;
  }

  let html = '<div class="agenda">';
  Object.keys(byDay)
    .sort((a, b) => new Date(byDay[a][0].datetime) - new Date(byDay[b][0].datetime))
    .forEach((k) => {
      const list = byDay[k];
      const d = new Date(list[0].datetime);
      const isToday = sameDay(d, today);
      let items = '';
      list.forEach((a) => {
        const done = a.status === 'Published';
        items += `<div class="ag-item${done ? ' done' : ''}" data-id="${a.id}" style="border-left-color:${catColor(a.category)}">
          <div class="ag-ic" style="background:${catBg(a.category)};color:${catColor(a.category)}">${CATEGORIES[a.category].icon}</div>
          <div class="ag-main">
            <div class="ag-t">${esc(a.title)}</div>
            <div class="ag-s">${fmtTime(a.datetime)} · ${esc(a.platform)} · ${esc(a.owner)} · ${STATUS_LABEL[a.status]}</div>
          </div>
          <span class="pill prio-${a.priority}">${a.priority}</span>
        </div>`;
      });
      html += `<div class="ag-day">
        <div class="ag-date${isToday ? ' today' : ''}">
          <div class="dw">${d.toLocaleDateString('en-US', { weekday: 'short' })}</div>
          <div class="dn">${d.getDate()}</div>
          <div class="dm">${d.toLocaleDateString('en-US', { month: 'short' })}</div>
        </div>
        <div class="ag-items">${items}</div>
      </div>`;
    });
  html += '</div>';
  mount.innerHTML = html;

  mount.querySelectorAll('.ag-item').forEach((it) => {
    it.addEventListener('click', () => callbacks.onEdit(it.dataset.id));
  });
}
