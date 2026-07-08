import { getProvider } from './services/Storage.js';
import { exportCSV } from './services/ExportCSV.js';
import { importCSV } from './services/ImportCSV.js';
import { passesFilters, addTimelineEntry, normalizeActivity } from './utils/Helpers.js';
import {
  CATEGORIES, PLATFORMS, STATUSES, PRIORITIES, CAMPAIGNS, TEMPLATES,
} from './utils/Constants.js';
import { sameDay } from './utils/DateUtils.js';
import { ViewManager } from './components/Calendar.js';
import { Modal, initAttachmentTypeSelect } from './components/Modal.js';
import { renderDetailPanel, openPanel, closePanel } from './components/DetailPanel.js';
import { renderFilters, bindFilterEvents } from './components/Filters.js';
import { computeStats, renderStatsBar } from './components/StatsBar.js';
import { initToast, toast } from './components/Toast.js';
import { initTooltip, bindTooltip } from './components/Tooltip.js';
import { initSearch, clearSearch } from './components/Search.js';
import {
  initHeader, setActiveView, initToolbar, initSidebar, renderBulkBar,
} from './components/Toolbar.js';
import { initTheme } from './services/Theme.js';
import {
  loadUsers, getUsers, getUserNames, removeUser,
  countActivitiesForUser,
} from './services/UserStore.js';
import { initUserManager, closeUserManager, refreshUserManagerList } from './components/UserManager.js';

const provider = getProvider();
const viewManager = new ViewManager();

const state = {
  mode: 'month',
  view: new Date(),
  selected: null,
  all: [],
  filters: {
    category: new Set(),
    platform: new Set(),
    owner: new Set(),
    status: new Set(),
    priority: new Set(),
    campaign: new Set(),
    tags: new Set(),
  },
  search: '',
  dragId: null,
  bulkMode: false,
  selectedIds: new Set(),
};

let modal;
let confirmAction = null;

function visibleActivities() {
  return state.all.filter((a) => passesFilters(a, state.filters, state.search));
}

function refresh() {
  const vis = visibleActivities();
  renderStatsBar(computeStats(vis, state.selected));
  viewManager.render(state, vis, calendarCallbacks(), state.all.length);
  if (state.selected) {
    renderDetailPanel(state.selected, vis, panelCallbacks());
    openPanel();
  }
  renderBulkBar(state.selectedIds.size, bulkCallbacks());
}

function calendarCallbacks() {
  return {
    onSelectDate: (d) => selectDate(d),
    onEdit: (id) => openEdit(id),
    onAdd: (d) => modal.openAdd(d),
    onReschedule: reschedule,
    getDragId: () => state.dragId,
    setDragId: (id) => { state.dragId = id; },
    bindTooltip: (el, activity) => bindTooltip(el, activity),
  };
}

function panelCallbacks() {
  return {
    bulkMode: state.bulkMode,
    selectedIds: state.selectedIds,
    onEdit: (id) => openEdit(id),
    onDuplicate: duplicate,
    onDelete: askDelete,
    onCycleStatus: cycleStatus,
    onAdd: (d) => modal.openAdd(d),
    onBulkToggle: (id, checked) => {
      if (checked) state.selectedIds.add(id);
      else state.selectedIds.delete(id);
      refresh();
    },
    onChecklistToggle: toggleChecklist,
    onAddComment: addComment,
  };
}

function bulkCallbacks() {
  return {
    onBulkDelete: () => askBulkDelete(),
    onBulkStatus: () => bulkStatus(),
    onBulkAssign: () => bulkAssign(),
    onBulkMove: () => bulkMove(),
    onBulkExport: () => bulkExport(),
    onBulkClear: () => { state.selectedIds.clear(); refresh(); },
  };
}

async function loadData() {
  state.all = await provider.getActivities();
}

function selectDate(d) {
  state.selected = new Date(d);
  openPanel();
  refresh();
}

function closePanelHandler() {
  state.selected = null;
  closePanel();
  refresh();
}

async function reschedule(id, newDate) {
  const a = state.all.find((x) => x.id === id);
  if (!a) return;
  const old = new Date(a.datetime);
  const nd = new Date(newDate);
  nd.setHours(old.getHours(), old.getMinutes(), 0, 0);
  if (sameDay(old, nd)) return;
  a.datetime = nd.toISOString();
  addTimelineEntry(a, 'updated', { field: 'datetime' });
  await provider.upsert(a);
  await loadData();
  refresh();
  toast(`Moved to ${nd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`);
}

function openEdit(id) {
  const a = state.all.find((x) => x.id === id);
  if (a) modal.openEdit(a);
}

async function saveActivity(editingId, formData) {
  let act;
  if (editingId) {
    act = normalizeActivity({ ...state.all.find((x) => x.id === editingId), ...formData });
    addTimelineEntry(act, 'updated');
  } else {
    act = normalizeActivity({ id: provider.newId(), ...formData });
  }

  await provider.upsert(act);

  if (formData.recurrence?.type && formData.recurrence.type !== 'none' && !editingId) {
    await generateRecurrences(act, formData.recurrence.type);
  }

  modal.close();
  await loadData();

  if (!state.selected || !sameDay(new Date(act.datetime), state.selected)) {
    selectDate(new Date(act.datetime));
  } else {
    refresh();
  }
  toast(editingId ? 'Activity updated' : 'Activity added');
}

async function generateRecurrences(base, type) {
  const intervals = { daily: 1, weekly: 7, monthly: 30, custom: 14 };
  const days = intervals[type] || 7;
  for (let i = 1; i <= 3; i++) {
    const d = new Date(base.datetime);
    d.setDate(d.getDate() + days * i);
    const copy = normalizeActivity({
      ...base,
      id: provider.newId(),
      datetime: d.toISOString(),
      title: `${base.title} (${type} #${i + 1})`,
      status: 'Draft',
      recurrence: { type, parentId: base.id, instance: i + 1 },
    });
    addTimelineEntry(copy, 'created', { recurring: true });
    await provider.upsert(copy);
  }
}

async function cycleStatus(id) {
  const a = state.all.find((x) => x.id === id);
  if (!a) return;
  const idx = STATUSES.indexOf(a.status);
  const prevStatus = a.status;
  a.status = STATUSES[idx >= 0 ? (idx + 1) % STATUSES.length : 0];
  if (a.status === 'Published') {
    addTimelineEntry(a, 'completed');
  } else {
    addTimelineEntry(a, 'status_change', { from: prevStatus, to: a.status });
  }
  await provider.upsert(a);
  await loadData();
  refresh();
  toast(`Status → ${a.status}`);
}

async function duplicate(id) {
  const a = state.all.find((x) => x.id === id);
  if (!a) return;
  const copy = normalizeActivity({
    ...a,
    id: provider.newId(),
    title: `${a.title} (copy)`,
    status: 'Draft',
  });
  addTimelineEntry(copy, 'created', { duplicatedFrom: id });
  await provider.upsert(copy);
  await loadData();
  refresh();
  toast('Activity duplicated');
}

async function toggleChecklist(activityId, chkId, done) {
  const a = state.all.find((x) => x.id === activityId);
  if (!a) return;
  a.checklist = a.checklist.map((c) =>
    (c.id === chkId ? { ...c, done } : c),
  );
  addTimelineEntry(a, 'updated', { field: 'checklist' });
  await provider.upsert(a);
  await loadData();
  refresh();
}

async function addComment(activityId, text) {
  const a = state.all.find((x) => x.id === activityId);
  if (!a) return;
  a.comments = a.comments || [];
  a.comments.push({
    id: `cmt-${Date.now()}`,
    author: 'You',
    text,
    createdAt: new Date().toISOString(),
  });
  addTimelineEntry(a, 'updated', { field: 'comments' });
  await provider.upsert(a);
  await loadData();
  refresh();
  toast('Comment added');
}

async function handleImportCSV(file) {
  if (!file) return;
  try {
    const count = await importCSV(file, provider);
    await loadData();
    renderFilters(state.all, state.filters);
    refresh();
    toast(`Imported ${count} activities`);
  } catch {
    toast('Import failed — check CSV format', true);
  }
}

function askDelete(id) {
  const a = state.all.find((x) => x.id === id);
  if (!a) return;
  showConfirm('🗑️', 'Delete activity?', `"${a.title}" will be permanently removed.`, 'Delete', 'var(--red)', async () => {
    await provider.remove(id);
    modal.close();
    await loadData();
    refresh();
    toast('Activity deleted');
  });
}

async function handleDeleteUser(name) {
  const count = countActivitiesForUser(state.all, name);
  const users = getUsers();
  if (Object.keys(users).length <= 1) {
    toast('At least one team member is required', true);
    return;
  }
  const fallback = getUserNames().find((n) => n !== name);
  const msg = count > 0
    ? `"${name}" has ${count} activit${count === 1 ? 'y' : 'ies'}. They will be reassigned to ${fallback}.`
    : `Remove "${name}" from the team?`;

  showConfirm('👤', 'Remove team member?', msg, 'Remove', 'var(--red)', async () => {
    const toReassign = state.all.filter((a) => a.owner === name);
    removeUser(name);
    for (const a of toReassign) {
      await provider.upsert({ ...a, owner: fallback });
    }
    state.filters.owner.delete(name);
    await loadData();
    modal.refreshOwnerSelect?.();
    renderFilters(state.all, state.filters);
    refreshUserManagerList();
    refresh();
    toast(`Removed ${name}`);
  });
}

async function handleRenameUser(oldName, newName) {
  const toUpdate = state.all.filter((a) => a.owner === oldName);
  for (const a of toUpdate) {
    await provider.upsert({ ...a, owner: newName });
  }
  if (state.filters.owner.has(oldName)) {
    state.filters.owner.delete(oldName);
    state.filters.owner.add(newName);
  }
  await loadData();
  renderFilters(state.all, state.filters);
  refreshUserManagerList();
  refresh();
}

function onUsersChanged() {
  modal.refreshOwnerSelect();
  renderFilters(state.all, state.filters);
  refreshUserManagerList();
  refresh();
}

function askBulkDelete() {
  const count = state.selectedIds.size;
  showConfirm('🗑️', `Delete ${count} activities?`, 'This action cannot be undone.', 'Delete', 'var(--red)', async () => {
    await provider.bulkRemove([...state.selectedIds]);
    state.selectedIds.clear();
    await loadData();
    refresh();
    toast(`Deleted ${count} activities`);
  });
}

async function bulkStatus() {
  const status = prompt('Enter status (Draft, Review, Approved, Scheduled, Published, Archived):');
  if (!status || !STATUSES.includes(status)) return;
  await provider.bulkUpdate([...state.selectedIds], { status });
  state.selectedIds.clear();
  await loadData();
  refresh();
  toast(`Status updated to ${status}`);
}

async function bulkAssign() {
  const owner = prompt(`Enter owner (${getUserNames().join(', ')}):`);
  if (!owner || !getUsers()[owner]) return;
  await provider.bulkUpdate([...state.selectedIds], { owner });
  state.selectedIds.clear();
  await loadData();
  refresh();
  toast(`Assigned to ${owner}`);
}

async function bulkMove() {
  const dateStr = prompt('Enter new date (YYYY-MM-DD):');
  if (!dateStr) return;
  const ids = [...state.selectedIds];
  for (const id of ids) {
    const a = state.all.find((x) => x.id === id);
    if (!a) continue;
    const old = new Date(a.datetime);
    const nd = new Date(dateStr);
    nd.setHours(old.getHours(), old.getMinutes(), 0, 0);
    a.datetime = nd.toISOString();
    await provider.upsert(a);
  }
  state.selectedIds.clear();
  await loadData();
  refresh();
  toast(`Moved ${ids.length} activities`);
}

function bulkExport() {
  const selected = state.all.filter((a) => state.selectedIds.has(a.id));
  const count = exportCSV(selected);
  toast(`Exported ${count} activities`);
}

function showConfirm(icon, title, msg, yesLabel, yesColor, action) {
  modal.close();
  document.getElementById('confirmIc').textContent = icon;
  document.getElementById('confirmTitle').textContent = title;
  document.getElementById('confirmMsg').textContent = msg;
  document.getElementById('confirmYes').textContent = yesLabel;
  document.getElementById('confirmYes').style.background = yesColor;
  confirmAction = action;
  document.getElementById('confirmOverlay').classList.add('open');
}

function onFilterChange(group, val, checked) {
  if (checked) state.filters[group].add(val);
  else state.filters[group].delete(val);
  refresh();
}

function onSelectAll() {
  state.filters.category = new Set(Object.keys(CATEGORIES));
  state.filters.platform = new Set(PLATFORMS);
  state.filters.owner = new Set(getUserNames());
  state.filters.status = new Set(STATUSES);
  state.filters.priority = new Set(PRIORITIES);
  state.filters.campaign = new Set(CAMPAIGNS);
  renderFilters(state.all, state.filters);
  refresh();
}

function onClearAll() {
  Object.keys(state.filters).forEach((k) => state.filters[k].clear());
  state.search = '';
  clearSearch();
  renderFilters(state.all, state.filters);
  refresh();
}

function onTemplateSelect(templateId) {
  modal.openAdd(state.selected || new Date());
  document.getElementById('fTemplate').value = templateId;
  const t = TEMPLATES[templateId];
  if (t) {
    document.getElementById('fCategory').value = t.category;
    document.getElementById('fPlatform').value = t.platform;
    document.getElementById('fTitle').value = t.label;
  }
}

function bindKeyboard() {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (document.getElementById('confirmOverlay').classList.contains('open')) {
        document.getElementById('confirmOverlay').classList.remove('open');
        confirmAction = null;
      } else if (document.getElementById('usersOverlay').classList.contains('open')) {
        closeUserManager();
      } else if (document.getElementById('overlay').classList.contains('open')) {
        modal.close();
      } else {
        closePanelHandler();
        document.getElementById('rail').classList.remove('show');
      }
    }
    if (e.key === 'ArrowLeft' && e.altKey) {
      viewManager.shiftPeriod(state, -1);
      refresh();
    }
    if (e.key === 'ArrowRight' && e.altKey) {
      viewManager.shiftPeriod(state, 1);
      refresh();
    }
    if ((e.key === 'n' || e.key === 'N') && !/input|textarea|select/i.test(document.activeElement.tagName)) {
      e.preventDefault();
      modal.openAdd(state.selected || new Date());
    }
  });
}

function bindConfirm() {
  document.getElementById('confirmNo').onclick = () => {
    document.getElementById('confirmOverlay').classList.remove('open');
  };
  document.getElementById('confirmYes').onclick = async () => {
    if (confirmAction) await confirmAction();
    document.getElementById('confirmOverlay').classList.remove('open');
    confirmAction = null;
  };
  document.getElementById('confirmOverlay').addEventListener('click', (e) => {
    if (e.target === document.getElementById('confirmOverlay')) {
      document.getElementById('confirmOverlay').classList.remove('open');
      confirmAction = null;
    }
  });
  document.getElementById('confirmBox')?.addEventListener('click', (e) => e.stopPropagation());
}

async function init() {
  initTheme(() => refresh());
  loadUsers();
  initToast();
  initTooltip();
  initAttachmentTypeSelect();

  modal = new Modal({
    onSave: saveActivity,
    onDelete: askDelete,
    onToast: toast,
  });

  initUserManager({
    getActivities: () => state.all,
    onDeleteUser: handleDeleteUser,
    onRenameUser: handleRenameUser,
    onUsersChanged,
  });

  await loadData();
  renderFilters(state.all, state.filters);
  bindFilterEvents(onFilterChange, onTemplateSelect);

  initHeader({
    onAdd: () => modal.openAdd(state.selected || new Date()),
    onViewChange: (mode) => {
      state.mode = mode;
      setActiveView(mode);
      refresh();
    },
  });

  initToolbar({
    onShift: (dir) => { viewManager.shiftPeriod(state, dir); refresh(); },
    onToday: () => selectDate(new Date()),
    onClosePanel: closePanelHandler,
    onAdd: () => modal.openAdd(state.selected || new Date()),
  });

  initSidebar({
    onSelectAll,
    onClearAll,
    onImport: () => document.getElementById('importFile').click(),
    onExport: () => {
      const count = exportCSV(visibleActivities());
      toast(`Exported ${count} activities`);
    },
    onToggleBulk: () => {
      state.bulkMode = !state.bulkMode;
      if (!state.bulkMode) state.selectedIds.clear();
      refresh();
    },
  });

  initSearch((q) => { state.search = q; refresh(); });
  document.getElementById('importFile').addEventListener('change', (e) => {
    handleImportCSV(e.target.files[0]);
    e.target.value = '';
  });
  bindConfirm();
  bindKeyboard();
  setActiveView(state.mode);
  refresh();
}

init();
