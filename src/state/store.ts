import { create } from 'zustand';
import { seedAchievements, seedInsight, seedTransactions } from './seed';
import { seedChallenges } from './challenges';
import { lumenMessages } from './lumen';
import { seedPayments, rankMultiplier } from './rank';
import { seedPartnerBoosts, redemptionTarget } from './partners';
import {
  seedCreditHealth,
  seedHabits,
  seedSpending,
  lumenPrompts,
  todayInsight,
} from './companion';
import { computePulse, pulseDetail, recommendedPayment, type PulseFlags } from '@/lib/pulse';
import { haptics } from '@/lib/haptics';
import { schedulePurchaseNotification } from '@/lib/notifications';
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
  PartnerBoost,
  PayPlanId,
  PayPlanPreview,
  PointsEntry,
  PulseNotification,
  PulseStatus,
  PulseToast,
  PurchaseImpact,
  PurchaseKind,
  PurchaseSource,
  LumenContext,
  LumenTrigger,
  PaymentRecord,
  RankLevel,
  RedemptionTarget,
  ScheduledPayment,
  SimulatorEntry,
  SwipeClass,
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

  // Phase 2 (retained for legacy screens)
  challenges: Challenge[];
  lumenMessages: LumenMessage[];
  activeLumen: LumenMessage | null;
  simulatorHistory: SimulatorEntry[];

  payments: PaymentRecord[];
  currentRank: RankLevel;
  habitScore: CreditHabitScore;
  creditHealth: CreditHealth;
  spending: SpendingSlice[];
  habits: Habit[];
  lumenPrompts: LumenPrompt[];
  todayInsight: { kicker: string; body: string };
  weeklySpendTrend: number[];

  // ─── Layer 1: Real credit card controls ───
  minimumDue: number;
  statementCloseLabel: string;
  dueDateLabel: string;
  paymentDueInDays: number;
  statementClosesInDays: number;
  recommendedPaymentAmount: number;
  recommendedPaymentReason: string;
  scheduledPayments: ScheduledPayment[];
  autopayProtection: boolean;

  // ─── Layer 2: Pulse interpretation ───
  pulseStatus: PulseStatus;
  pulseDetail: string;
  latestNotification: PulseNotification | null;
  notifications: PulseNotification[];
  /** Branded in-app slide-down notification (primary experience). */
  activeToast: PulseToast | null;
  /** When set, the Lumen contextual assistant sheet is open. */
  lumenContext: LumenContext | null;

  // ─── Layer 3: Behavior rewards & identity ───
  rankProgress: number;
  rewardMultiplier: number;
  onTimeStreakMonths: number;
  earlyPayStreakMonths: number;
  safeUtilizationStreakMonths: number;
  noInterestStreakMonths: number;
  avgUtilizationPct: number;
  interestCarried: number;
  interestAvoidedThisCycle: number;
  pulsePoints: number;
  pointsHistory: PointsEntry[];
  partnerBoosts: PartnerBoost[];
  redemptionTarget: RedemptionTarget;
  apartmentReadyProgress: number;
  settledCard: boolean;

  // Demo pace bookkeeping (drives Pulse flags)
  deliveryCount: number;
  nightOutCount: number;
  riskCount: number;
  weeklyFoodSpend: number;
  weeklyGoingOutSpend: number;
  missedPayment: boolean;
};

export type CelebrationPayload =
  | { kind: 'activation'; title: string; subtitle: string }
  | { kind: 'achievement'; achievement: Achievement }
  | { kind: 'xp'; amount: number; reason: string }
  | { kind: 'challenge'; challenge: Challenge };

// ─── Pulse flags derived from pace bookkeeping ──────────────────────────────
type PaceState = Pick<
  State,
  'deliveryCount' | 'nightOutCount' | 'riskCount' | 'missedPayment'
>;

function deriveFlags(s: PaceState): PulseFlags {
  return {
    missedPayment: s.missedPayment,
    repeatedRiskSpend: s.riskCount >= 2,
    categoryOverPace: s.deliveryCount >= 4 || s.riskCount >= 1,
    slightlyAbovePace: s.deliveryCount >= 3 || s.nightOutCount >= 1,
  };
}

/** Given the mutated core state, recompute every Pulse-derived field. */
function derive(
  core: Pick<State, 'currentBalance' | 'creditLimit' | 'dueDateLabel'> & PaceState,
): Pick<
  State,
  'pulseStatus' | 'pulseDetail' | 'recommendedPaymentAmount' | 'recommendedPaymentReason'
> {
  const flags = deriveFlags(core);
  const status = computePulse(core.currentBalance, core.creditLimit, flags);
  const rec = recommendedPayment(core.currentBalance, core.creditLimit, status, core.dueDateLabel);
  return {
    pulseStatus: status,
    pulseDetail: pulseDetail(status, core.currentBalance, core.creditLimit),
    recommendedPaymentAmount: rec.amount,
    recommendedPaymentReason: rec.reason,
  };
}

// ─── Realistic default (Safe State) per Product Strategy v4 §2 ──────────────
const DEMO_DEFAULTS = {
  creditLimit: 2500,
  currentBalance: 267.3,
  minimumDue: 25,
  statementCloseLabel: 'July 12',
  dueDateLabel: 'July 28',
  paymentDueInDays: 14,
  statementClosesInDays: 6,
  currentRank: 'Gold' as RankLevel,
  rankProgress: 0.72,
  onTimeStreakMonths: 14,
  earlyPayStreakMonths: 6,
  safeUtilizationStreakMonths: 8,
  noInterestStreakMonths: 5,
  avgUtilizationPct: 11,
  pulsePoints: 1240,
  apartmentReadyProgress: 0.14,
};

const seedPointsHistory: PointsEntry[] = [
  { id: 'ph-1', label: 'On-time payment', points: 90, occurredAt: Date.now() - 20 * 86400000 },
  { id: 'ph-2', label: 'No-interest month', points: 200, occurredAt: Date.now() - 30 * 86400000 },
  { id: 'ph-3', label: 'Utilization under 10%', points: 150, occurredAt: Date.now() - 32 * 86400000 },
];

// Initial derived Pulse fields for the safe state.
const initialDerived = derive({
  currentBalance: DEMO_DEFAULTS.currentBalance,
  creditLimit: DEMO_DEFAULTS.creditLimit,
  dueDateLabel: DEMO_DEFAULTS.dueDateLabel,
  deliveryCount: 0,
  nightOutCount: 0,
  riskCount: 0,
  missedPayment: false,
});

// ─── Purchase catalog: realistic student swipes ─────────────────────────────
type PurchaseDef = {
  merchant: string;
  amount: number;
  category: Transaction['category'];
  categoryLabel: string;
  swipeClass: SwipeClass;
};

const PURCHASES: Record<PurchaseKind, PurchaseDef> = {
  coffee: {
    merchant: 'Coffee',
    amount: 6.4,
    category: 'coffee',
    categoryLabel: 'Coffee & Campus',
    swipeClass: 'Neutral',
  },
  bookstore: {
    merchant: 'Campus Bookstore',
    amount: 86,
    category: 'shopping',
    categoryLabel: 'Education',
    swipeClass: 'Smart',
  },
  target: {
    merchant: 'Target Run',
    amount: 48,
    category: 'shopping',
    categoryLabel: 'Essentials',
    swipeClass: 'Neutral',
  },
  spotify: {
    merchant: 'Spotify',
    amount: 10.99,
    category: 'subscription',
    categoryLabel: 'Subscriptions',
    swipeClass: 'Neutral',
  },
  nightout: {
    merchant: 'Night Out',
    amount: 76.4,
    category: 'dining',
    categoryLabel: 'Going Out',
    swipeClass: 'Stretch',
  },
  delivery: {
    merchant: 'Food Delivery',
    amount: 28.9,
    category: 'dining',
    categoryLabel: 'Food Delivery',
    swipeClass: 'Stretch',
  },
  risk: {
    merchant: 'Unplanned Purchase',
    amount: 120,
    category: 'shopping',
    categoryLabel: 'Unplanned',
    swipeClass: 'Risk',
  },
};

type Actions = {
  completeOnboarding: (firstName: string) => void;
  awardXp: (amount: number, reason: string) => void;
  unlockAchievement: (id: AchievementId) => void;
  consumeCelebration: () => void;
  tapPulseRing: () => void;
  utilization: () => number;
  utilizationPct: () => number;
  available: () => number;
  healthBand: () => HealthBand;

  completeChallenge: (id: string) => void;
  triggerLumen: (trigger: LumenTrigger) => void;
  dismissLumen: () => void;
  recordSimulation: (entry: SimulatorEntry) => void;
  simulatedUtilization: (purchaseAmount: number) => number;
  simulatedScore: (purchaseAmount: number) => number;
  simulatedHealthBand: (purchaseAmount: number) => HealthBand;

  // New product actions
  addDemoPurchase: (kind: PurchaseKind, source?: PurchaseSource) => void;
  payNow: (amount: number) => void;
  payPlanPreviews: () => PayPlanPreview[];
  applyPayPlan: (planId: PayPlanId, customToday?: number) => void;
  toggleAutopay: () => void;
  dismissToast: () => void;
  openLumen: (ctx: LumenContext) => void;
  closeLumen: () => void;
  resetDemo: () => void;
};

export const useStore = create<State & Actions>((set, get) => ({
  /* Onboarding/auth disabled for demo — the only thing it collected was a name.
     Mock profile: Joseph Hudak. */
  onboarded: true,
  firstName: 'Joseph Hudak',
  creditScore: 712,
  creditLimit: DEMO_DEFAULTS.creditLimit,
  currentBalance: DEMO_DEFAULTS.currentBalance,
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
  currentRank: DEMO_DEFAULTS.currentRank,
  habitScore: {
    score: 86,
    trend: 4,
    breakdown: { paymentTiming: 96, utilization: 90, consistency: 84, learning: 70 },
  },
  creditHealth: seedCreditHealth,
  spending: seedSpending,
  habits: seedHabits,
  lumenPrompts,
  todayInsight,
  weeklySpendTrend: [46, 92, 68, 124, 88, 103],

  minimumDue: DEMO_DEFAULTS.minimumDue,
  statementCloseLabel: DEMO_DEFAULTS.statementCloseLabel,
  dueDateLabel: DEMO_DEFAULTS.dueDateLabel,
  paymentDueInDays: DEMO_DEFAULTS.paymentDueInDays,
  statementClosesInDays: DEMO_DEFAULTS.statementClosesInDays,
  recommendedPaymentAmount: initialDerived.recommendedPaymentAmount,
  recommendedPaymentReason: initialDerived.recommendedPaymentReason,
  scheduledPayments: [],
  autopayProtection: true,

  pulseStatus: initialDerived.pulseStatus,
  pulseDetail: initialDerived.pulseDetail,
  latestNotification: {
    id: 'n-seed',
    title: 'Blue Bottle Coffee · $6.40',
    body: 'Small everyday swipe. Still Strong — barely touches your utilization.',
    createdAt: Date.now() - 30 * 60 * 1000,
    kind: 'purchase',
    swipeClass: 'Neutral',
  },
  notifications: [],
  activeToast: null,
  lumenContext: null,

  rankProgress: DEMO_DEFAULTS.rankProgress,
  rewardMultiplier: rankMultiplier[DEMO_DEFAULTS.currentRank],
  onTimeStreakMonths: DEMO_DEFAULTS.onTimeStreakMonths,
  earlyPayStreakMonths: DEMO_DEFAULTS.earlyPayStreakMonths,
  safeUtilizationStreakMonths: DEMO_DEFAULTS.safeUtilizationStreakMonths,
  noInterestStreakMonths: DEMO_DEFAULTS.noInterestStreakMonths,
  avgUtilizationPct: DEMO_DEFAULTS.avgUtilizationPct,
  interestCarried: 0,
  interestAvoidedThisCycle: 18.42,
  pulsePoints: DEMO_DEFAULTS.pulsePoints,
  pointsHistory: seedPointsHistory,
  partnerBoosts: seedPartnerBoosts,
  redemptionTarget,
  apartmentReadyProgress: DEMO_DEFAULTS.apartmentReadyProgress,
  settledCard: true,

  deliveryCount: 0,
  nightOutCount: 0,
  riskCount: 0,
  weeklyFoodSpend: 0,
  weeklyGoingOutSpend: 0,
  missedPayment: false,

  completeOnboarding: (firstName) => {
    /* Onboarding flow commented out — app boots straight into the demo with mock
       profile (Joseph Hudak). Kept so onboarding screens still type-check if
       re-enabled later. */
    const trimmed = firstName.trim() || 'Joseph Hudak';
    set({
      onboarded: true,
      firstName: trimmed,
      pendingCelebration: {
        kind: 'activation',
        title: 'Your card is alive.',
        subtitle: `Welcome to Pulse, ${trimmed.split(' ')[0]}.`,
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
    }));
  },

  consumeCelebration: () => set({ pendingCelebration: null }),

  tapPulseRing: () => {},

  utilization: () => {
    const { currentBalance, creditLimit } = get();
    if (creditLimit <= 0) return 0;
    return Math.max(0, currentBalance / creditLimit);
  },

  utilizationPct: () => Math.round(get().utilization() * 100),

  available: () => get().creditLimit - get().currentBalance,

  healthBand: () => {
    const u = get().utilization();
    if (u < 0.1) return 'excellent';
    if (u < 0.3) return 'good';
    if (u < 0.5) return 'fair';
    return 'poor';
  },

  completeChallenge: (id) => {
    const challenge = get().challenges.find((c) => c.id === id);
    if (!challenge || challenge.completedAt) return;
    const completed = { ...challenge, completedAt: Date.now(), progress: 1 };
    set((s) => ({
      challenges: s.challenges.map((c) => (c.id === id ? completed : c)),
    }));
  },

  triggerLumen: (trigger) => {
    const { lumenMessages: msgs, activeLumen } = get();
    if (activeLumen) return;
    const msg = msgs.find((m) => m.trigger === trigger && !m.seenAt);
    if (!msg) return;
    set({ activeLumen: msg });
  },

  dismissLumen: () => {
    const { activeLumen, lumenMessages: msgs } = get();
    if (!activeLumen) return;
    set({
      activeLumen: null,
      lumenMessages: msgs.map((m) => (m.id === activeLumen.id ? { ...m, seenAt: Date.now() } : m)),
    });
  },

  recordSimulation: (entry) => {
    set((s) => ({ simulatorHistory: [entry, ...s.simulatorHistory].slice(0, 10) }));
  },

  simulatedUtilization: (purchaseAmount) => {
    const { currentBalance, creditLimit } = get();
    if (creditLimit <= 0) return 0;
    return Math.max(0, (currentBalance + purchaseAmount) / creditLimit);
  },

  simulatedScore: (purchaseAmount) => {
    const { creditScore } = get();
    const baseUtil = get().utilization();
    const newUtil = get().simulatedUtilization(purchaseAmount);
    const delta = newUtil - baseUtil;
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

  addDemoPurchase: (kind, source = 'activity') => {
    const state = get();
    const def = PURCHASES[kind];
    const { amount, merchant, swipeClass } = def;

    const balBefore = state.currentBalance;
    const balAfter = Number((balBefore + amount).toFixed(2));
    const utilBeforePct = Math.round((balBefore / state.creditLimit) * 100);
    const utilAfterPct = Math.round((balAfter / state.creditLimit) * 100);
    const pulseFrom = state.pulseStatus;

    // Update pace counters
    const deliveryCount = kind === 'delivery' ? state.deliveryCount + 1 : state.deliveryCount;
    const nightOutCount = kind === 'nightout' ? state.nightOutCount + 1 : state.nightOutCount;
    const riskCount = kind === 'risk' ? state.riskCount + 1 : state.riskCount;
    const weeklyFoodSpend =
      kind === 'delivery' ? Number((state.weeklyFoodSpend + amount).toFixed(2)) : state.weeklyFoodSpend;
    const weeklyGoingOutSpend =
      kind === 'nightout'
        ? Number((state.weeklyGoingOutSpend + amount).toFixed(2))
        : state.weeklyGoingOutSpend;

    const nextCore = {
      currentBalance: balAfter,
      creditLimit: state.creditLimit,
      dueDateLabel: state.dueDateLabel,
      deliveryCount,
      nightOutCount,
      riskCount,
      missedPayment: state.missedPayment,
    };
    const derived = derive(nextCore);
    const pulseTo = derived.pulseStatus;

    // Earn 1pt/$1 base, multiplied by Gold reward power. ~100 pts = $1 value.
    const basePoints = Math.round(amount);
    const earnedPoints = Math.round(amount * state.rewardMultiplier);

    // Per-kind narrative. `body` powers the in-app impact note; `notifBody`
    // is the short, calm copy for the real iOS notification.
    let categoryPace = 'Within your usual pace this week.';
    let suggestedAction = 'No action needed. Pay any time before your statement closes.';
    let lumen =
      'This purchase sits comfortably within your habits. Utilization stays low and your Gold Rank is protected.';
    let body = 'Purchase recorded. Still in the safe zone.';
    let notifBody = 'Neutral Swipe. Purchase recorded. Pulse stays steady.';

    if (kind === 'coffee') {
      body = 'Small everyday swipe. Still Strong — barely touches your utilization.';
      categoryPace = 'Coffee & Campus is right on pace this week.';
      suggestedAction = 'Nothing to do. This is exactly what a student card is for.';
      lumen =
        'A small daily purchase like this keeps your account active without pushing utilization, which protects your Gold Rank and 1.8x reward power.';
      notifBody = 'Neutral Swipe. Small everyday purchase. Pulse stays Strong.';
    } else if (kind === 'bookstore') {
      body = 'Smart Swipe. Planned essential purchase — a strong signal to lenders.';
      categoryPace = 'Education spending is rare and planned — exactly the kind of spend that builds your profile.';
      suggestedAction = 'No action needed. Pay before statement close to keep your No-Interest Streak.';
      lumen =
        'Planned, essential purchases like textbooks read as intentional spending. They strengthen your profile and still earn your full Gold multiplier.';
      notifBody = 'Smart Swipe. Future Builder purchase earned 2x points this cycle.';
    } else if (kind === 'target') {
      body = 'Neutral Swipe. Everyday essentials — still within your weekly pace.';
      categoryPace = 'Essentials are steady and on pace — a healthy category.';
      suggestedAction = 'No action needed. This stays within your usual weekly spend.';
      lumen =
        'Everyday essentials are a healthy, predictable category. Consistent spend like this is easy for credit models to read favorably.';
      notifBody = 'Neutral Swipe. Essentials are still within weekly pace.';
    } else if (kind === 'spotify') {
      body = 'Subscription recognized. Predictable and easy to budget for.';
      categoryPace = 'Subscriptions are flat — no surprises this cycle.';
      suggestedAction = 'No action needed. Recurring charges like this are easy to plan around.';
      lumen =
        'Predictable subscriptions are simple for credit models to read. This one is small and does not change your standing.';
      notifBody = 'Subscription recognized. No Pulse change.';
    } else if (kind === 'nightout') {
      body = 'Stretch Swipe. Going Out is edging above pace this week.';
      categoryPace = `Going Out is now $${Math.round(weeklyGoingOutSpend)} this week — above your weekly pace.`;
      suggestedAction =
        'Split this into two payments to protect Gold Rank and move back toward Strong Pulse.';
      lumen =
        'This purchase is not a disaster, but repeated weekend spending pushes your balance faster than your payments. A small payment before Friday keeps the habit from turning into interest.';
      notifBody = 'Stretch Swipe. Going Out is $41 above pace. Pay $24 before Friday to stay on track.';
    } else if (kind === 'delivery') {
      if (deliveryCount >= 3) {
        body = 'Stretch Swipe. Food delivery is above your weekly pace.';
        categoryPace = `Food delivery is $${Math.round(weeklyFoodSpend)} across ${deliveryCount} orders this week — above pace.`;
        suggestedAction =
          'Split this into two payments to bring the category back under control and protect Gold Rank.';
        lumen =
          'One order does not hurt you. The issue is that food delivery has now exceeded your weekly pace. Splitting it into two payments brings the category back under control and protects your reward multiplier.';
        notifBody = 'Stretch Swipe. Delivery spending is above pace this week. A small payment can keep Gold Rank protected.';
      } else {
        body = `Neutral Swipe. Food delivery is building (${deliveryCount} this week).`;
        categoryPace = `Food delivery: ${deliveryCount} order${deliveryCount === 1 ? '' : 's'} this week. ${
          3 - deliveryCount
        } more crosses your pace.`;
        suggestedAction = 'Fine for now. Keep an eye on delivery frequency this week.';
        lumen =
          'Delivery is convenient but it adds up quickly. You are still in Strong Pulse — just notice the pace before it crosses your weekly food budget.';
        notifBody = 'Neutral Swipe. Food delivery is building this week. Still Strong for now.';
      }
    } else if (kind === 'risk') {
      const escalated = riskCount >= 2;
      body = 'Risk Swipe. A larger unplanned purchase to keep an eye on.';
      categoryPace = escalated
        ? 'Unplanned spending has repeated this week — worth a pause.'
        : 'A larger unplanned purchase — flagged so you can stay ahead of it.';
      suggestedAction =
        'Pay this down soon, or split it into payments, to keep your Pulse steady and protect your streaks.';
      lumen = escalated
        ? 'Repeated unplanned spending is the pattern that tightens available credit fastest. Paying it down soon, and pausing for a bit, keeps you on track — no judgment, just a heads-up.'
        : 'A larger unplanned purchase like this is worth watching. It will not hurt your credit on its own; paying it down before statement close keeps your No-Interest Streak alive.';
      notifBody = 'Risk Swipe. This pushes your balance outside the safe range. Paying $40 today would help bring Pulse back toward Steady.';
    }

    // Only escalate to At Risk language when the Pulse logic actually says so
    // (util > 90%, negative available, over limit, missed payment, repeated
    // serious risk). Even then, keep the tone calm — never shame-based.
    if (pulseTo === 'At Risk') {
      const rec = derived.recommendedPaymentAmount;
      const recStr = rec > 0 ? ` Paying $${rec} today would move you back toward Caution.` : '';
      notifBody = `You're outside your safe credit range.${recStr}`;
      suggestedAction = rec > 0
        ? `You're outside your safe credit range. Paying $${rec} today moves you back toward Caution.`
        : "You're outside your safe credit range. A payment now moves you back toward Caution.";
    }

    const impact: PurchaseImpact = {
      categoryLabel: def.categoryLabel,
      swipeClass,
      pulseFrom,
      pulseTo,
      utilBeforePct,
      utilAfterPct,
      categoryPace,
      rewardPoints: earnedPoints,
      rewardIfEarly: basePoints,
      suggestedAction,
      lumen,
    };

    const now = Date.now();
    const txId = `tx-${now}`;

    const note: PulseNotification = {
      id: `n-${now}`,
      title: `${merchant} · $${amount.toFixed(2)}`,
      body,
      createdAt: now,
      kind: 'purchase',
      swipeClass,
    };

    const tx: Transaction = {
      id: txId,
      merchant,
      category: def.category,
      amount,
      occurredAt: now,
      lesson: body,
      swipeClass,
      impactNote: body,
      impact,
    };

    // Branded, tappable in-app notification (PRIMARY experience).
    const toast: PulseToast = {
      id: `toast-${now}`,
      title: `${merchant} · $${amount.toFixed(2)}`,
      body: notifBody,
      swipeClass,
      kind: 'purchase',
      transactionId: txId,
    };

    // Haptics keyed to swipe class (light / medium / warning).
    if (swipeClass === 'Risk' || pulseTo === 'At Risk') haptics.warning();
    else if (swipeClass === 'Stretch') haptics.medium();
    else haptics.light();

    // Notification split by source:
    //  • Activity  → custom in-app Pulse notification (the branded experience)
    //  • Wallet Demo → real iOS local notification (proof-of-concept only)
    // Both carry the transactionId so a tap opens the exact Purchase Impact.
    if (source === 'wallet') {
      schedulePurchaseNotification({
        title: `Pulse · ${merchant} $${amount.toFixed(2)}`,
        body: notifBody,
        data: {
          openScreen: 'PurchaseImpact',
          transactionId: txId,
          merchant,
          amount,
          swipeType: swipeClass,
        },
      });
    }

    set({
      currentBalance: balAfter,
      transactions: [tx, ...state.transactions],
      deliveryCount,
      nightOutCount,
      riskCount,
      weeklyFoodSpend,
      weeklyGoingOutSpend,
      pulsePoints: state.pulsePoints + earnedPoints,
      pointsHistory: [
        { id: `ph-${now}`, label: `${merchant} · ${swipeClass}`, points: earnedPoints, occurredAt: now },
        ...state.pointsHistory,
      ].slice(0, 12),
      latestNotification: note,
      notifications: [note, ...state.notifications].slice(0, 10),
      activeToast: source === 'activity' ? toast : null,
      ...derived,
      todayInsight: {
        kicker: 'LUMEN',
        body:
          pulseTo === 'Strong'
            ? 'You are pacing well. Keep this rhythm and your Gold Rank stays protected.'
            : 'Spending edged above pace this week. A small payment before Friday brings you back to Strong.',
      },
    });
  },

  payNow: (amount) => {
    const state = get();
    const paid = Math.max(0, Math.min(amount, state.currentBalance));
    const balAfter = Number((state.currentBalance - paid).toFixed(2));
    const now = Date.now();

    // A payment demonstrates control — relax the pace flags.
    const nextCore = {
      currentBalance: balAfter,
      creditLimit: state.creditLimit,
      dueDateLabel: state.dueDateLabel,
      deliveryCount: 0,
      nightOutCount: 0,
      riskCount: 0,
      missedPayment: false,
    };
    const derived = derive(nextCore);
    const utilPct = Math.round((balAfter / state.creditLimit) * 100);
    const points = Math.round(50 * state.rewardMultiplier);

    const note: PulseNotification = {
      id: `n-pay-${now}`,
      title: `Payment · $${paid.toFixed(2)}`,
      body: `Streak protected. ${state.currentRank} Rank reward power intact. Utilization now ${utilPct}%.`,
      createdAt: now,
      kind: 'payment',
    };

    const tx: Transaction = {
      id: `tx-pay-${now}`,
      merchant: 'Payment',
      category: 'payment',
      amount: -paid,
      occurredAt: now,
      lesson: note.body,
    };

    haptics.success();

    set({
      currentBalance: balAfter,
      deliveryCount: 0,
      nightOutCount: 0,
      riskCount: 0,
      weeklyFoodSpend: 0,
      weeklyGoingOutSpend: 0,
      pulsePoints: state.pulsePoints + points,
      pointsHistory: [
        { id: `ph-pay-${now}`, label: 'On-time payment', points, occurredAt: now },
        ...state.pointsHistory,
      ].slice(0, 12),
      rankProgress: Math.min(1, state.rankProgress + 0.06),
      apartmentReadyProgress: Math.min(1, state.apartmentReadyProgress + 0.04),
      earlyPayStreakMonths: state.earlyPayStreakMonths + 1,
      latestNotification: note,
      notifications: [note, ...state.notifications].slice(0, 10),
      transactions: [tx, ...state.transactions],
      ...derived,
    });
  },

  payPlanPreviews: () => {
    const { currentBalance, creditLimit, minimumDue, currentRank, rewardMultiplier } = get();
    const limit = creditLimit;
    const utilAfter = (bal: number) => Math.round((Math.max(0, bal) / limit) * 100);
    const half = Number((currentBalance / 2).toFixed(2));
    const third = Number((currentBalance / 3).toFixed(2));

    const previews: PayPlanPreview[] = [
      {
        id: 'full',
        title: 'Pay full balance now',
        subtitle: `Clear $${currentBalance.toFixed(2)} today`,
        todayAmount: currentBalance,
        schedule: [],
        resultingUtilizationPct: utilAfter(0),
        protectsRank: true,
        protectsNoInterest: true,
        pointsEarned: Math.round(80 * rewardMultiplier),
        benefits: [
          'Utilization drops to 0%',
          `Protects ${currentRank} Rank`,
          'Preserves your No-Interest Streak',
          `Keeps ${rewardMultiplier.toFixed(1)}x reward power active`,
        ],
      },
      {
        id: 'minimum',
        title: 'Pay minimum now',
        subtitle: `$${minimumDue.toFixed(2)} today`,
        todayAmount: minimumDue,
        schedule: [],
        resultingUtilizationPct: utilAfter(currentBalance - minimumDue),
        protectsRank: utilAfter(currentBalance - minimumDue) < 30,
        protectsNoInterest: false,
        pointsEarned: Math.round(20 * rewardMultiplier),
        benefits: [
          'Keeps your account current',
          'Does not fully protect reward power',
          'Interest may apply to the remaining balance',
        ],
      },
      {
        id: 'half-half',
        title: 'Half now, half before statement close',
        subtitle: `$${half.toFixed(2)} today + $${half.toFixed(2)} before July 12`,
        todayAmount: half,
        schedule: [{ amount: half, whenLabel: 'Before July 12' }],
        resultingUtilizationPct: utilAfter(currentBalance - half),
        protectsRank: true,
        protectsNoInterest: true,
        pointsEarned: Math.round(60 * rewardMultiplier),
        benefits: [
          `Utilization drops to ~${utilAfter(currentBalance - half)}%`,
          `Protects ${currentRank} Rank`,
          'Avoids interest by clearing before statement close',
        ],
      },
      {
        id: 'split-3',
        title: 'Split into 3 scheduled payments',
        subtitle: `$${third.toFixed(2)} today + next Friday + the Friday after`,
        todayAmount: third,
        schedule: [
          { amount: third, whenLabel: 'Next Friday' },
          { amount: third, whenLabel: 'The Friday after' },
        ],
        resultingUtilizationPct: utilAfter(currentBalance - third),
        protectsRank: true,
        protectsNoInterest: true,
        pointsEarned: Math.round(60 * rewardMultiplier),
        benefits: [
          `Utilization drops to ~${utilAfter(currentBalance - third)}% after today's payment`,
          `Protects ${currentRank} Rank`,
          'Preserves your No-Interest Streak',
          'Pays down painlessly without draining checking',
        ],
      },
    ];
    return previews;
  },

  applyPayPlan: (planId, customToday) => {
    const state = get();
    const preview = get().payPlanPreviews().find((p) => p.id === planId);
    if (!preview && planId !== 'custom') return;

    const todayAmount =
      planId === 'custom'
        ? Math.max(0, Math.min(customToday ?? state.minimumDue, state.currentBalance))
        : preview!.todayAmount;
    const schedule = planId === 'custom' ? [] : preview!.schedule;

    const balAfter = Number(Math.max(0, state.currentBalance - todayAmount).toFixed(2));
    const now = Date.now();

    const nextCore = {
      currentBalance: balAfter,
      creditLimit: state.creditLimit,
      dueDateLabel: state.dueDateLabel,
      deliveryCount: 0,
      nightOutCount: 0,
      riskCount: 0,
      missedPayment: false,
    };
    const derived = derive(nextCore);
    const utilPct = Math.round((balAfter / state.creditLimit) * 100);
    const points = planId === 'custom' ? Math.round(30 * state.rewardMultiplier) : preview!.pointsEarned;

    const newScheduled: ScheduledPayment[] = schedule.map((s, i) => ({
      id: `sched-${now}-${i}`,
      amount: s.amount,
      whenLabel: s.whenLabel,
      paid: false,
    }));

    const planTitle = planId === 'custom' ? 'Custom plan' : preview!.title;

    const note: PulseNotification = {
      id: `n-plan-${now}`,
      title: `Pay in Parts · ${planTitle}`,
      body: `$${todayAmount.toFixed(2)} today. Utilization now ${utilPct}%. ${state.currentRank} Rank and No-Interest Streak protected.`,
      createdAt: now,
      kind: 'payment',
    };

    const tx: Transaction = {
      id: `tx-plan-${now}`,
      merchant: 'Pay in Parts',
      category: 'payment',
      amount: -todayAmount,
      occurredAt: now,
      lesson: note.body,
    };

    haptics.success();

    set({
      currentBalance: balAfter,
      scheduledPayments: [...newScheduled, ...state.scheduledPayments],
      deliveryCount: 0,
      nightOutCount: 0,
      riskCount: 0,
      weeklyFoodSpend: 0,
      weeklyGoingOutSpend: 0,
      pulsePoints: state.pulsePoints + points,
      pointsHistory: [
        { id: `ph-plan-${now}`, label: 'Pay in Parts plan', points, occurredAt: now },
        ...state.pointsHistory,
      ].slice(0, 12),
      rankProgress: Math.min(1, state.rankProgress + 0.08),
      apartmentReadyProgress: Math.min(1, state.apartmentReadyProgress + 0.05),
      earlyPayStreakMonths: state.earlyPayStreakMonths + 1,
      latestNotification: note,
      notifications: [note, ...state.notifications].slice(0, 10),
      transactions: [tx, ...state.transactions],
      ...derived,
      todayInsight: {
        kicker: 'LUMEN',
        body: 'Smart move. Splitting the balance protected your rank and kept interest at zero.',
      },
    });
  },

  toggleAutopay: () => set((s) => ({ autopayProtection: !s.autopayProtection })),

  dismissToast: () => set({ activeToast: null }),

  openLumen: (ctx) => set({ lumenContext: ctx }),
  closeLumen: () => set({ lumenContext: null }),

  resetDemo: () => {
    const derived = derive({
      currentBalance: DEMO_DEFAULTS.currentBalance,
      creditLimit: DEMO_DEFAULTS.creditLimit,
      dueDateLabel: DEMO_DEFAULTS.dueDateLabel,
      deliveryCount: 0,
      nightOutCount: 0,
      riskCount: 0,
      missedPayment: false,
    });
    set({
      currentBalance: DEMO_DEFAULTS.currentBalance,
      transactions: seedTransactions,
      deliveryCount: 0,
      nightOutCount: 0,
      riskCount: 0,
      weeklyFoodSpend: 0,
      weeklyGoingOutSpend: 0,
      missedPayment: false,
      scheduledPayments: [],
      pulsePoints: DEMO_DEFAULTS.pulsePoints,
      pointsHistory: seedPointsHistory,
      rankProgress: DEMO_DEFAULTS.rankProgress,
      apartmentReadyProgress: DEMO_DEFAULTS.apartmentReadyProgress,
      earlyPayStreakMonths: DEMO_DEFAULTS.earlyPayStreakMonths,
      latestNotification: {
        id: 'n-seed',
        title: 'Blue Bottle Coffee · $6.40',
        body: 'Small everyday swipe. Still Strong — barely touches your utilization.',
        createdAt: Date.now(),
        kind: 'purchase',
        swipeClass: 'Neutral',
      },
      notifications: [],
      activeToast: null,
      lumenContext: null,
      ...derived,
      todayInsight,
    });
  },
}));
