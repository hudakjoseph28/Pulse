import type { PaymentRecord, RankLevel } from './types';

export const seedPayments: PaymentRecord[] = [
  { id: 'p-1', amount: 85, paidAt: Date.now() - 20 * 86400000, daysEarly: 4, wasFullStatement: true },
  { id: 'p-2', amount: 92, paidAt: Date.now() - 48 * 86400000, daysEarly: 2, wasFullStatement: true },
  { id: 'p-3', amount: 67, paidAt: Date.now() - 76 * 86400000, daysEarly: 6, wasFullStatement: true },
];

/** Ordered ladder of ranks (identity tiers, not game levels). */
export const RANK_ORDER: RankLevel[] = [
  'Starter',
  'Stable',
  'Reliable',
  'Gold',
  'Platinum',
  'Elite',
];

/** Reward power multiplier per rank. Gold = 1.8x per spec. */
export const rankMultiplier: Record<RankLevel, number> = {
  Starter: 1.0,
  Stable: 1.2,
  Reliable: 1.5,
  Gold: 1.8,
  Platinum: 2.0,
  Elite: 2.5,
};

export function nextRank(level: RankLevel): RankLevel | null {
  const i = RANK_ORDER.indexOf(level);
  if (i < 0 || i >= RANK_ORDER.length - 1) return null;
  return RANK_ORDER[i + 1];
}

export function computeRank(payments: PaymentRecord[]): { level: RankLevel; progress: number; daysAtRank: number } {
  const onTimeFull = payments.filter((p) => p.daysEarly >= 0 && p.wasFullStatement).length;
  const earlyFull = payments.filter((p) => p.daysEarly >= 4 && p.wasFullStatement).length;
  const noMiss = payments.filter((p) => p.daysEarly >= 0).length;

  if (noMiss >= 12) return { level: 'Elite', progress: 1, daysAtRank: 80 };
  if (onTimeFull >= 9) return { level: 'Platinum', progress: 0.82, daysAtRank: 54 };
  if (onTimeFull >= 6) return { level: 'Gold', progress: 0.72, daysAtRank: 39 };
  if (onTimeFull >= 3) return { level: 'Reliable', progress: 0.64, daysAtRank: 26 };
  if (earlyFull >= 1) return { level: 'Stable', progress: 0.42, daysAtRank: 18 };
  return { level: 'Starter', progress: 0.2, daysAtRank: 7 };
}

export function rankColor(level: RankLevel): string {
  const map: Record<RankLevel, string> = {
    Starter: '#7A838E',
    Stable: '#8FA6BD',
    Reliable: '#5EC8FF',
    Gold: '#FFC20E',
    Platinum: '#E5E4E2',
    Elite: '#B9F2FF',
  };
  return map[level];
}
