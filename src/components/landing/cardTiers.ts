export type CardTier = 'premier' | 'plus' | 'starter';

export type CardTierData = {
  id: CardTier;
  title: string;
  shortTitle: string;
  tabTitle: string;
  tabSubtitle: string;
  badge: string;
  cashBackRate: number;
  description: string;
  bullets: string[];
  greatFor: string;
  cta: string;
  invitationOnly?: boolean;
};

export const CARD_TIERS: CardTierData[] = [
  {
    id: 'premier',
    title: 'Pulse Premier Student Mastercard',
    shortTitle: 'Pulse Premier Student',
    tabTitle: 'PULSE PREMIER STUDENT',
    tabSubtitle: 'Smart rewards',
    badge: '2% BACK',
    cashBackRate: 0.02,
    description: 'Maximum rewards for students ready to manage credit actively.',
    bullets: [
      '2% cash back on all purchases',
      'No annual fee',
      'Pulse app with rank & streaks',
    ],
    greatFor: 'Maximum rewards',
    cta: 'Apply now',
  },
  {
    id: 'plus',
    title: 'Pulse Plus Student Mastercard',
    shortTitle: 'Pulse Plus Student',
    tabTitle: 'PULSE PLUS STUDENT',
    tabSubtitle: 'Easy math',
    badge: '2% BACK',
    cashBackRate: 0.02,
    description: 'Straightforward cash back with clear math on every swipe.',
    bullets: [
      '2% on dining & transit',
      '1% everywhere else',
      'Payment streak tracking',
    ],
    greatFor: 'Easy math',
    cta: 'Apply now',
  },
  {
    id: 'starter',
    title: 'Pulse Starter Mastercard',
    shortTitle: 'Pulse Starter',
    tabTitle: 'PULSE STARTER',
    tabSubtitle: 'Build credit',
    badge: '1% BACK',
    cashBackRate: 0.01,
    description: 'Build credit safely with guardrails and clear guidance.',
    bullets: [
      '1% cash back',
      'Credit habit coaching',
      'Invitation-only access',
    ],
    greatFor: 'Build credit',
    cta: 'By invitation only',
    invitationOnly: true,
  },
];

export const RESOURCES = [
  {
    id: 'build-credit',
    title: 'How to build credit without overthinking it',
    meta: 'Pulse Team · 5 min read',
  },
  {
    id: 'first-card',
    title: 'What your first credit card actually means',
    meta: 'Pulse Team · 4 min read',
  },
  {
    id: 'cash-back',
    title: 'How cash back rewards work',
    meta: 'Pulse Team · 3 min read',
  },
] as const;

export function getTier(id: CardTier): CardTierData {
  return CARD_TIERS.find((t) => t.id === id) ?? CARD_TIERS[0];
}
