import type { PulseStatus } from '@/state/types';

/**
 * Pulse is the heartbeat of the app. It must NEVER contradict the math.
 * These helpers are the single source of truth for Pulse status, the
 * recommended payment, and the supporting copy. See Product Strategy v4 §1.
 */

export type PulseFlags = {
  /** A payment was missed. */
  missedPayment?: boolean;
  /** A risky spending pattern repeated (e.g. 2+ high-risk purchases). */
  repeatedRiskSpend?: boolean;
  /** Spending is slightly above pace — nudges Strong → Steady. */
  slightlyAbovePace?: boolean;
  /** A category is meaningfully over pace — escalates Steady → Caution. */
  categoryOverPace?: boolean;
};

/**
 * Authoritative Pulse computation. Mirrors the reference logic in the spec.
 *
 *   At Risk  — balance > limit, negative available, util > 90%, missed
 *              payment, or repeated risk spend
 *   Caution  — util 50–90% (or a category is meaningfully over pace)
 *   Steady   — util 30–50% (or spending is slightly above pace)
 *   Strong   — util < 30%, positive available, no risk flags
 */
export function computePulse(
  balance: number,
  limit: number,
  flags: PulseFlags = {},
): PulseStatus {
  const available = limit - balance;
  const utilization = limit > 0 ? balance / limit : 0;

  if (
    balance > limit ||
    available < 0 ||
    utilization > 0.9 ||
    flags.missedPayment ||
    flags.repeatedRiskSpend
  ) {
    return 'At Risk';
  }

  if (utilization >= 0.5 || flags.categoryOverPace) {
    return 'Caution';
  }

  if (utilization >= 0.3 || flags.slightlyAbovePace) {
    return 'Steady';
  }

  return 'Strong';
}

export function utilizationPct(balance: number, limit: number): number {
  if (limit <= 0) return 0;
  return Math.round((balance / limit) * 100);
}

/** Payment needed to reach a target utilization `t` (0..1). */
export function paymentToReach(balance: number, limit: number, t: number): number {
  return Math.max(0, Math.ceil(balance - t * limit));
}

export type Recommendation = { amount: number; reason: string };

const money = (n: number) => `$${Math.round(n).toLocaleString()}`;

/**
 * Computed recommended payment. Always derived from utilization thresholds,
 * never hardcoded. Copy reflects the true state.
 */
export function recommendedPayment(
  balance: number,
  limit: number,
  status: PulseStatus,
  dueLabel: string,
): Recommendation {
  switch (status) {
    case 'At Risk': {
      const under90 = paymentToReach(balance, limit, 0.9);
      if (under90 > 0) {
        const under70 = paymentToReach(balance, limit, 0.7);
        return {
          amount: under90,
          reason: `You're over your safe credit range. Paying ${money(
            under90,
          )} today brings your Pulse back to Caution — ${money(
            under70,
          )} returns you under 70%.`,
        };
      }
      // At Risk from a repeated risk-spend pattern, not utilization.
      const under10 = paymentToReach(balance, limit, 0.1);
      const amount = under10 > 0 ? under10 : Math.max(20, Math.ceil(balance));
      return {
        amount,
        reason: `A repeated high-risk spending pattern flagged your Pulse. Pay ${money(
          amount,
        )} and pause that category to return to Strong.`,
      };
    }
    case 'Caution': {
      const under30 = paymentToReach(balance, limit, 0.3);
      return {
        amount: under30,
        reason: `Pay ${money(
          under30,
        )} before ${dueLabel} to return below 30% utilization and move back toward Strong.`,
      };
    }
    case 'Steady': {
      const under30 = paymentToReach(balance, limit, 0.3);
      const amount = under30 > 0 ? under30 : paymentToReach(balance, limit, 0.1);
      return {
        amount,
        reason:
          amount > 0
            ? `A ${money(
                amount,
              )} payment keeps you comfortably under 30% and protects your Strong streak.`
            : `Your spending edged above pace. A small payment before ${dueLabel} keeps you in Strong.`,
      };
    }
    case 'Strong':
    default: {
      const under10 = paymentToReach(balance, limit, 0.1);
      if (under10 <= 0) {
        return {
          amount: 0,
          reason: `You're in the sweet spot. No payment needed before ${dueLabel} — pay any time to keep utilization low.`,
        };
      }
      return {
        amount: under10,
        reason: `Pay ${money(
          under10,
        )} to drop under 10% utilization and stay in the sweet spot.`,
      };
    }
  }
}

/** Supporting Pulse detail copy that always reflects the real state. */
export function pulseDetail(status: PulseStatus, balance: number, limit: number): string {
  const pct = utilizationPct(balance, limit);
  switch (status) {
    case 'Strong':
      return `You're on track. ${pct}% utilization, payment streak protected, and no risky spend this week.`;
    case 'Steady':
      return `Still manageable at ${pct}% utilization, but your spending is edging above pace. A small payment keeps you in Strong.`;
    case 'Caution':
      return `Your balance is climbing to ${pct}% utilization. A payment before your due date moves you back toward the safe zone.`;
    case 'At Risk': {
      const overUtilized = balance > limit || limit - balance < 0 || pct > 90;
      if (overUtilized) {
        return `You're over your safe credit range at ${pct}% utilization. Paying down now protects your rank and avoids interest.`;
      }
      return `A repeated high-risk spending pattern flagged your Pulse. Pausing that category and paying it down protects your goals and streaks.`;
    }
  }
}
