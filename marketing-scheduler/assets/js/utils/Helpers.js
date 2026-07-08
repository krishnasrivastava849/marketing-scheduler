import { LEGACY_STATUS_MAP, DEFAULT_CHECKLIST } from './Constants.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
  }[c]));
}

export function initials(n) {
  return n.slice(0, 2).toUpperCase();
}

export function generateId(prefix = 'ACT') {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
}

export function migrateStatus(status) {
  return LEGACY_STATUS_MAP[status] || status;
}

export function normalizeActivity(raw) {
  const now = new Date().toISOString();
  const status = migrateStatus(raw.status || 'Draft');
  return {
    id: raw.id,
    title: raw.title || '',
    category: raw.category || 'Post',
    platform: raw.platform || 'LinkedIn',
    datetime: raw.datetime,
    status,
    owner: raw.owner || 'Sanchit',
    priority: raw.priority || 'Medium',
    description: raw.description || '',
    clickup: raw.clickup || '',
    notes: raw.notes || '',
    campaign: raw.campaign || 'General',
    tags: raw.tags || [],
    checklist: normalizeChecklist(raw.checklist),
    attachments: raw.attachments || [],
    comments: raw.comments || [],
    timeline: raw.timeline || [{ type: 'created', timestamp: raw.createdAt || now }],
    recurrence: raw.recurrence || { type: 'none' },
    templateId: raw.templateId || null,
    customFields: raw.customFields || {},
    createdAt: raw.createdAt || now,
    updatedAt: raw.updatedAt || now,
  };
}

export function normalizeChecklist(items) {
  if (!items || !items.length) {
    return DEFAULT_CHECKLIST.map((text, i) => ({
      id: `chk-${i}`, text, done: false,
    }));
  }
  return items.map((item, i) => {
    if (typeof item === 'string') {
      return { id: `chk-${i}`, text: item, done: false };
    }
    return { id: item.id || `chk-${i}`, text: item.text, done: !!item.done };
  });
}

export function checklistProgress(checklist) {
  if (!checklist?.length) return 0;
  const done = checklist.filter((c) => c.done).length;
  return Math.round((done / checklist.length) * 100);
}

export function passesFilters(activity, filters, search) {
  if (filters.category.size && !filters.category.has(activity.category)) return false;
  if (filters.platform.size && !filters.platform.has(activity.platform)) return false;
  if (filters.owner.size && !filters.owner.has(activity.owner)) return false;
  if (filters.status.size && !filters.status.has(activity.status)) return false;
  if (filters.priority.size && !filters.priority.has(activity.priority)) return false;
  if (filters.campaign.size && !filters.campaign.has(activity.campaign)) return false;
  if (filters.tags.size) {
    const actTags = new Set(activity.tags || []);
    const hasTag = [...filters.tags].some((t) => actTags.has(t));
    if (!hasTag) return false;
  }
  if (search) {
    const q = search.toLowerCase();
    const hay = [
      activity.title, activity.description, activity.notes,
      activity.platform, activity.owner, activity.category,
      activity.campaign, activity.priority, activity.clickup,
      ...(activity.tags || []),
    ].join(' ').toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

export function addTimelineEntry(activity, type, meta = {}) {
  activity.timeline = activity.timeline || [];
  activity.timeline.push({ type, timestamp: new Date().toISOString(), ...meta });
  activity.updatedAt = new Date().toISOString();
}

export function fillSelect(el, arr, labelFn) {
  el.innerHTML = arr.map((v) =>
    `<option value="${esc(v)}">${esc(labelFn ? labelFn(v) : v)}</option>`,
  ).join('');
}
