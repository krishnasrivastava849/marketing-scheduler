import { esc } from '../utils/Helpers.js';
import { CONFIG } from '../config.js';

let toastEl = null;
let timer = null;

export function initToast() {
  toastEl = document.getElementById('toast');
}

export function toast(msg, warn = false) {
  if (!toastEl) return;
  toastEl.innerHTML = `<span class="ok">${warn ? '⚠' : '✓'}</span>${esc(msg)}`;
  toastEl.classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => toastEl.classList.remove('show'), CONFIG.toastDurationMs);
}
