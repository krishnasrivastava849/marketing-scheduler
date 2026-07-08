export function initHeader(callbacks) {
  document.getElementById('addBtn').onclick = () => callbacks.onAdd();
  document.querySelectorAll('#viewToggle button').forEach((b) => {
    b.onclick = () => callbacks.onViewChange(b.dataset.view);
  });
  document.getElementById('railToggle').onclick = () => {
    document.getElementById('rail').classList.add('show');
  };
}

export function setActiveView(mode) {
  document.querySelectorAll('#viewToggle button').forEach((x) => {
    x.classList.toggle('active', x.dataset.view === mode);
  });
}

export function initToolbar(callbacks) {
  document.getElementById('prev').onclick = () => callbacks.onShift(-1);
  document.getElementById('next').onclick = () => callbacks.onShift(1);
  document.getElementById('todayBtn').onclick = () => callbacks.onToday();
  document.getElementById('closePanel').onclick = () => callbacks.onClosePanel();
  document.getElementById('panelAdd').onclick = () => callbacks.onAdd();
}

export function initSidebar(callbacks) {
  document.getElementById('selectAll').onclick = () => callbacks.onSelectAll();
  document.getElementById('clearAll').onclick = () => callbacks.onClearAll();
  document.getElementById('importBtn').onclick = () => callbacks.onImport();
  document.getElementById('exportBtn').onclick = () => callbacks.onExport();
  document.getElementById('railClose').onclick = () => {
    document.getElementById('rail').classList.remove('show');
  };
  document.getElementById('bulkModeBtn').onclick = () => callbacks.onToggleBulk();
}

let bulkBarBound = false;

export function renderBulkBar(selectedCount, callbacks) {
  const bar = document.getElementById('bulkBar');
  bar.classList.toggle('show', selectedCount > 0);
  document.getElementById('bulkCount').textContent = `${selectedCount} selected`;

  if (bulkBarBound) return;
  bulkBarBound = true;
  document.getElementById('bulkDelete').onclick = () => callbacks.onBulkDelete();
  document.getElementById('bulkStatus').onclick = () => callbacks.onBulkStatus();
  document.getElementById('bulkAssign').onclick = () => callbacks.onBulkAssign();
  document.getElementById('bulkMove').onclick = () => callbacks.onBulkMove();
  document.getElementById('bulkExport').onclick = () => callbacks.onBulkExport();
  document.getElementById('bulkClear').onclick = () => callbacks.onBulkClear();
}
