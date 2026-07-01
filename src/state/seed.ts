import type { Achievement, Insight, Transaction } from './types';

export const seedAchievements: Achievement[] = [
  {
    id: 'first-breath',
    title: 'First Breath',
    description: 'You activated your Pulse card.',
    xpReward: 50,
    unlockedAt: null,
  },
  {
    id: 'steady-hands',
    title: 'Steady Hands',
    description: 'Three on-time payments in a row.',
    xpReward: 120,
    unlockedAt: null,
  },
  {
    id: 'thirty-percent-club',
    title: '30% Club',
    description: 'Utilization under 30% for a full month.',
    xpReward: 200,
    unlockedAt: null,
  },
  {
    id: 'the-investor',
    title: 'The Investor',
    description: 'Used the Purchase Simulator for the first time.',
    xpReward: 75,
    unlockedAt: null,
  },
  {
    id: 'first-streak',
    title: 'First Streak',
    description: 'Checked in three days in a row.',
    xpReward: 60,
    unlockedAt: null,
  },
];

const now = Date.now();
const day = 24 * 60 * 60 * 1000;

export const seedTransactions: Transaction[] = [
  {
    id: 't-1',
    merchant: 'Blue Bottle Coffee',
    category: 'coffee',
    amount: 6.40,
    occurredAt: now - 2 * 60 * 60 * 1000,
    lesson: 'A small daily purchase. Barely touches utilization — but it adds up if it becomes a habit.',
    swipeClass: 'Neutral',
    impactNote: 'Small everyday swipe. Still Strong — barely touches your utilization.',
    impact: {
      categoryLabel: 'Coffee & Campus',
      swipeClass: 'Neutral',
      pulseFrom: 'Strong',
      pulseTo: 'Strong',
      utilBeforePct: 10,
      utilAfterPct: 11,
      categoryPace: 'Coffee & Campus is right on pace this week.',
      rewardPoints: 12,
      rewardIfEarly: 6,
      suggestedAction: 'Nothing to do. This is exactly what a student card is for.',
      lumen:
        'A small daily purchase like this keeps your account active without pushing utilization, which protects your Gold Rank and 1.8x reward power.',
    },
  },
  {
    id: 't-2',
    merchant: 'Target',
    category: 'shopping',
    amount: 48.00,
    occurredAt: now - 1 * day,
    lesson: 'A medium purchase. At 17% utilization, your credit profile stays comfortably healthy.',
  },
  {
    id: 't-3',
    merchant: 'Spotify',
    category: 'subscription',
    amount: 10.99,
    occurredAt: now - 3 * day,
    lesson: 'Recurring subscriptions are predictable spending — easy for credit models to read favorably.',
  },
  {
    id: 't-4',
    merchant: 'Trader Joe\u2019s',
    category: 'groceries',
    amount: 42.18,
    occurredAt: now - 5 * day,
    lesson: 'Groceries are a healthy spending category. Planned, recurring spend builds your profile gracefully.',
  },
  {
    id: 't-5',
    merchant: 'Lyft',
    category: 'transport',
    amount: 14.5,
    occurredAt: now - 6 * day,
    lesson: 'Short-trip spending is fine when planned. Spikes here can signal a budget worth revisiting.',
  },
  {
    id: 't-6',
    merchant: 'Statement Payment',
    category: 'payment',
    amount: -85.0,
    occurredAt: now - 12 * day,
    lesson: 'Paying your statement in full is the single most powerful thing you can do for your credit.',
  },
];

export const seedInsight: Insight = {
  id: 'i-utilization',
  headline: 'Your utilization is sitting under 20%.',
  detail: 'That\u2019s the sweet spot. Most people your age struggle to stay this low. Future you is in a really good position.',
  tone: 'positive',
};
