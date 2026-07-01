import type {
  CreditHealth,
  Habit,
  LumenPrompt,
  ScoreMovement,
  SpendingSlice,
} from './types';

const now = Date.now();
const day = 24 * 60 * 60 * 1000;

export const seedMovements: ScoreMovement[] = [
  {
    id: 'm1',
    label: 'Paid Discover Card',
    delta: 3,
    occurredAt: now - 1 * day,
    kind: 'payment',
  },
  {
    id: 'm2',
    label: 'Utilization increased',
    delta: -1,
    occurredAt: now - 2 * day,
    kind: 'utilization',
  },
  {
    id: 'm3',
    label: 'No missed payments this month',
    delta: 0,
    occurredAt: now - 4 * day,
    kind: 'note',
  },
  {
    id: 'm4',
    label: 'Statement paid in full',
    delta: 6,
    occurredAt: now - 12 * day,
    kind: 'payment',
  },
];

export const seedCreditHealth: CreditHealth = {
  score: 712,
  predictedScore: 714,
  predictionReason: 'If you keep utilization under 10% through statement close, you trend +2 points.',
  utilizationPct: 11,
  paymentHistoryPct: 100,
  ageMonths: 14,
  hardInquiries: 1,
  movements: seedMovements,
};

// Monthly spending mix for a student spending ~$850/month (self-consistent
// with the Safe State). Percentages sum to 100.
export const seedSpending: SpendingSlice[] = [
  { category: 'food', label: 'Food & Dining', pct: 32, amount: 272 },
  { category: 'shopping', label: 'Shopping & Essentials', pct: 20, amount: 170 },
  { category: 'groceries', label: 'Groceries', pct: 18, amount: 153 },
  { category: 'transportation', label: 'Transportation', pct: 12, amount: 102 },
  { category: 'other', label: 'Other', pct: 10, amount: 85 },
  { category: 'subscriptions', label: 'Subscriptions', pct: 8, amount: 68 },
];

export const seedHabits: Habit[] = [
  {
    id: 'h1',
    label: 'Eating out',
    status: 'good',
    note: 'Steady week-over-week.',
  },
  {
    id: 'h2',
    label: 'Impulse purchases',
    status: 'watch',
    note: '3 unplanned buys this week.',
  },
  {
    id: 'h3',
    label: 'Subscriptions',
    status: 'excellent',
    note: 'No surprise charges.',
  },
  {
    id: 'h4',
    label: 'Cash flow',
    status: 'excellent',
    note: 'Income outpaces spend.',
  },
];

export const lumenPrompts: LumenPrompt[] = [
  {
    id: 'p1',
    label: 'Why did my score change?',
    answer:
      'Your score moved +3 because you paid your Discover Card. Utilization dipped 1 point because of a recent purchase. Net: still trending up.',
  },
  {
    id: 'p2',
    label: 'Can I afford this purchase?',
    answer:
      'A $50 purchase keeps you under 25% utilization. Safe — and it leaves room before your next statement closes.',
  },
  {
    id: 'p3',
    label: 'When should I pay this card?',
    answer:
      'Pay any time before Jul 9. Paying 3–5 days early lowers your reported utilization and helps your score the most.',
  },
  {
    id: 'p4',
    label: 'Explain this transaction.',
    answer:
      'Tap any transaction in Activity and I’ll break down the merchant, category, and how it shaped your credit.',
  },
  {
    id: 'p5',
    label: 'Will this hurt my credit?',
    answer:
      'Not at your current utilization. You have $407 in available credit — well above the threshold that affects your score.',
  },
];

export const todayInsight = {
  kicker: 'TODAY',
  body: 'You kept utilization under 20%. Great work.',
};
