import { create } from 'zustand';
import { seedAchievements, seedInsight, seedTransactions } from './seed';
import { seedChallenges } from './challenges';
import { lumenMessages } from './lumen';
import { seedPayments, computeRank } from './rank';
import {
  seedCreditHealth,
  seedHabits,
  seedSpending,
  lumenPrompts,
  todayInsight,
} from './companion';
import type {
  Achievement,
  AchievementId,
  Challenge,
  CreditHabitScore,
  CreditHealth,
  Habit,
  HealthBand,
  Insight,
  LumenMessage,
  LumenPrompt,
  LumenTrigger,
  PaymentRecord,
  RankLevel,
  SimulatorEntry,
  SpendingSlice,
  Transaction,
} from './types';

type State = {
  onboarded: boolean;
  firstName: string;
  creditScore: number;
  creditLimit: number;
  currentBalance: number;
  streakDays: number;
  xp: number;
  achievements: Achievement[];
  transactions: Transaction[];
  insight: Insight;
  pendingCelebration: CelebrationPayload | null;

  // Phase 2
  challenges: Challenge[];
  lumenMessages: LumenMessage[];
  activeLumen: LumenMessage | null;
  simulatorHistory: SimulatorEntry[];

  // Prompt 2.5
  payments: PaymentRecord[];
  currentRank: RankLevel;
  habitScore: CreditHabitScore;

  // Credit Companion refresh
  creditHealth: CreditHealth;
  spending: SpendingSlice[];
  habits: Habit[];
  lumenPrompts: LumenPrompt[];
  todayInsight: { kicker: string; body: string };
  statementClosesInDays: number;
  paymentDueInDays: number;
};

export type CelebrationPayload =
  | { kind: 'activation'; title: string; subtitle: string }
  | { kind: 'achievement'; achievement: Achievement }
  | { kind: 'xp'; amount: number; reason: string }
  | { kind: 'challenge'; challenge: Challenge };

type Actions = {
  completeOnboarding: (firstName: string) => void;
  awardXp: (amount: number, reason: string) => void;
  unlockAchievement: (id: AchievementId) => void;
  consumeCelebration: () => void;
  tapPulseRing: () => void;
  utilization: () => number;
  healthBand: () => HealthBand;

  // Phase 2
  completeChallenge: (id: string) => void;
  triggerLumen: (trigger: LumenTrigger) => void;
  dismissLumen: () => void;
  recordSimulation: (entry: SimulatorEntry) => void;
  simulatedUtilization: (purchaseAmount: number) => number;
  simulatedScore: (purchaseAmount: number) => number;
  simulatedHealthBand: (purchaseAmount: number) => HealthBand;
};

export const useStore = create<State & Actions>((set, get) => ({
  onboarded: false,
  firstName: 'there',
  creditScore: 682,
  creditLimit: 2500,
  currentBalance: 418.22,
  streakDays: 1,
  xp: 0,
  achievements: seedAchievements,
  transactions: seedTransactions,
  insight: seedInsight,
  pendingCelebration: null,

  challenges: seedChallenges,
  lumenMessages,
  activeLumen: null,
  simulatorHistory: [],

  payments: seedPayments,
  currentRank: computeRank(seedPayments).level,
  habitScore: {
    score: 78,
    trend: 4,
    breakdown: { paymentTiming: 92, utilization: 85, consistency: 70, learning: 60 },
  },

  creditHealth: seedCreditHealth,
  spending: seedSpending,
  habits: seedHabits,
  lumenPrompts,
  todayInsight,
  statementClosesInDays: 4,
  paymentDueInDays: 18,

  completeOnboarding: (firstName) => {
    const trimmed = firstName.trim() || 'there';
    set({
      onboarded: true,
      firstName: trimmed,
      pendingCelebration: {
        kind: 'activation',
        title: 'Your card is alive.',
        subtitle: `Welcome to Pulse, ${trimmed}. Let\u2019s grow.`,
      },
    });
    get().unlockAchievement('first-breath');
  },

  awardXp: (amount, reason) => {
    set((s) => ({
      xp: s.xp + amount,
      pendingCelebration: s.pendingCelebration ?? { kind: 'xp', amount, reason },
    }));
  },

  unlockAchievement: (id) => {
    const target = get().achievements.find((a) => a.id === id);
    if (!target || target.unlockedAt) return;
    const unlocked: Achievement = { ...target, unlockedAt: Date.now() };
    set((s) => ({
      achievements: s.achievements.map((a) => (a.id === id ? unlocked : a)),
      xp: s.xp + target.xpReward,
      pendingCelebration: s.pendingCelebration ?? { kind: 'achievement', achievement: unlocked },
    }));
    // Trigger Lumen message after achievement
    setTimeout(() => get().triggerLumen('achievement-unlocked'), 2800);
  },

  consumeCelebration: () => set({ pendingCelebration: null }),

  tapPulseRing: () => {
    const { awardXp, streakDays } = get();
    awardXp(10, 'Checked in with your Pulse');
    if (streakDays >= 3) get().unlockAchievement('first-streak');
    // Update daily check-in challenge progress
    get().completeChallenge('daily-checkin');
  },

  utilization: () => {
    const { currentBalance, creditLimit } = get();
    if (creditLimit <= 0) return 0;
    return Math.min(1, Math.max(0, currentBalance / creditLimit));
  },

  healthBand: () => {
    const u = get().utilization();
    if (u < 0.1) return 'excellent';
    if (u < 0.3) return 'good';
    if (u < 0.5) return 'fair';
    return 'poor';
  },

  // Phase 2 actions

  completeChallenge: (id) => {
    const challenge = get().challenges.find((c) => c.id === id);
    if (!challenge || challenge.completedAt) return;
    const completed = { ...challenge, completedAt: Date.now(), progress: 1 };
    set((s) => ({
      challenges: s.challenges.map((c) => (c.id === id ? completed : c)),
      xp: s.xp + challenge.xpReward,
      pendingCelebration: s.pendingCelebration ?? { kind: 'challenge', challenge: completed },
    }));
    if (challenge.achievementUnlock) {
      get().unlockAchievement(challenge.achievementUnlock);
    }
    setTimeout(() => get().triggerLumen('challenge-completed'), 2800);
  },

  triggerLumen: (trigger) => {
    const { lumenMessages: msgs, activeLumen } = get();
    if (activeLumen) return; // don't interrupt existing message
    const msg = msgs.find((m) => m.trigger === trigger && !m.seenAt);
    if (!msg) return;
    set({ activeLumen: msg });
  },

  dismissLumen: () => {
    const { activeLumen, lumenMessages: msgs } = get();
    if (!activeLumen) return;
    set({
      activeLumen: null,
      lumenMessages: msgs.map((m) =>
        m.id === activeLumen.id ? { ...m, seenAt: Date.now() } : m,
      ),
    });
  },

  recordSimulation: (entry) => {
    set((s) => ({
      simulatorHistory: [entry, ...s.simulatorHistory].slice(0, 10),
    }));
    get().completeChallenge('anytime-simulator');
    setTimeout(() => get().triggerLumen('simulator-used'), 2400);
  },

  simulatedUtilization: (purchaseAmount) => {
    const { currentBalance, creditLimit } = get();
    if (creditLimit <= 0) return 0;
    return Math.min(1, Math.max(0, (currentBalance + purchaseAmount) / creditLimit));
  },

  simulatedScore: (purchaseAmount) => {
    const { creditScore } = get();
    const baseUtil = get().utilization();
    const newUtil = get().simulatedUtilization(purchaseAmount);
    const delta = newUtil - baseUtil;
    // Rough model: each 10% utilization increase ≈ -8 pts, max swing ±45
    const impact = Math.round(delta * 80);
    return Math.max(300, Math.min(850, creditScore - impact));
  },

  simulatedHealthBand: (purchaseAmount) => {
    const u = get().simulatedUtilization(purchaseAmount);
    if (u < 0.1) return 'excellent';
    if (u < 0.3) return 'good';
    if (u < 0.5) return 'fair';
    return 'poor';
  },
}));
