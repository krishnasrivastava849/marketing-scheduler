import { normalizeActivity, generateId } from '../utils/Helpers.js';
import { CATEGORIES } from '../utils/Constants.js';

const HEADER_MAP = {
  Title: 'title',
  Category: 'category',
  Platform: 'platform',
  Date: 'date',
  Time: 'time',
  Status: 'status',
  Owner: 'owner',
  Priority: 'priority',
  Campaign: 'campaign',
  Tags: 'tags',
  Description: 'description',
  ClickUp: 'clickup',
  Notes: 'notes',
};

function resolveCategory(label) {
  const entry = Object.entries(CATEGORIES).find(([, v]) => v.label === label);
  return entry ? entry[0] : label;
}

function parseRow(row) {
  const mapped = {};
  Object.entries(row).forEach(([key, val]) => {
    const field = HEADER_MAP[key.trim()] || key.toLowerCase();
    mapped[field] = val;
  });

  let datetime = mapped.datetime;
  if (mapped.date) {
    const time = mapped.time || '09:00';
    datetime = new Date(`${mapped.date}T${time}`).toISOString();
  }

  const tags = mapped.tags
    ? mapped.tags.split(';').map((t) => t.trim()).filter(Boolean)
    : [];

  return normalizeActivity({
    id: mapped.id || generateId('ACT'),
    title: mapped.title || 'Untitled',
    category: resolveCategory(mapped.category) || 'Post',
    platform: mapped.platform || 'Internal',
    datetime: datetime || new Date().toISOString(),
    status: mapped.status || 'Draft',
    owner: mapped.owner || 'Sanchit',
    priority: mapped.priority || 'Medium',
    campaign: mapped.campaign || 'General',
    tags,
    description: mapped.description || '',
    clickup: mapped.clickup || '',
    notes: mapped.notes || '',
  });
}

export function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map((h) => h.replace(/^"|"$/g, '').trim());
  const activities = [];

  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const values = lines[i].match(/(".*?"|[^,]+)/g) || [];
    const row = {};
    headers.forEach((h, idx) => {
      row[h] = (values[idx] || '').replace(/^"|"$/g, '').replace(/""/g, '"').trim();
    });
    activities.push(parseRow(row));
  }

  return activities;
}

export async function importCSV(file, provider) {
  const text = await file.text();
  const parsed = parseCSV(text);
  for (const act of parsed) {
    await provider.upsert(act);
  }
  return parsed.length;
}
