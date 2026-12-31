import api, { USE_MOCK_FALLBACK } from './api';
import { initialMockData } from './mockData';

const DB_KEY = 'oxro_mock_db_v1';

const loadDB = () => {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...initialMockData, ...parsed };
    }
  } catch {
    // ignore corrupt local cache
  }
  localStorage.setItem(DB_KEY, JSON.stringify(initialMockData));
  return JSON.parse(JSON.stringify(initialMockData));
};

const saveDB = (db) => {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    // ignore quota errors
  }
};

export const dataService = {
  getCollection(key) {
    const db = loadDB();
    return db[key] ?? [];
  },

  setCollection(key, value) {
    const db = loadDB();
    db[key] = value;
    saveDB(db);
    return value;
  },

  getAll() {
    return loadDB();
  },

  resetDemoData() {
    saveDB(initialMockData);
    return loadDB();
  },

  async fetchCollection(key, endpoint) {
    try {
      const { data } = await api.get(endpoint);
      return Array.isArray(data) ? data : data?.data ?? this.getCollection(key);
    } catch {
      if (!USE_MOCK_FALLBACK) throw new Error(`Failed to fetch ${key}`);
      return this.getCollection(key);
    }
  },

  updateItem(key, id, updater) {
    const list = this.getCollection(key);
    const updated = list.map((item) => {
      if (item.id !== id) return item;
      return typeof updater === 'function' ? updater(item) : { ...item, ...updater };
    });
    this.setCollection(key, updated);
    return updated;
  },

  addItem(key, item) {
    const list = this.getCollection(key);
    const updated = [item, ...list];
    this.setCollection(key, updated);
    return updated;
  },

  deleteItem(key, id) {
    const list = this.getCollection(key);
    const updated = list.filter((item) => item.id !== id);
    this.setCollection(key, updated);
    return updated;
  },

  appendAuditLog(actor, action, module) {
    const logs = this.getCollection('auditLogs');
    const entry = {
      id: `LOG-${String(logs.length + 1).padStart(2, '0')}`,
      actor: actor || 'System',
      action,
      module,
      ip: '103.21.125.44',
      timestamp: new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    this.setCollection('auditLogs', [entry, ...logs.slice(0, 49)]);
  },
};
