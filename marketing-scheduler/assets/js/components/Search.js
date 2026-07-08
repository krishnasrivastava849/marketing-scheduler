import { CONFIG } from '../config.js';

export function initSearch(onSearch) {
  let timer;
  const input = document.getElementById('search');
  input.addEventListener('input', (e) => {
    clearTimeout(timer);
    timer = setTimeout(() => onSearch(e.target.value.trim()), CONFIG.searchDebounceMs);
  });
}

export function clearSearch() {
  const input = document.getElementById('search');
  if (input) input.value = '';
}
