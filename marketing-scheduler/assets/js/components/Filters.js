import {
  CATEGORIES, PLATFORMS, STATUSES, STATUS_LABEL,
  PRIORITIES, CAMPAIGNS, DEFAULT_TAGS, TEMPLATES, catColor,
} from '../utils/Constants.js';
import { getUsers } from '../services/UserStore.js';
import { esc } from '../utils/Helpers.js';

export function renderFilters(allActivities, filters) {
  const counts = (key) => {
    const m = {};
    allActivities.forEach((a) => {
      const val = a[key];
      if (val) m[val] = (m[val] || 0) + 1;
    });
    return m;
  };

  const tagCounts = {};
  allActivities.forEach((a) => {
    (a.tags || []).forEach((t) => {
      tagCounts[t] = (tagCounts[t] || 0) + 1;
    });
  });

  const row = (group, val, label, dot, count) =>
    `<label class="chk">
      <input type="checkbox" data-group="${group}" data-val="${esc(val)}" ${filters[group]?.has(val) ? 'checked' : ''}>
      ${dot ? `<span class="dot" style="background:${dot}"></span>` : ''}
      <span>${esc(label)}</span>
      <span class="cnt">${count || 0}</span>
    </label>`;

  document.getElementById('f-category').innerHTML =
    Object.keys(CATEGORIES).map((k) =>
      row('category', k, CATEGORIES[k].label, catColor(k), counts('category')[k]),
    ).join('');

  document.getElementById('f-platform').innerHTML =
    PLATFORMS.map((p) => row('platform', p, p, null, counts('platform')[p])).join('');

  document.getElementById('f-owner').innerHTML =
    Object.entries(getUsers()).map(([o, meta]) =>
      row('owner', o, o, meta.color, counts('owner')[o]),
    ).join('');

  document.getElementById('f-status').innerHTML =
    STATUSES.map((s) => row('status', s, STATUS_LABEL[s], null, counts('status')[s])).join('');

  const allPriorities = [...new Set([
    ...PRIORITIES,
    ...allActivities.map((a) => a.priority).filter(Boolean),
  ])];
  document.getElementById('f-priority').innerHTML =
    allPriorities.map((p) => row('priority', p, p, null, counts('priority')[p])).join('');

  document.getElementById('f-campaign').innerHTML =
    CAMPAIGNS.map((c) => row('campaign', c, c, null, counts('campaign')[c])).join('');

  const allTags = [...new Set([...DEFAULT_TAGS, ...Object.keys(tagCounts)])];
  document.getElementById('f-tags').innerHTML =
    allTags.map((t) => row('tags', t, t, null, tagCounts[t])).join('');

  document.getElementById('templateList').innerHTML =
    Object.entries(TEMPLATES).map(([id, t]) =>
      `<button type="button" class="template-btn" data-template="${id}">
        <span>${t.icon}</span> ${esc(t.label)}
      </button>`,
    ).join('');
}

let filtersBound = false;

export function bindFilterEvents(onFilterChange, onTemplateSelect) {
  if (filtersBound) return;
  filtersBound = true;

  const rail = document.getElementById('rail');
  rail.addEventListener('change', (e) => {
    const cb = e.target;
    if (cb.matches('input[type=checkbox][data-group]')) {
      onFilterChange(cb.dataset.group, cb.dataset.val, cb.checked);
    }
  });

  rail.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-template]');
    if (btn) onTemplateSelect(btn.dataset.template);
  });
}
