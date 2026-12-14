// Device-local progress with a safe fallback when storage is blocked or holds bad data.
const KEY = 'emoji-tahmin-v1';

const DEFAULTS = () => ({ stars: 0, bestScore: {} });

function isValid(d) {
  return d && typeof d === 'object'
    && Number.isInteger(d.stars) && d.stars >= 0
    && d.bestScore && typeof d.bestScore === 'object'
    && Object.values(d.bestScore).every(v => typeof v === 'number');
}

export function createProgress(store = globalThis.localStorage) {
  let memory = null; // used when the store throws or is missing

  function readRaw() {
    try {
      const raw = store ? store.getItem(KEY) : null;
      return raw === null ? null : JSON.parse(raw);
    } catch {
      return undefined; // storage blocked or JSON invalid
    }
  }

  return {
    load() {
      const fromStore = readRaw();
      if (fromStore !== undefined && fromStore !== null) {
        return isValid(fromStore) ? fromStore : DEFAULTS();
      }
      if (fromStore === null && memory === null) return DEFAULTS();
      if (memory !== null) return memory;
      return DEFAULTS();
    },
    save(data) {
      memory = data;
      try {
        store.setItem(KEY, JSON.stringify(data));
      } catch {
        // keep in-memory copy only
      }
    },
  };
}
