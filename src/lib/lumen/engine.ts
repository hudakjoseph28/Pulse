import { paymentToReach } from '@/lib/pulse';
import type {
  LumenSurface,
  PulseStatus,
  RankLevel,
  SwipeClass,
  Transaction,
} from '@/state/types';

/**
 * Lumen — a constrained, contextual financial interpreter. NOT a chatbot.
 *
 * This is the authoritative LOCAL engine: it turns the current app state into
 * calm, plain-English explanations and simple, safe actions. Every number it
 * quotes comes from the same math as the rest of the app (see lib/pulse.ts).
 * It never gives investment/tax/legal/loan advice, never shames, and never
 * encourages spending to earn points.
 */

export const LUMEN_DISCLAIMER = 'Educational guidance only. Not financial advice.';

export type LumenTone = 'neutral' | 'gold' | 'warning';

export type LumenChip = { id: string; label: string };

export type LumenResponse = {
  title: string;
  explanation: string;
  suggestedAction?: string;
  followUps: LumenChip[];
  disclaimer: string;
  tone: LumenTone;
};

/** A read-only snapshot of everything Lumen is allowed to reason about. */
export type LumenSnapshot = {
  balance: number;
  limit: number;
  available: number;
  utilPct: number;
  pulseStatus: PulseStatus;
  dueDateLabel: string;
  statementCloseLabel: string;
  rank: RankLevel;
  rewardMultiplier: number;
  points: number;
  onTimeStreakMonths: number;
  noInterestStreakMonths: number;
  safeUtilizationStreakMonths: number;
  apartmentReadyProgress: number;
  redemptionLabel: string;
  redemptionRequired: number;
  transaction?: Transaction;
};

const money = (n: number) => `$${Math.round(n).toLocaleString()}`;

const RANK_ORDER: RankLevel[] = ['Starter', 'Stable', 'Reliable', 'Gold', 'Platinum', 'Elite'];

function nextRank(rank: RankLevel): RankLevel | null {
  const i = RANK_ORDER.indexOf(rank);
  return i >= 0 && i < RANK_ORDER.length - 1 ? RANK_ORDER[i + 1] : null;
}

const DONE: LumenChip = { id: 'done', label: 'Done' };
const PLAN: LumenChip = { id: 'go:payplan', label: 'Build payment plan' };

// ── Static labels (dynamic ones are resolved in labelFor) ───────────────────
const LABELS: Record<string, string> = {
  'pulse.why': 'Explain my Pulse',
  'purchase.why': 'Why did this affect my Pulse?',
  'pay.today': 'What should I pay today?',
  'pay.under30': 'What keeps me under 30%?',
  'pay.lowest': 'What is the lowest useful payment?',
  'pay.best': 'Which plan is best?',
  'purchase.split': 'Can I split this payment?',
  'purchase.credit': 'Will this hurt my credit?',
  'purchase.rank': 'How does this affect my rank?',
  afford: 'Can I afford this?',
  'rank.next': 'How do I reach the next rank?',
  'rank.protect': 'How do I protect my rank?',
  'rank.lower': 'What can lower my rank?',
  'reward.use': 'Which reward should I use?',
  'reward.save': 'Should I save points?',
  'reward.earned': 'How did I earn these points?',
  'util.explain': 'Explain utilization',
  apartment: 'What about Apartment Ready?',
  oneSentence: 'Explain this in one sentence',
};

export function labelFor(id: string, s: LumenSnapshot): string {
  if (id === 'done') return DONE.label;
  if (id === 'go:payplan') return PLAN.label;
  if (id === 'rank.why') return `Why am I ${s.rank}?`;
  if (id === 'reward.multiplier') return `Why is my multiplier ${s.rewardMultiplier}x?`;
  return LABELS[id] ?? id;
}

function chips(ids: string[], s: LumenSnapshot): LumenChip[] {
  return ids.map((id) => ({ id, label: labelFor(id, s) }));
}

const SURFACE_QUESTIONS: Record<LumenSurface, string[]> = {
  home: ['pulse.why', 'pay.today', 'rank.protect', 'reward.multiplier'],
  purchaseImpact: ['purchase.why', 'pay.today', 'purchase.split', 'purchase.credit', 'purchase.rank'],
  payInParts: ['pay.best', 'pay.under30', 'rank.protect', 'pay.lowest'],
  rank: ['rank.why', 'rank.next', 'rank.lower', 'reward.use'],
  rewards: ['reward.multiplier', 'reward.use', 'reward.save', 'reward.earned'],
};

/** Initial suggested prompt chips for a given surface. */
export function suggestedQuestions(surface: LumenSurface, s: LumenSnapshot): LumenChip[] {
  return chips(SURFACE_QUESTIONS[surface], s);
}

function toneForPulse(status: PulseStatus): LumenTone {
  return status === 'Caution' || status === 'At Risk' ? 'warning' : 'neutral';
}

function toneForSwipe(swipe?: SwipeClass): LumenTone {
  if (swipe === 'Risk') return 'warning';
  if (swipe === 'Stretch') return 'warning';
  return 'neutral';
}

// ── Reusable explanation builders ───────────────────────────────────────────

export function explainPulse(s: LumenSnapshot): LumenResponse {
  const under30 = paymentToReach(s.balance, s.limit, 0.3);
  const under10 = paymentToReach(s.balance, s.limit, 0.1);
  const under90 = paymentToReach(s.balance, s.limit, 0.9);

  let explanation: string;
  let suggestedAction: string | undefined;

  switch (s.pulseStatus) {
    case 'Strong':
      explanation = `You're in a safe range. Balance is ${money(s.balance)} — about ${s.utilPct}% of your ${money(
        s.limit,
      )} limit — your payment streak is protected, and nothing is urgent today.`;
      suggestedAction =
        under10 > 0
          ? `No payment is needed. Paying ${money(under10)} any time would keep you under 10% utilization.`
          : 'No payment is needed today. Paying any time keeps utilization low.';
      break;
    case 'Steady':
      explanation = `You're still okay at ${s.utilPct}% utilization, but spending is moving a little faster than payments this week.`;
      suggestedAction = `A ${money(under30 > 0 ? under30 : under10)} payment before ${s.dueDateLabel} keeps your Pulse Strong.`;
      break;
    case 'Caution':
      explanation = `Your balance is climbing toward a range that can weaken your score signal — currently ${s.utilPct}% utilization.`;
      suggestedAction = `Paying ${money(under30)} would move you below 30% utilization and back toward Strong.`;
      break;
    case 'At Risk':
    default:
      explanation = `You're outside the safe credit range at ${s.utilPct}% utilization.`;
      suggestedAction =
        under90 > 0
          ? `Start by paying ${money(under90)} to get below 90%, then work toward ${money(under30)} to reach 30%.`
          : `A payment now moves you back toward Caution, then toward 30% utilization.`;
      break;
  }

  return {
    title: 'Your Pulse right now',
    explanation,
    suggestedAction,
    followUps: [PLAN, ...chips(['rank.protect', 'util.explain'], s), DONE],
    disclaimer: LUMEN_DISCLAIMER,
    tone: toneForPulse(s.pulseStatus),
  };
}

export function explainPurchaseImpact(s: LumenSnapshot): LumenResponse {
  const tx = s.transaction;
  const im = tx?.impact;
  if (!tx || !im) return explainPulse(s);

  const held = im.pulseFrom === im.pulseTo;
  const moved = im.utilBeforePct !== im.utilAfterPct;
  const utilPhrase = moved
    ? `moved your balance from ${im.utilBeforePct}% to ${im.utilAfterPct}% utilization`
    : `barely moved your utilization (${im.utilAfterPct}%)`;

  let explanation: string;
  switch (im.swipeClass) {
    case 'Neutral':
      explanation = `This ${utilPhrase}, which is still safe. It's normal everyday spending and doesn't change your Pulse.`;
      break;
    case 'Smart':
      explanation = `This is a future-building purchase. It ${utilPhrase}, but it fits the kind of planned, useful spending Pulse treats favorably.`;
      break;
    case 'Stretch':
      explanation = `This purchase isn't a disaster. It ${utilPhrase}${
        held ? ', so your Pulse held' : ''
      }. What Pulse noticed is category pace: ${im.categoryPace}`;
      break;
    case 'Risk':
    default:
      explanation = `This ${utilPhrase}. ${im.categoryPace} The fix isn't panic — it's a payment that moves utilization back toward Steady.`;
      break;
  }

  return {
    title: held ? 'Your Pulse held steady' : 'Why Pulse noticed this',
    explanation,
    suggestedAction: im.suggestedAction,
    followUps:
      im.swipeClass === 'Stretch' || im.swipeClass === 'Risk'
        ? [PLAN, ...chips(['purchase.rank', 'util.explain'], s), DONE]
        : [...chips(['purchase.rank', 'reward.multiplier'], s), DONE],
    disclaimer: LUMEN_DISCLAIMER,
    tone: toneForSwipe(im.swipeClass),
  };
}

/** A simple, safe payment plan toward a target utilization. */
export function buildPaymentPlan(s: LumenSnapshot, targetUtil = 0.3): LumenResponse {
  const target = paymentToReach(s.balance, s.limit, targetUtil);
  const half = Math.max(1, Math.ceil(target / 2));
  const explanation =
    target > 0
      ? `Paying ${money(half)} before ${s.statementCloseLabel} and ${money(
          half,
        )} by ${s.dueDateLabel} keeps your balance moving the right way and protects your payment streak. It's not about paying everything instantly — it's about avoiding interest and protecting ${s.rank} Rank.`
      : `You're already under ${Math.round(targetUtil * 100)}% utilization, so no split is needed. Any payment before ${s.dueDateLabel} keeps interest at zero and protects your streak.`;
  return {
    title: 'A simple payment plan',
    explanation,
    suggestedAction:
      target > 0
        ? `Two payments of about ${money(half)} keep you under ${Math.round(targetUtil * 100)}% and protect ${s.rank} Rank.`
        : `Pay any comfortable amount before ${s.dueDateLabel}.`,
    followUps: [PLAN, ...chips(['pay.under30', 'rank.protect'], s), DONE],
    disclaimer: LUMEN_DISCLAIMER,
    tone: 'neutral',
  };
}

export function explainRank(s: LumenSnapshot): LumenResponse {
  return {
    title: `Why you're ${s.rank}`,
    explanation: `You have ${s.rank} Rank because you've paid on time for ${s.onTimeStreakMonths} months, kept utilization low, and avoided interest for ${s.noInterestStreakMonths} months. This is the behavior lenders read as reliable.`,
    suggestedAction: (() => {
      const nxt = nextRank(s.rank);
      return nxt
        ? `To move toward ${nxt}, protect the next two payment cycles and keep utilization below 30%.`
        : `Keep protecting your payment cycles and utilization to hold ${s.rank}.`;
    })(),
    followUps: [...chips(['rank.lower', 'reward.multiplier'], s), DONE],
    disclaimer: LUMEN_DISCLAIMER,
    tone: 'gold',
  };
}

export function explainRewards(s: LumenSnapshot): LumenResponse {
  return {
    title: `Your ${s.rewardMultiplier}x reward power`,
    explanation: `Your rewards are stronger because your payment behavior lowered risk — ${s.rank} Rank unlocks a ${s.rewardMultiplier}x multiplier. The goal isn't to spend more for points; it's to earn better value on spending you were already going to do.`,
    suggestedAction: `You have ${s.points.toLocaleString()} points. Your next useful redemption is ${s.redemptionLabel} at ${s.redemptionRequired.toLocaleString()} points.`,
    followUps: [...chips(['reward.use', 'reward.save'], s), DONE],
    disclaimer: LUMEN_DISCLAIMER,
    tone: 'gold',
  };
}

export function explainApartmentReady(s: LumenSnapshot): LumenResponse {
  const pct = Math.round(s.apartmentReadyProgress * 100);
  return {
    title: 'Apartment Ready',
    explanation: `This is based on habits that typically support future rental applications: on-time payments, low utilization, and avoiding interest. You're about ${pct}% of the way through the habit signals we track.`,
    suggestedAction:
      'Keeping utilization low and payments on time may support healthier credit habits over time. Review official terms before making housing decisions.',
    followUps: [...chips(['rank.protect', 'util.explain'], s), DONE],
    disclaimer: LUMEN_DISCLAIMER,
    tone: 'neutral',
  };
}

function explainUtilization(s: LumenSnapshot): LumenResponse {
  return {
    title: 'What utilization means',
    explanation: `Utilization is your balance divided by your limit. You're at ${s.utilPct}% (${money(
      s.balance,
    )} of ${money(s.limit)}). Under 30% is widely treated as healthy; under 10% is the sweet spot.`,
    suggestedAction: `A payment that keeps you under 30% protects your current Pulse and rank.`,
    followUps: [PLAN, DONE],
    disclaimer: LUMEN_DISCLAIMER,
    tone: 'neutral',
  };
}

// ── Router ──────────────────────────────────────────────────────────────────

export function answer(questionId: string, s: LumenSnapshot): LumenResponse {
  const under30 = paymentToReach(s.balance, s.limit, 0.3);
  const under10 = paymentToReach(s.balance, s.limit, 0.1);
  const under90 = paymentToReach(s.balance, s.limit, 0.9);
  const isStretch =
    s.transaction?.impact?.swipeClass === 'Stretch' || s.transaction?.impact?.swipeClass === 'Risk';

  switch (questionId) {
    case 'pulse.why':
      return explainPulse(s);

    case 'purchase.why':
      return explainPurchaseImpact(s);

    case 'pay.today': {
      const tx = s.transaction;
      const utilAmt = s.pulseStatus === 'At Risk' ? under90 : under30 > 0 ? under30 : under10;

      // Utilization-driven case (Caution/At Risk, or genuinely high balance).
      if (utilAmt > 0) {
        return {
          title: 'What to pay today',
          explanation: `Paying ${money(utilAmt)} before ${s.dueDateLabel} keeps your balance moving toward Strong and protects ${s.rank} Rank.`,
          suggestedAction: `If paying it all at once is annoying, split it into two payments of about ${money(
            Math.ceil(utilAmt / 2),
          )} before statement close.`,
          followUps: [PLAN, ...chips(['pay.under30', 'rank.protect'], s), DONE],
          disclaimer: LUMEN_DISCLAIMER,
          tone: toneForPulse(s.pulseStatus),
        };
      }

      // Category-pace case: utilization is still safe, but this purchase was a
      // Stretch/Risk. Suggest a small habit payment WITHOUT a false util claim.
      if (isStretch && tx) {
        const half = Math.max(10, Math.round(tx.amount / 2));
        return {
          title: 'What to pay today',
          explanation: `Your utilization is still in a safe range, so nothing is strictly due. What Pulse flagged is category pace.`,
          suggestedAction: `Paying ${money(half)} before ${s.dueDateLabel} — or splitting it into two ${money(
            Math.max(5, Math.round(tx.amount / 4)),
          )} payments — keeps this category from turning into a carried balance and protects ${s.rank} Rank.`,
          followUps: [PLAN, ...chips(['purchase.rank', 'rank.protect'], s), DONE],
          disclaimer: LUMEN_DISCLAIMER,
          tone: 'neutral',
        };
      }

      // Everything is genuinely fine.
      return {
        title: 'What to pay today',
        explanation: `Nothing is due today. Your utilization is already in a safe range at ${s.utilPct}%.`,
        suggestedAction: `Pay any comfortable amount before ${s.dueDateLabel} to keep interest at zero.`,
        followUps: [PLAN, ...chips(['pay.under30', 'rank.protect'], s), DONE],
        disclaimer: LUMEN_DISCLAIMER,
        tone: 'neutral',
      };
    }

    case 'pay.under30':
      return {
        title: 'Staying under 30%',
        explanation:
          under30 > 0
            ? `Paying ${money(under30)} would bring you to 30% utilization. Anything more moves you toward the under-10% sweet spot.`
            : `You're already under 30% utilization (${s.utilPct}%), so no payment is needed to stay there.`,
        suggestedAction:
          under30 > 0
            ? `Aim for ${money(under30)} before ${s.dueDateLabel} to protect your score signal and rank.`
            : `Keep doing what you're doing — a small payment any time keeps you comfortable.`,
        followUps: [PLAN, ...chips(['util.explain'], s), DONE],
        disclaimer: LUMEN_DISCLAIMER,
        tone: 'neutral',
      };

    case 'pay.lowest':
      return {
        title: 'The lowest useful payment',
        explanation:
          under30 > 0
            ? `The smallest payment that meaningfully helps is about ${money(
                under30,
              )} — enough to keep you under 30% utilization. A minimum payment avoids late fees but leaves utilization high.`
            : `You're already under 30% utilization, so even a small payment is "useful" — it keeps interest at zero and protects your streak.`,
        suggestedAction: `Paying toward 30% does more for your rank than paying only the minimum.`,
        followUps: [PLAN, ...chips(['pay.under30'], s), DONE],
        disclaimer: LUMEN_DISCLAIMER,
        tone: 'neutral',
      };

    case 'pay.best':
      return buildPaymentPlan(s, 0.3);

    case 'purchase.split':
      return {
        title: 'Splitting this payment',
        explanation: isStretch
          ? `Yes. Splitting into two payments before statement close keeps your balance moving down without draining your checking, and it protects your payment streak.`
          : `You can, though this purchase is small enough that it doesn't require a split. Pay it any time before your due date.`,
        suggestedAction: `Pay in Parts can set up two scheduled payments for you.`,
        followUps: [PLAN, DONE],
        disclaimer: LUMEN_DISCLAIMER,
        tone: 'neutral',
      };

    case 'purchase.credit':
      return {
        title: 'Will this hurt your credit?',
        explanation: isStretch
          ? `One purchase like this won't hurt your credit on its own. What matters is the pattern — keeping utilization low and payments on time typically supports a healthier credit profile.`
          : `No. This is normal spending that keeps utilization low. Paying on time typically helps your credit profile over time.`,
        suggestedAction: `Keeping utilization under 30% and avoiding interest protects your current Pulse and rank.`,
        followUps: [...chips(['util.explain', 'rank.protect'], s), DONE],
        disclaimer: LUMEN_DISCLAIMER,
        tone: 'neutral',
      };

    case 'purchase.rank': {
      const im = s.transaction?.impact;
      return {
        title: `How this affects ${s.rank} Rank`,
        explanation: im
          ? `${s.rank} Rank comes from your habits, not a single purchase. This one ${
              im.pulseFrom === im.pulseTo ? 'kept your Pulse steady' : `nudged your Pulse ${im.pulseFrom} → ${im.pulseTo}`
            }. As long as you keep utilization low and pay on time, your rank is protected.`
          : `Your rank reflects your payment streak and low utilization over time, not one purchase.`,
        suggestedAction: `A payment that keeps utilization under 30% keeps ${s.rank} Rank protected.`,
        followUps: [PLAN, ...chips(['rank.protect'], s), DONE],
        disclaimer: LUMEN_DISCLAIMER,
        tone: 'gold',
      };
    }

    case 'afford': {
      const im = s.transaction?.impact;
      const safe = s.available > 0 && (im ? im.utilAfterPct < 30 : s.utilPct < 30);
      return {
        title: 'Can you afford this?',
        explanation: safe
          ? `Based on your app data, this fits: you have ${money(
              s.available,
            )} available and it keeps utilization in a safe range.`
          : `This is possible, but it pushes utilization higher. You have ${money(
              s.available,
            )} available — planning a payment alongside it keeps you in a safer range.`,
        suggestedAction: safe
          ? `No action needed. Pay any time before ${s.dueDateLabel}.`
          : `Consider a small payment before ${s.dueDateLabel} to stay under 30% utilization.`,
        followUps: [PLAN, ...chips(['util.explain'], s), DONE],
        disclaimer: LUMEN_DISCLAIMER,
        tone: safe ? 'neutral' : 'warning',
      };
    }

    case 'rank.why':
      return explainRank(s);

    case 'rank.next': {
      const nxt = nextRank(s.rank);
      return {
        title: nxt ? `Reaching ${nxt}` : `Holding ${s.rank}`,
        explanation: nxt
          ? `${nxt} Rank rewards sustained reliability. You're on the path with a ${s.onTimeStreakMonths}-month on-time streak and ${s.noInterestStreakMonths} months without interest.`
          : `You're at the top rank. Consistency holds it.`,
        suggestedAction: nxt
          ? `Protect the next two payment cycles and keep utilization below 30% to keep climbing toward ${nxt}.`
          : `Keep utilization low and payments on time.`,
        followUps: [...chips(['rank.lower', 'reward.use'], s), DONE],
        disclaimer: LUMEN_DISCLAIMER,
        tone: 'gold',
      };
    }

    case 'rank.lower':
      return {
        title: 'What can lower your rank',
        explanation: `Rank tends to slip from the same few things: letting utilization climb above 30% for a while, a missed or late payment, or carrying interest month to month. None of those are happening right now.`,
        suggestedAction: `Keeping utilization under 30% and paying on time protects ${s.rank} Rank.`,
        followUps: [PLAN, ...chips(['rank.protect'], s), DONE],
        disclaimer: LUMEN_DISCLAIMER,
        tone: 'neutral',
      };

    case 'rank.protect':
      return {
        title: `Protecting ${s.rank} Rank`,
        explanation: `Three habits protect your rank: pay on time, keep utilization under 30%, and avoid carrying interest. You're doing all three — a ${s.onTimeStreakMonths}-month streak and low utilization.`,
        suggestedAction:
          under30 > 0
            ? `If a purchase pushes you up, a ${money(under30)} payment keeps you under 30% and protects the rank.`
            : `Nothing to fix right now — you're comfortably within range.`,
        followUps: [PLAN, ...chips(['reward.multiplier'], s), DONE],
        disclaimer: LUMEN_DISCLAIMER,
        tone: 'gold',
      };

    case 'reward.multiplier':
      return explainRewards(s);

    case 'reward.use':
      return {
        title: 'Which reward to use',
        explanation: `Your best value is usually the redemption that matches spending you already do. Right now that's ${s.redemptionLabel}, unlocking at ${s.redemptionRequired.toLocaleString()} points — you have ${s.points.toLocaleString()}.`,
        suggestedAction: `There's no need to chase points. Redeem when a partner offer genuinely matches something you were buying anyway.`,
        followUps: [...chips(['reward.save', 'reward.earned'], s), DONE],
        disclaimer: LUMEN_DISCLAIMER,
        tone: 'gold',
      };

    case 'reward.save':
      return {
        title: 'Save or redeem?',
        explanation: `Points don't grow by waiting, so there's no penalty for redeeming when a useful offer appears. Saving toward ${s.redemptionLabel} makes sense if you'll actually use it.`,
        suggestedAction: `Redeem for value you'd spend on anyway — not to justify extra spending.`,
        followUps: [...chips(['reward.use'], s), DONE],
        disclaimer: LUMEN_DISCLAIMER,
        tone: 'gold',
      };

    case 'reward.earned':
      return {
        title: 'How you earned these points',
        explanation: `You've earned ${s.points.toLocaleString()} points from everyday spending at ${s.rewardMultiplier}x reward power, plus bonuses for on-time payments and interest-free months. Good habits, not extra spending, drove most of it.`,
        suggestedAction: `Keep paying on time — reliability is what keeps your multiplier at ${s.rewardMultiplier}x.`,
        followUps: [...chips(['reward.multiplier', 'reward.use'], s), DONE],
        disclaimer: LUMEN_DISCLAIMER,
        tone: 'gold',
      };

    case 'util.explain':
      return explainUtilization(s);

    case 'apartment':
      return explainApartmentReady(s);

    case 'oneSentence': {
      const base = s.transaction?.impact
        ? explainPurchaseImpact(s)
        : explainPulse(s);
      const oneLine = base.explanation.split('. ')[0] + '.';
      return { ...base, title: 'In one sentence', explanation: oneLine, followUps: [DONE] };
    }

    default:
      return fallback(s);
  }
}

function fallback(s: LumenSnapshot): LumenResponse {
  return {
    title: 'Lumen can explain your Pulse',
    explanation:
      'I can explain your Pulse, a specific purchase, a simple payment plan, your rank, or your rewards — all from your current app data. For broader financial, tax, or legal decisions, review official terms or a trusted resource.',
    followUps: [...chips(['pulse.why', 'pay.today', 'rank.protect'], s), DONE],
    disclaimer: LUMEN_DISCLAIMER,
    tone: 'neutral',
  };
}

/** Very small keyword matcher for the optional free-text input. */
export function matchQuestion(text: string): string | null {
  const t = text.toLowerCase();
  if (/(afford|can i buy)/.test(t)) return 'afford';
  if (/(split|parts|installment)/.test(t)) return 'purchase.split';
  if (/(under 30|utiliz)/.test(t)) return t.includes('under 30') ? 'pay.under30' : 'util.explain';
  if (/(pay|payment).*(today|now|should)/.test(t) || /(what).*(pay)/.test(t)) return 'pay.today';
  if (/(plan)/.test(t)) return 'pay.best';
  if (/(hurt|damage).*(credit|score)/.test(t)) return 'purchase.credit';
  if (/(platinum|next rank|reach)/.test(t)) return 'rank.next';
  if (/(lower|drop|lose).*(rank)/.test(t)) return 'rank.lower';
  if (/(protect).*(rank|gold)/.test(t)) return 'rank.protect';
  if (/(why).*(rank|gold)/.test(t)) return 'rank.why';
  if (/(multiplier|1\.8|reward power)/.test(t)) return 'reward.multiplier';
  if (/(which|what).*(reward|redeem|redemption)/.test(t)) return 'reward.use';
  if (/(save).*(point)/.test(t)) return 'reward.save';
  if (/(earn).*(point)/.test(t)) return 'reward.earned';
  if (/(apartment|rent|rental)/.test(t)) return 'apartment';
  if (/(pulse|why.*change|why.*affect)/.test(t)) return t.includes('purchase') ? 'purchase.why' : 'pulse.why';
  if (/(one sentence|simply|short)/.test(t)) return 'oneSentence';
  return null;
}
