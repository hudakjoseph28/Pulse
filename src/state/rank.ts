import type { PaymentRecord, RankLevel } from './types';

export const seedPayments: PaymentRecord[] = [
  { id: 'p-1', amount: 85, paidAt: Date.now() - 20 * 86400000, daysEarly: 4, wasFullStatement: true },
  { id: 'p-2', amount: 92, paidAt: Date.now() - 48 * 86400000, daysEarly: 2, wasFullStatement: true },
  { id: 'p-3', amount: 67, paidAt: Date.now() - 76 * 86400000, daysEarly: 6, wasFullStatement: true },
];

export function computeRank(payments: PaymentRecord[]): { level: RankLevel; progress: number; daysAtRank: number } {
  const onTimeFull = payments.filter(p => p.daysEarly >= 0 && p.wasFullStatement).length;
  const earlyFull = payments.filter(p => p.daysEarly >= 5 && p.wasFullStatement).length;
  const recentEarly = payments.filter(p => p.daysEarly >= 0 && p.wasFullStatement).length;

  if (earlyFull >= 3) return { level: 'Diamond', progress: 0.65, daysAtRank: 28 };
  if (onTimeFull >= 3) return { level: 'Gold', progress: 0.8, daysAtRank: 42 };
  if (recentEarly >= 2) return { level: 'Silver', progress: 0.4, daysAtRank: 19 };
  return { level: 'Bronze', progress: 0.55, daysAtRank: 12 };
}

export function rankColor(level: RankLevel): string {
  const map: Record<RankLevel, string> = {
    'Starter': '#6B7280',
    'Bronze': '#CD7F32',
    'Silver': '#C0C0C0',
    'Gold': '#F4C225',
    'Platinum': '#E5E4E2',
    'Diamond': '#B9F2FF',
    'Pulse Elite': '#7C3AED',
  };
  return map[level];
}
