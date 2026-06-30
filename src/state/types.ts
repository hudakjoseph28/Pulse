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
  | 'Bronze'
  | 'Silver'
  | 'Gold'
  | 'Platinum'
  | 'Diamond'
  | 'Pulse Elite';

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
