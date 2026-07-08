import { renderActivityCard } from './ActivityCard.js';
import { esc } from '../utils/Helpers.js';
import { sameDay, weekRange } from '../utils/DateUtils.js';

export function renderDetailPanel(selected, visibleActivities, callbacks) {
  if (!selected) return;

  const panelDate = document.getElementById('panelDate');
  const panelSub = document.getElementById('panelSub');
  const panelBody = document.getElementById('panelBody');

  panelDate.textContent = selected.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  panelSub.textContent = `${selected.toLocaleDateString('en-US', { weekday: 'long' })} · ${selected.getFullYear()}`;

  const dayList = visibleActivities
    .filter((a) => sameDay(new Date(a.datetime), selected))
    .sort((a, b) => new Date(a.datetime) - new Date(b.datetime));

  const [ws, we] = weekRange(selected);
  const weekList = visibleActivities
    .filter((a) => {
      const d = new Date(a.datetime);
      return d >= ws && d <= we && !sameDay(d, selected);
    })
    .sort((a, b) => new Date(a.datetime) - new Date(b.datetime));

  let html = `<div class="seg"><div class="seg-title">On this day <span class="n">${dayList.length}</span></div>`;
  html += dayList.length
    ? dayList.map((a) => renderActivityCard(a, {
      showBulkSelect: callbacks.bulkMode,
      selected: callbacks.selectedIds?.has(a.id),
      showTimeline: true,
      showComments: true,
    })).join('')
    : `<div class="empty"><div class="big">🗓️</div><div class="t">Nothing scheduled</div><div>This date is open.</div><button class="cta" id="emptyAdd">＋ Add activity</button></div>`;

  const wLabel = `${ws.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${we.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  html += `</div><div class="seg-divider"></div>`;
  html += `<div class="seg"><div class="seg-title">Rest of the week · ${esc(wLabel)} <span class="n">${weekList.length}</span></div>`;
  html += weekList.length
    ? weekList.map((a) => renderActivityCard(a, {
      showBulkSelect: callbacks.bulkMode,
      selected: callbacks.selectedIds?.has(a.id),
      compact: true,
    })).join('')
    : `<div class="empty"><div class="big">📭</div><div class="t">Week is clear</div><div>No other activities this week.</div></div>`;
  html += '</div>';

  panelBody.innerHTML = html;
  panelBody.scrollTop = 0;

  panelBody.querySelectorAll('[data-edit]').forEach((b) => {
    b.onclick = () => callbacks.onEdit(b.dataset.edit);
  });
  panelBody.querySelectorAll('[data-dup]').forEach((b) => {
    b.onclick = () => callbacks.onDuplicate(b.dataset.dup);
  });
  panelBody.querySelectorAll('[data-del]').forEach((b) => {
    b.onclick = () => callbacks.onDelete(b.dataset.del);
  });
  panelBody.querySelectorAll('[data-cycle]').forEach((b) => {
    b.onclick = () => callbacks.onCycleStatus(b.dataset.cycle);
  });
  panelBody.querySelectorAll('[data-bulk]').forEach((cb) => {
    cb.onchange = () => callbacks.onBulkToggle(cb.dataset.bulk, cb.checked);
  });
  panelBody.querySelectorAll('[data-chk]').forEach((cb) => {
    cb.onchange = () => callbacks.onChecklistToggle(cb.dataset.chk, cb.dataset.chkId, cb.checked);
  });
  panelBody.querySelectorAll('[data-comment-add]').forEach((btn) => {
    btn.onclick = () => {
      const input = panelBody.querySelector(`[data-comment-input="${btn.dataset.commentAdd}"]`);
      if (input?.value.trim()) {
        callbacks.onAddComment(btn.dataset.commentAdd, input.value.trim());
        input.value = '';
      }
    };
  });

  const emptyAdd = document.getElementById('emptyAdd');
  if (emptyAdd) emptyAdd.onclick = () => callbacks.onAdd(selected);
}

export function openPanel() {
  document.getElementById('panel').classList.add('open');
}

export function closePanel() {
  document.getElementById('panel').classList.remove('open');
}
