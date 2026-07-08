import {
  CATEGORIES, PLATFORMS, STATUSES, STATUS_LABEL,
  PRIORITIES, CAMPAIGNS, TEMPLATES, DEFAULT_TAGS, ATTACHMENT_TYPES,
} from '../utils/Constants.js';
import { getUserNames } from '../services/UserStore.js';
import { esc, fillSelect } from '../utils/Helpers.js';
import { toDateInput, pad2 } from '../utils/DateUtils.js';

export class Modal {
  constructor(callbacks) {
    this.cb = callbacks;
    this.overlay = document.getElementById('overlay');
    this.editingId = null;
    this.tags = [];
    this.attachments = [];
    this.customFieldDefs = [];
    this.customFields = {};
    this.initSelects();
    this.loadCustomFields();
    this.bindEvents();
  }

  async loadCustomFields() {
    try {
      const res = await fetch('./assets/js/data/custom-fields.json');
      const data = await res.json();
      this.customFieldDefs = data.fields || [];
      this.renderCustomFields();
    } catch {
      this.customFieldDefs = [];
    }
  }

  renderCustomFields() {
    const container = document.getElementById('customFieldsContainer');
    if (!container) return;
    container.innerHTML = this.customFieldDefs.map((f) => `
      <div class="field">
        <label>${esc(f.label)}</label>
        <input type="${f.type || 'text'}" data-custom-field="${esc(f.id)}"
          placeholder="${esc(f.placeholder || '')}"
          value="${esc(this.customFields[f.id] || '')}">
      </div>
    `).join('');
  }

  collectCustomFields() {
    const values = {};
    document.querySelectorAll('[data-custom-field]').forEach((el) => {
      values[el.dataset.customField] = el.value.trim();
    });
    return values;
  }

  initSelects() {
    fillSelect(document.getElementById('fCategory'), Object.keys(CATEGORIES), (k) => CATEGORIES[k].label);
    fillSelect(document.getElementById('fPlatform'), PLATFORMS);
    this.refreshOwnerSelect();
    fillSelect(document.getElementById('fPriority'), PRIORITIES);
    fillSelect(document.getElementById('fStatus'), STATUSES, (s) => STATUS_LABEL[s]);
    fillSelect(document.getElementById('fCampaign'), CAMPAIGNS);
    fillSelect(document.getElementById('fRecurrence'), ['none', 'daily', 'weekly', 'monthly', 'custom'], (v) => ({
      none: 'No recurrence', daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly', custom: 'Custom',
    }[v]));
    fillSelect(document.getElementById('fTemplate'), ['', ...Object.keys(TEMPLATES)], (k) =>
      k ? TEMPLATES[k].label : '— None —',
    );
  }

  refreshOwnerSelect() {
    const names = getUserNames();
    const el = document.getElementById('fOwner');
    const current = el.value;
    fillSelect(el, names);
    if (names.includes(current)) el.value = current;
    else if (names.length) el.value = names[0];
  }

  bindEvents() {
    document.getElementById('modalSave').onclick = () => this.save();
    document.getElementById('modalCancel').onclick = () => this.close();
    document.getElementById('modalClose').onclick = () => this.close();
    document.getElementById('modalDelete').onclick = () => {
      if (this.editingId) this.cb.onDelete(this.editingId);
    };
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });
    document.getElementById('fTemplate').addEventListener('change', (e) => this.applyTemplate(e.target.value));
    document.getElementById('tagInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        this.addTag(e.target.value.trim());
        e.target.value = '';
      }
    });
    document.getElementById('addAttachment').addEventListener('click', () => this.addAttachment());
  }

  applyTemplate(templateId) {
    if (!templateId || !TEMPLATES[templateId]) return;
    const t = TEMPLATES[templateId];
    document.getElementById('fCategory').value = t.category;
    document.getElementById('fPlatform').value = t.platform;
    if (!document.getElementById('fTitle').value) {
      document.getElementById('fTitle').value = t.label;
    }
  }

  addTag(tag) {
    if (!tag || this.tags.includes(tag)) return;
    this.tags.push(tag);
    this.renderTags();
  }

  removeTag(tag) {
    this.tags = this.tags.filter((t) => t !== tag);
    this.renderTags();
  }

  renderTags() {
    const wrap = document.getElementById('tagList');
    wrap.innerHTML = this.tags.map((t) =>
      `<span class="tag-chip">${esc(t)}<button type="button" data-rm-tag="${esc(t)}">×</button></span>`,
    ).join('');
    wrap.querySelectorAll('[data-rm-tag]').forEach((btn) => {
      btn.onclick = () => this.removeTag(btn.dataset.rmTag);
    });
  }

  addAttachment() {
    const type = document.getElementById('fAttachType').value;
    const name = document.getElementById('fAttachName').value.trim();
    const url = document.getElementById('fAttachUrl').value.trim();
    if (!url) return;
    this.attachments.push({ id: `att-${Date.now()}`, type, name: name || type, url });
    document.getElementById('fAttachName').value = '';
    document.getElementById('fAttachUrl').value = '';
    this.renderAttachments();
  }

  renderAttachments() {
    const list = document.getElementById('attachmentList');
    list.innerHTML = this.attachments.map((a) =>
      `<span class="tag-chip">${esc(a.name)}<button type="button" data-rm-att="${a.id}">×</button></span>`,
    ).join('');
    list.querySelectorAll('[data-rm-att]').forEach((btn) => {
      btn.onclick = () => {
        this.attachments = this.attachments.filter((x) => x.id !== btn.dataset.rmAtt);
        this.renderAttachments();
      };
    });
  }

  openAdd(date) {
    this.editingId = null;
    document.getElementById('modalTitle').textContent = 'Add Activity';
    document.getElementById('modalIc').textContent = '＋';
    document.getElementById('modalDelete').style.display = 'none';
    document.getElementById('modalSave').textContent = 'Save Activity';
    const d = date || new Date();
    document.getElementById('fTitle').value = '';
    document.getElementById('fCategory').value = 'Post';
    document.getElementById('fPlatform').value = 'LinkedIn';
    document.getElementById('fDate').value = toDateInput(d);
    document.getElementById('fTime').value = '10:00';
    document.getElementById('fOwner').value = 'Sanchit';
    document.getElementById('fPriority').value = 'Medium';
    document.getElementById('fStatus').value = 'Draft';
    document.getElementById('fCampaign').value = 'General';
    document.getElementById('fRecurrence').value = 'none';
    document.getElementById('fTemplate').value = '';
    document.getElementById('fClickUp').value = '';
    document.getElementById('fDesc').value = '';
    document.getElementById('fNotes').value = '';
    this.tags = [];
    this.attachments = [];
    this.customFields = {};
    this.renderTags();
    this.renderAttachments();
    this.renderCustomFields();
    this.clearErrors();
    this.open();
    document.getElementById('fTitle').focus();
  }

  openEdit(activity) {
    this.editingId = activity.id;
    document.getElementById('modalTitle').textContent = 'Edit Activity';
    document.getElementById('modalIc').textContent = '✎';
    document.getElementById('modalDelete').style.display = 'flex';
    document.getElementById('modalSave').textContent = 'Save Changes';
    const d = new Date(activity.datetime);
    document.getElementById('fTitle').value = activity.title;
    document.getElementById('fCategory').value = activity.category;
    document.getElementById('fPlatform').value = activity.platform;
    document.getElementById('fDate').value = toDateInput(d);
    document.getElementById('fTime').value = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
    document.getElementById('fOwner').value = activity.owner;
    document.getElementById('fPriority').value = activity.priority;
    document.getElementById('fStatus').value = activity.status;
    document.getElementById('fCampaign').value = activity.campaign || 'General';
    document.getElementById('fRecurrence').value = activity.recurrence?.type || 'none';
    document.getElementById('fTemplate').value = activity.templateId || '';
    document.getElementById('fClickUp').value = activity.clickup || '';
    document.getElementById('fDesc').value = activity.description || '';
    document.getElementById('fNotes').value = activity.notes || '';
    this.tags = [...(activity.tags || [])];
    this.attachments = [...(activity.attachments || [])];
    this.customFields = { ...(activity.customFields || {}) };
    this.renderTags();
    this.renderAttachments();
    this.renderCustomFields();
    this.clearErrors();
    this.open();
  }

  open() {
    this.refreshOwnerSelect();
    this.renderCustomFields();
    this.overlay.classList.add('open');
  }

  close() {
    this.overlay.classList.remove('open');
  }

  clearErrors() {
    document.querySelectorAll('.modal-body .field').forEach((f) => f.classList.remove('invalid'));
  }

  validate() {
    this.clearErrors();
    let ok = true;
    ['fTitle', 'fCategory', 'fPlatform', 'fDate', 'fTime'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el.value) {
        el.closest('.field').classList.add('invalid');
        ok = false;
      }
    });
    return ok;
  }

  getFormData() {
    const dateStr = document.getElementById('fDate').value;
    const timeStr = document.getElementById('fTime').value;
    const dt = new Date(`${dateStr}T${timeStr}`);
    return {
      title: document.getElementById('fTitle').value.trim(),
      category: document.getElementById('fCategory').value,
      platform: document.getElementById('fPlatform').value,
      datetime: dt.toISOString(),
      owner: document.getElementById('fOwner').value,
      priority: document.getElementById('fPriority').value,
      status: document.getElementById('fStatus').value,
      campaign: document.getElementById('fCampaign').value,
      recurrence: { type: document.getElementById('fRecurrence').value },
      templateId: document.getElementById('fTemplate').value || null,
      clickup: document.getElementById('fClickUp').value.trim(),
      description: document.getElementById('fDesc').value.trim(),
      notes: document.getElementById('fNotes').value.trim(),
      tags: [...this.tags],
      attachments: [...this.attachments],
      customFields: this.collectCustomFields(),
    };
  }

  save() {
    if (!this.validate()) {
      this.cb.onToast('Fill required fields', true);
      return;
    }
    this.cb.onSave(this.editingId, this.getFormData());
  }
}

export function initAttachmentTypeSelect() {
  fillSelect(document.getElementById('fAttachType'), ATTACHMENT_TYPES, (t) => ({
    image: 'Image', video: 'Video', pdf: 'PDF',
    'google-drive': 'Google Drive', canva: 'Canva', figma: 'Figma',
  }[t]));
}

export { DEFAULT_TAGS, TEMPLATES };
