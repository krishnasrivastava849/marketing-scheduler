import { DataProvider } from './DataProvider.js';
import { CONFIG } from '../config.js';
import { normalizeActivity, generateId, addTimelineEntry } from '../utils/Helpers.js';

export class LocalStorageProvider extends DataProvider {
  constructor(key = CONFIG.storageKey) {
    super();
    this.key = key;
  }

  _read() {
    try {
      const raw = localStorage.getItem(this.key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  _write(rows) {
    try {
      localStorage.setItem(this.key, JSON.stringify(rows));
    } catch {
      /* quota exceeded */
    }
  }

  async getActivities() {
    const rows = this._read();
    if (!rows) return [];
    return rows.map(normalizeActivity);
  }

  async upsert(activity) {
    const rows = (this._read() || []).map(normalizeActivity);
    const normalized = normalizeActivity(activity);
    const i = rows.findIndex((x) => x.id === normalized.id);
    if (i >= 0) {
      const prev = rows[i];
      if (prev.status !== normalized.status) {
        addTimelineEntry(normalized, 'status_change', {
          from: prev.status,
          to: normalized.status,
        });
      } else {
        normalized.updatedAt = new Date().toISOString();
      }
      rows[i] = normalized;
    } else {
      if (!normalized.id) normalized.id = this.newId();
      const hasCreated = normalized.timeline?.some((t) => t.type === 'created');
      if (!hasCreated) addTimelineEntry(normalized, 'created');
      rows.push(normalized);
    }
    this._write(rows);
    return normalized;
  }

  async remove(id) {
    const rows = (this._read() || []).filter((x) => x.id !== id);
    this._write(rows);
  }

  async bulkUpdate(ids, updates) {
    const rows = (this._read() || []).map(normalizeActivity);
    const idSet = new Set(ids);
    const updated = rows.map((a) => {
      if (!idSet.has(a.id)) return a;
      const merged = normalizeActivity({ ...a, ...updates });
      if (updates.status && updates.status !== a.status) {
        addTimelineEntry(merged, 'status_change', {
          from: a.status,
          to: updates.status,
        });
      }
      return merged;
    });
    this._write(updated);
    return updated.filter((a) => idSet.has(a.id));
  }

  async bulkRemove(ids) {
    const idSet = new Set(ids);
    const rows = (this._read() || []).filter((x) => !idSet.has(x.id));
    this._write(rows);
  }

  newId() {
    return generateId('ACT');
  }
}
