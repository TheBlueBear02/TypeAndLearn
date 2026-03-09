import type { SessionResult } from '../types';

const STORAGE_KEY = 'typelearn_history';

export function useLocalHistory() {
  const getAll = (): SessionResult[] => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const save = (result: SessionResult): void => {
    const history = getAll();
    history.push(result);
    const trimmed = history.slice(-200);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  };

  const clear = (): void => localStorage.removeItem(STORAGE_KEY);

  return { getAll, save, clear };
}
