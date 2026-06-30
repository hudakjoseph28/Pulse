import type { Challenge } from './types';

export const seedChallenges: Challenge[] = [
  {
    id: 'daily-checkin',
    title: 'Daily Check-In',
    description: 'Open Pulse and tap your ring to check in.',
    cadence: 'daily',
    xpReward: 25,
    completedAt: null,
    progress: 0,
    lesson: 'Checking in daily builds financial awareness. You can\'t improve what you don\'t measure.',
  },
  {
    id: 'weekly-utilization',
    title: '30% Club',
    description: 'Keep your utilization under 30% for the full week.',
    cadence: 'weekly',
    xpReward: 100,
    completedAt: null,
    progress: 0.57,
    lesson: 'Staying under 30% utilization is one of the highest-impact things you can do for your score. It signals responsible use to lenders.',
    achievementUnlock: 'thirty-percent-club',
  },
  {
    id: 'anytime-simulator',
    title: 'Look Before You Leap',
    description: 'Use the What If simulator before making a big purchase.',
    cadence: 'anytime',
    xpReward: 75,
    completedAt: null,
    progress: 0,
    lesson: 'Simulating purchases before you make them is a habit most people never develop. You\'re already ahead.',
    achievementUnlock: 'the-investor',
  },
];
