import { STATE_VERSION, newState } from './core';
import type { GameState } from './types';

const STORAGE_KEY = 'floor3-office-save';

export function loadState(): GameState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return newState();
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (parsed.version !== STATE_VERSION) return newState();
    if (!parsed.chats || !parsed.tasks || !parsed.team || parsed.tasks.length === 0) return newState();
    return parsed as GameState;
  } catch {
    return newState();
  }
}

export function saveState(state: GameState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be full or blocked. The game still works for this session.
  }
}
