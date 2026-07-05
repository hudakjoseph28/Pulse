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

/** Partner cashback % shown in rank progression UI. */
export const rankCashbackPct: Record<RankLevel, number> = {
  Starter: 1,
  Stable: 1.5,
  Reliable: 2,
  Gold: 3,
  Platinum: 4,
  Elite: 4.5,
};

export const rankEmoji: Record<RankLevel, string> = {
  Starter: '🌱',
  Stable: '🥉',
  Reliable: '🥈',
  Gold: '🥇',
  Platinum: '💎',
  Elite: '🏆',
};

export const rankBenefits: Record<RankLevel, string[]> = {
  Starter: ['Basic rewards', 'Pulse Points on every swipe'],
  Stable: ['1.5% partner cashback', 'Starter partner boosts'],
  Reliable: ['2% partner cashback', 'Exclusive partner boosts'],
  Gold: ['3% partner cashback', 'Priority partner offers', 'Rank protection'],
  Platinum: ['4% partner cashback', 'Premium partner rewards', 'Early access promotions'],
  Elite: ['4.5% partner cashback', 'Seasonal bonuses', 'VIP partner experiences'],
};

export const rankPartnerPerks: Record<RankLevel, string[]> = {
  Starter: ['Pulse Points baseline'],
  Stable: ['Sam\'s Club 2x (limited)', 'Walgreens 3x windows'],
  Reliable: ['Guitar Center 2x', 'Dick\'s Sporting Goods 2x'],
  Gold: ['Amazon essentials credit', 'Newegg tech credit', 'American Eagle credit'],
  Platinum: ['Sun Country transfer bonus', 'At Home apartment credit', 'Premium event access'],
  Elite: ['All partner boosts', 'Exclusive seasonal drops', 'VIP Pulse badge'],
};

export type RankRequirement = { label: string; done: boolean };

export function nextRankRequirements(
  level: RankLevel,
  progress: number,
  ctx: {
    avgUtilizationPct: number;
    onTimeStreakMonths: number;
    pulsePoints: number;
  },
): RankRequirement[] {
  const next = nextRank(level);
  if (!next) return [];

  const pointsGap = Math.max(0, Math.round((1 - progress) * 500));

  return [
    { label: 'Keep utilization below 15%', done: ctx.avgUtilizationPct < 15 },
    {
      label: `Make ${Math.max(1, 3 - Math.floor(progress * 3))} more on-time payments`,
      done: ctx.onTimeStreakMonths >= 15,
    },
    { label: `Earn ${pointsGap} more Pulse Points`, done: pointsGap === 0 },
  ];
}

export function rankIndex(level: RankLevel): number {
  return RANK_ORDER.indexOf(level);
}

export function nextRank(level: RankLevel): RankLevel | null {
  const i = RANK_ORDER.indexOf(level);
  if (i < 0 || i >= RANK_ORDER.length - 1) return null;
  return RANK_ORDER[i + 1];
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
