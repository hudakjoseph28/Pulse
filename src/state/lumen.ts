import type { LumenMessage } from './types';

export const lumenMessages: LumenMessage[] = [
  {
    id: 'lumen-open',
    text: "You're building something real. Most people never start — you already did.",
    trigger: 'app-open',
    seenAt: null,
  },
  {
    id: 'lumen-simulator',
    text: "You just did something powerful. You saw into your own financial future before it happened.",
    trigger: 'simulator-used',
    seenAt: null,
  },
  {
    id: 'lumen-utilization',
    text: "Under 20% utilization. Your future self is doing cartwheels right now.",
    trigger: 'utilization-good',
    seenAt: null,
  },
  {
    id: 'lumen-streak',
    text: "Three days in a row. That's not an accident — that's a habit being born.",
    trigger: 'streak-3',
    seenAt: null,
  },
  {
    id: 'lumen-transaction',
    text: "Good eye. Most people scroll past their transactions. You just learned something they didn't.",
    trigger: 'transaction-expanded',
    seenAt: null,
  },
  {
    id: 'lumen-grow',
    text: "Every challenge you complete teaches something money can't buy: self-trust.",
    trigger: 'grow-tab',
    seenAt: null,
  },
  {
    id: 'lumen-rewards',
    text: "Real rewards. Not points that expire. This is your money working for you.",
    trigger: 'rewards-tab',
    seenAt: null,
  },
  {
    id: 'lumen-achievement',
    text: "You earned that. Not because the app gave it — because you showed up.",
    trigger: 'achievement-unlocked',
    seenAt: null,
  },
  {
    id: 'lumen-challenge',
    text: "Challenge complete. Small wins compound into something you can actually feel.",
    trigger: 'challenge-completed',
    seenAt: null,
  },
];
