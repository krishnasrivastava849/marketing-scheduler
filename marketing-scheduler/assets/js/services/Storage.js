import { LocalStorageProvider } from '../data/LocalStorageProvider.js';
import { ClickUpProvider } from '../data/ClickUpProvider.js';
import { CONFIG } from '../config.js';

let instance = null;

export function getProvider() {
  if (instance) return instance;

  switch (CONFIG.provider) {
    case 'clickup':
      instance = new ClickUpProvider();
      break;
    case 'localStorage':
    default:
      instance = new LocalStorageProvider();
  }

  return instance;
}

export function setProvider(provider) {
  instance = provider;
}
