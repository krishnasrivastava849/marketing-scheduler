import { CATEGORIES, STATUS_LABEL } from '../utils/Constants.js';
import { toDateInput, fmtTime } from '../utils/DateUtils.js';

export function exportCSV(activities) {
  const rows = activities.slice().sort((a, b) => new Date(a.datetime) - new Date(b.datetime));
  const head = [
    'Title', 'Category', 'Platform', 'Date', 'Time', 'Status',
    'Owner', 'Priority', 'Campaign', 'Tags', 'Description', 'ClickUp', 'Notes',
  ];
  const q = (s) => `"${String(s == null ? '' : s).replace(/"/g, '""')}"`;
  const lines = [head.join(',')];

  rows.forEach((a) => {
    const d = new Date(a.datetime);
    lines.push([
      a.title,
      CATEGORIES[a.category]?.label || a.category,
      a.platform,
      toDateInput(d),
      fmtTime(a.datetime),
      STATUS_LABEL[a.status] || a.status,
      a.owner,
      a.priority,
      a.campaign || '',
      (a.tags || []).join('; '),
      a.description,
      a.clickup,
      a.notes,
    ].map(q).join(','));
  });

  const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `marketing-schedule-${toDateInput(new Date())}.csv`;
  link.click();
  URL.revokeObjectURL(url);
  return rows.length;
}
