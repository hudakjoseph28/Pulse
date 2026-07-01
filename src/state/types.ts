export type Level = {
  index: number;
  name: 'Seedling' | 'Sprout' | 'Bloom' | 'Flourish' | 'Summit' | 'Legacy';
  xpRequired: number;
};

export type AchievementId =
  | 'first-breath'
  | 'steady-hands'
  | 'thirty-percent-club'
  | 'the-investor'
  | 'first-streak';

export type Achievement = {
  id: AchievementId;
  title: string;
  description: string;
  xpReward: number;
  unlockedAt: number | null;
};

export type TransactionCategory =
  | 'coffee'
  | 'dining'
  | 'transport'
  | 'shopping'
  | 'subscription'
  | 'groceries'
  | 'payment';

export type Transaction = {
  id: string;
  merchant: string;
  category: TransactionCategory;
  amount: number;
  occurredAt: number;
  lesson: string;
  swipeClass?: SwipeClass;
  impactNote?: string;
  impact?: PurchaseImpact;
};

/** Full per-transaction Pulse interpretation (Layer 2). */
export type PurchaseImpact = {
  categoryLabel: string;
  swipeClass: SwipeClass;
  pulseFrom: PulseStatus;
  pulseTo: PulseStatus;
  utilBeforePct: number;
  utilAfterPct: number;
  categoryPace: string;
  rewardPoints: number;
  rewardIfEarly: number;
  suggestedAction: string;
  lumen: string;
};

export type Insight = {
  id: string;
  headline: string;
  detail: string;
  tone: 'positive' | 'neutral' | 'gentle';
};

export type HealthBand = 'excellent' | 'good' | 'fair' | 'poor';

export type ChallengeCadence = 'daily' | 'weekly' | 'anytime';

export type Challenge = {
  id: string;
  title: string;
  description: string;
  cadence: ChallengeCadence;
  xpReward: number;
  completedAt: number | null;
  /** 0–1 current progress */
  progress: number;
  lesson: string;
  achievementUnlock?: AchievementId;
};

export type LumenTrigger =
  | 'app-open'
  | 'simulator-used'
  | 'utilization-good'
  | 'streak-3'
  | 'transaction-expanded'
  | 'grow-tab'
  | 'rewards-tab'
  | 'achievement-unlocked'
  | 'challenge-completed';

export type LumenMessage = {
  id: string;
  text: string;
  trigger: LumenTrigger;
  seenAt: number | null;
};

export type SimulatorEntry = {
  purchaseAmount: number;
  simulatedBalance: number;
  simulatedUtilization: number;
  simulatedScore: number;
  createdAt: number;
};

// ─── Prompt 2.5 Refined Types ───────────────────────────────────────────────

export type RankLevel =
  | 'Starter'
  | 'Stable'
  | 'Reliable'
  | 'Gold'
  | 'Platinum'
  | 'Elite';

export type PulseStatus = 'Strong' | 'Steady' | 'Caution' | 'At Risk';

export type SwipeClass = 'Smart' | 'Neutral' | 'Stretch' | 'Risk';

export type PulseNotification = {
  id: string;
  title: string;
  body: string;
  createdAt: number;
  kind: 'purchase' | 'payment';
  swipeClass?: SwipeClass;
};

/** A scheduled future repayment created by Pay in Parts. */
export type ScheduledPayment = {
  id: string;
  amount: number;
  whenLabel: string;
  paid: boolean;
};

/** A repayment plan option offered inside Pay in Parts. */
export type PayPlanId = 'full' | 'minimum' | 'half-half' | 'split-3' | 'custom';

export type PayPlanPreview = {
  id: PayPlanId;
  title: string;
  subtitle: string;
  todayAmount: number;
  schedule: { amount: number; whenLabel: string }[];
  resultingUtilizationPct: number;
  protectsRank: boolean;
  protectsNoInterest: boolean;
  pointsEarned: number;
  benefits: string[];
};

/** A redeemable partner reward boost with full detail for the Partner screen. */
export type PartnerBoost = {
  id: string;
  brand: string;
  category: string;
  offer: string;
  requiredPoints: number;
  rankRequirement: RankLevel;
  whyRecommended: string;
  url?: string;
  /** DoorDash-style labeled example merchant, not a Synchrony partner. */
  isDemoMerchant?: boolean;
  /** Limited/sponsored/points-funded offer (never always-on). */
  limited?: boolean;
  unlocked: boolean;
};

/** The next redemption a student is progressing toward. */
export type RedemptionTarget = {
  partnerId: string;
  label: string;
  requiredPoints: number;
};

/** Simulated purchases the demo can trigger from the Wallet Demo / Activity. */
export type PurchaseKind =
  | 'coffee'
  | 'bookstore'
  | 'target'
  | 'spotify'
  | 'nightout'
  | 'delivery'
  | 'risk';

/** Where a simulated purchase originated — controls which notification style fires. */
export type PurchaseSource = 'activity' | 'wallet';

/** Screens where the Lumen contextual assistant can be opened from. */
export type LumenSurface = 'home' | 'purchaseImpact' | 'payInParts' | 'rank' | 'rewards';

/** What Lumen is being asked to interpret when the sheet opens. */
export type LumenContext = {
  surface: LumenSurface;
  /** Target transaction for purchase-impact explanations. */
  transactionId?: string;
};

/**
 * Branded, in-app slide-down Pulse notification. This is the PRIMARY
 * notification experience (fits the product's visual identity). Real iOS
 * local notifications are reserved for the Wallet Demo proof-of-concept.
 */
export type PulseToast = {
  id: string;
  title: string;
  body: string;
  swipeClass?: SwipeClass;
  kind: 'purchase' | 'payment';
  transactionId?: string;
};

/** A single Pulse Points earning entry. */
export type PointsEntry = {
  id: string;
  label: string;
  points: number;
  occurredAt: number;
};

export type PaymentRecord = {
  id: string;
  amount: number;
  paidAt: number;
  daysEarly: number; // positive = early, 0 = on time, negative = late
  wasFullStatement: boolean;
};

export type CreditHabitScore = {
  score: number; // 0-100
  trend: number; // delta this week
  breakdown: {
    paymentTiming: number;
    utilization: number;
    consistency: number;
    learning: number;
  };
};

export type LuminInsight = {
  budgetContext: string;
  creditImpact: string;
  rankConnection: string;
  recommendation: string;
};

export type TransactionV2 = Transaction & {
  location: string;
  creditImpact: 'Low' | 'Medium' | 'High';
};

// ─── Credit Companion Refresh ───────────────────────────────────────────────

/** A single signal that moved (or held) the user's credit score */
export type ScoreMovement = {
  id: string;
  label: string;
  delta: number; // positive or negative (0 = neutral note)
  occurredAt: number;
  kind: 'payment' | 'utilization' | 'inquiry' | 'age' | 'mix' | 'note';
};

export type CreditHealth = {
  score: number;
  predictedScore: number; // projected next statement close
  predictionReason: string;
  utilizationPct: number; // 0-100
  paymentHistoryPct: number; // 0-100
  ageMonths: number;
  hardInquiries: number;
  movements: ScoreMovement[];
};

export type SpendCategory =
  | 'food'
  | 'shopping'
  | 'transportation'
  | 'subscriptions'
  | 'groceries'
  | 'entertainment'
  | 'other';

export type SpendingSlice = {
  category: SpendCategory;
  label: string;
  pct: number; // 0-100
  amount: number; // dollars
};

export type HabitStatus = 'excellent' | 'good' | 'watch' | 'urgent';

export type Habit = {
  id: string;
  label: string;
  status: HabitStatus;
  note: string;
};

export type LumenPrompt = {
  id: string;
  label: string;
  answer: string;
};
