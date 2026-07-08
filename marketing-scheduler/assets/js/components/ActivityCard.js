import { esc, initials, checklistProgress } from '../utils/Helpers.js';
import {
  CATEGORIES, STATUS_LABEL, catColor, catBg,
} from '../utils/Constants.js';
import { getUsers } from '../services/UserStore.js';
import { fmtTime } from '../utils/DateUtils.js';

export function renderActivityCard(activity, options = {}) {
  const {
    showBulkSelect = false,
    selected = false,
    showChecklist = true,
    showTimeline = false,
    showComments = false,
    compact = false,
  } = options;

  const c = CATEGORIES[activity.category] || { icon: '📋', label: activity.category };
  const col = catColor(activity.category);
  const bg = catBg(activity.category);
  const ownerColor = (getUsers()[activity.owner] || { color: '#888' }).color;
  const notes = activity.notes
    ? `<div class="a-notes">📝 ${esc(activity.notes)}</div>`
    : '';

  const tags = (activity.tags || []).slice(0, 4).map((t) =>
    `<span class="pill tag">${esc(t)}</span>`,
  ).join('');

  const campaign = activity.campaign
    ? `<span class="pill campaign">${esc(activity.campaign)}</span>`
    : '';

  const progress = checklistProgress(activity.checklist);
  const checklistHtml = showChecklist && activity.checklist?.length ? `
    <div class="checklist-bar">
      <div class="checklist-progress">
        <span>Checklist</span>
        <div class="checklist-track"><div class="checklist-fill" style="width:${progress}%"></div></div>
        <span>${progress}%</span>
      </div>
      ${compact ? '' : `
        <div class="checklist-items">
          ${activity.checklist.map((item) => `
            <label class="checklist-item${item.done ? ' done' : ''}">
              <input type="checkbox" data-chk="${activity.id}" data-chk-id="${item.id}" ${item.done ? 'checked' : ''}>
              ${esc(item.text)}
            </label>
          `).join('')}
        </div>
      `}
    </div>
  ` : '';

  const attachments = (activity.attachments || []).length ? `
    <div class="attachments">
      ${activity.attachments.map((att) => `
        <a class="attachment" href="${esc(att.url)}" target="_blank" rel="noopener">
          📎 ${esc(att.name || att.type)}
        </a>
      `).join('')}
    </div>
  ` : '';

  const bulkCheckbox = showBulkSelect
    ? `<input type="checkbox" class="bulk-select" data-bulk="${activity.id}" ${selected ? 'checked' : ''}>`
    : '';

  const timelineHtml = showTimeline && activity.timeline?.length ? `
    <div class="timeline">
      ${[...activity.timeline].reverse().slice(0, 5).map((t) => `
        <div class="timeline-item">
          <span class="tl-dot"></span>
          <div class="tl-body">
            <div class="tl-type">${esc(formatTimelineType(t))}</div>
            <div class="tl-time">${new Date(t.timestamp).toLocaleString()}</div>
          </div>
        </div>
      `).join('')}
    </div>
  ` : '';

  const commentsHtml = showComments ? `
    <div class="comments">
      ${(activity.comments || []).map((cm) => `
        <div class="comment">
          <div class="c-author">${esc(cm.author)}</div>
          <div class="c-text">${esc(cm.text)}</div>
        </div>
      `).join('')}
      <div class="comment-form">
        <input type="text" placeholder="Add a comment…" data-comment-input="${activity.id}">
        <button type="button" data-comment-add="${activity.id}">Post</button>
      </div>
    </div>
  ` : '';

  return `
    <div class="act${selected ? ' selected' : ''}" data-id="${activity.id}">
      ${bulkCheckbox}
      <span class="bar" style="background:${col}"></span>
      <div class="a-head">
        <div class="a-ic" style="background:${bg};color:${col}">${c.icon}</div>
        <div style="flex:1">
          <div class="a-title">${esc(activity.title)}</div>
          <div class="a-time">${fmtTime(activity.datetime)} · ${new Date(activity.datetime).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</div>
        </div>
      </div>
      <div class="a-meta">
        <span class="pill cat" style="background:${col}">${c.label}</span>
        <span class="pill plat">${esc(activity.platform)}</span>
        ${campaign}
        ${tags}
        <span class="pill prio-${activity.priority}">${activity.priority}</span>
        <span class="status ${activity.status}" data-cycle="${activity.id}" title="Click to change status">
          <span class="sd"></span>${STATUS_LABEL[activity.status] || activity.status}
        </span>
      </div>
      <div class="a-desc">${esc(activity.description)}</div>
      ${notes}
      ${checklistHtml}
      ${attachments}
      ${timelineHtml}
      ${commentsHtml}
      <div class="a-foot">
        <span class="owner">
          <span class="avatar" style="background:${ownerColor}">${initials(activity.owner)}</span>
          ${esc(activity.owner)}
        </span>
        <div class="act-tools">
          <a class="tool-btn cu" href="${esc(activity.clickup || '#')}" target="_blank" rel="noopener" title="Open ClickUp task">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M7 17 17 7M9 7h8v8"/></svg>
          </a>
          <button class="tool-btn edit" data-edit="${activity.id}" title="Edit">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
          </button>
          <button class="tool-btn dup" data-dup="${activity.id}" title="Duplicate">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>
          </button>
          <button class="tool-btn del" data-del="${activity.id}" title="Delete">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>
          </button>
        </div>
      </div>
    </div>`;
}

function formatTimelineType(entry) {
  const map = {
    created: 'Created',
    updated: 'Updated',
    status_change: `Status: ${entry.from || ''} → ${entry.to || ''}`,
    completed: 'Completed',
  };
  return map[entry.type] || entry.type;
}
