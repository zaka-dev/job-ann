import { createInitialSeedState } from '../data/seed';
import type { DemoState, ThemeMode } from '../types';

const STORAGE_KEY = 'riva_recruiting_demo_state_v1';
const THEME_KEY = 'riva_recruiting_theme_v1';

/**
 * Thin frontend API abstraction backed by localStorage.
 * Swap these async functions with real HTTP calls to connect a backend without changing any UI screen.
 */
export const demoApi = {
  loadState(): DemoState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialSeedState();
      const parsed = JSON.parse(raw) as DemoState;
      if (!parsed || !Array.isArray(parsed.cases) || !Array.isArray(parsed.proposals)) {
        return createInitialSeedState();
      }
      if (!Array.isArray(parsed.externalCandidates)) {
        return {
          ...parsed,
          externalCandidates: createInitialSeedState().externalCandidates,
        };
      }
      return parsed;
    } catch {
      return createInitialSeedState();
    }
  },

  saveState(state: DemoState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  },

  resetState(): DemoState {
    const fresh = createInitialSeedState();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage errors
    }
    return fresh;
  },

  loadTheme(): ThemeMode {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // Ignore
    }
    return 'light';
  },

  saveTheme(theme: ThemeMode): void {
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore
    }
  },
};
