/**
 * Base data provider interface.
 * All UI code must use a provider — never access storage directly.
 */
export class DataProvider {
  async getActivities() {
    throw new Error('getActivities() not implemented');
  }

  async upsert(activity) {
    throw new Error('upsert() not implemented');
  }

  async remove(id) {
    throw new Error('remove() not implemented');
  }

  async bulkUpdate(ids, updates) {
    throw new Error('bulkUpdate() not implemented');
  }

  async bulkRemove(ids) {
    throw new Error('bulkRemove() not implemented');
  }

  newId() {
    throw new Error('newId() not implemented');
  }
}
