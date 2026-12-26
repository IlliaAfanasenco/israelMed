/** A list of clinic ids kept in this browser and shared by all components on the page. */
export interface BrowserList {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => string[];
  getServerSnapshot: () => string[];
  toggle: (id: string) => void;
  clear: () => void;
}

const emptyList: string[] = [];

export function createBrowserList(storageKey: string, maximumLength = Infinity): BrowserList {
  const listeners = new Set<() => void>();
  let cachedText: string | null = null;
  let cachedList = emptyList;

  function readText(): string | null {
    try {
      return window.localStorage.getItem(storageKey);
    } catch {
      return cachedText; // Storage is blocked: the list lives until the page is closed
    }
  }

  function getSnapshot(): string[] {
    const text = readText();
    if (text !== cachedText) {
      cachedText = text;
      cachedList = parseList(text);
    }
    return cachedList;
  }

  function write(list: string[]) {
    cachedList = list;
    cachedText = JSON.stringify(list);
    try {
      window.localStorage.setItem(storageKey, cachedText);
    } catch {
      // Nothing to do: the in-memory copy above is already updated
    }
    listeners.forEach((listener) => listener());
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      window.addEventListener('storage', listener);
      return () => {
        listeners.delete(listener);
        window.removeEventListener('storage', listener);
      };
    },
    getSnapshot,
    getServerSnapshot: () => emptyList,
    toggle(id) {
      const list = getSnapshot();
      if (list.includes(id)) write(list.filter((existingId) => existingId !== id));
      else if (list.length < maximumLength) write([...list, id]);
    },
    clear: () => write([]),
  };
}

function parseList(text: string | null): string[] {
  try {
    const value: unknown = JSON.parse(text ?? '[]');
    return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : emptyList;
  } catch {
    return emptyList;
  }
}
