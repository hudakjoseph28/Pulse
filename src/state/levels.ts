import type { Level } from './types';

export const levels: Level[] = [
  { index: 0, name: 'Seedling', xpRequired: 0 },
  { index: 1, name: 'Sprout', xpRequired: 150 },
  { index: 2, name: 'Bloom', xpRequired: 400 },
  { index: 3, name: 'Flourish', xpRequired: 800 },
  { index: 4, name: 'Summit', xpRequired: 1500 },
  { index: 5, name: 'Legacy', xpRequired: 3000 },
];

export function levelForXp(xp: number): { current: Level; next: Level | null; progress: number } {
  let current = levels[0];
  for (const level of levels) {
    if (xp >= level.xpRequired) current = level;
    else break;
  }
  const next = levels[current.index + 1] ?? null;
  const span = next ? next.xpRequired - current.xpRequired : 1;
  const into = next ? xp - current.xpRequired : span;
  const progress = next ? Math.min(1, into / span) : 1;
  return { current, next, progress };
}
