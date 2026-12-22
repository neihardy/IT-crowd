import type { CharacterId } from './types';

export * from './characters';
export * from './tasks';

export const AWARENESS_GOAL = 75;

export const INITIAL_AWARENESS: Record<CharacterId, number> = {
  maya: 22,
  jonah: 20,
  rosemary: 28,
  klaus: 16,
  bruno: 12,
  nadia: 10,
};

export const INITIAL_KNOWLEDGE: Record<CharacterId, { tasks: string[]; teammates: CharacterId[] }> = {
  maya: { tasks: ['it-104', 'it-107'], teammates: [] },
  jonah: { tasks: ['it-112', 'it-118'], teammates: [] },
  rosemary: { tasks: ['it-104', 'it-112', 'it-121'], teammates: [] },
  klaus: { tasks: ['it-121'], teammates: [] },
  bruno: { tasks: ['it-121'], teammates: [] },
  nadia: { tasks: ['it-104'], teammates: [] },
};
