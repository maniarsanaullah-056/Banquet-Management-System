import { STORAGE_KEYS, STORAGE_VERSION } from './keys';

const canUseStorage = () => {
  try {
    const test = '__banquet_test__';
    window.localStorage.setItem(test, '1');
    window.localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
};

const safeParse = (value, fallback) => {
  if (value === null || value === undefined) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const storageAvailable = canUseStorage();

export const storage = {
  get(key, fallback = null) {
    if (!storageAvailable) return fallback;
    return safeParse(window.localStorage.getItem(key), fallback);
  },

  set(key, value) {
    if (!storageAvailable) return false;
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  },

  remove(key) {
    if (!storageAvailable) return false;
    window.localStorage.removeItem(key);
    return true;
  },

  getCollection(key) {
    const data = this.get(key, []);
    return Array.isArray(data) ? data : [];
  },

  setCollection(key, items) {
    return this.set(key, Array.isArray(items) ? items : []);
  },

  updateCollection(key, updater) {
    const current = this.getCollection(key);
    const next = typeof updater === 'function' ? updater(current) : current;
    this.setCollection(key, next);
    return next;
  },

  getMeta() {
    return this.get(STORAGE_KEYS.META, { version: STORAGE_VERSION, initialized: false });
  },

  setMeta(meta) {
    return this.set(STORAGE_KEYS.META, { version: STORAGE_VERSION, ...meta });
  },

  exportAll() {
    const data = {};
    Object.values(STORAGE_KEYS).forEach((key) => {
      data[key] = this.get(key, null);
    });
    return {
      exportedAt: new Date().toISOString(),
      version: STORAGE_VERSION,
      data,
    };
  },

  importAll(payload) {
    if (!payload || typeof payload !== 'object' || !payload.data) {
      throw new Error('Invalid backup file format.');
    }
    const entries = Object.entries(payload.data);
    entries.forEach(([key, value]) => {
      if (Object.values(STORAGE_KEYS).includes(key)) {
        this.set(key, value);
      }
    });
    return true;
  },

  clearAppData() {
    Object.values(STORAGE_KEYS).forEach((key) => this.remove(key));
  },
};

export default storage;
