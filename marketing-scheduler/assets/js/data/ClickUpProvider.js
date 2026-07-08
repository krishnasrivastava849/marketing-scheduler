import { DataProvider } from './DataProvider.js';

/**
 * Placeholder for future ClickUp API integration.
 * Implements the same interface as LocalStorageProvider.
 */
export class ClickUpProvider extends DataProvider {
  constructor(apiKey, listId) {
    super();
    this.apiKey = apiKey;
    this.listId = listId;
  }

  async getActivities() {
    throw new Error('ClickUp integration not yet implemented. Use LocalStorageProvider.');
  }

  async upsert() {
    throw new Error('ClickUp integration not yet implemented.');
  }

  async remove() {
    throw new Error('ClickUp integration not yet implemented.');
  }

  async bulkUpdate() {
    throw new Error('ClickUp integration not yet implemented.');
  }

  async bulkRemove() {
    throw new Error('ClickUp integration not yet implemented.');
  }

  newId() {
    return `CU-${Date.now()}`;
  }
}
