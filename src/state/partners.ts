import type { PartnerBoost, RedemptionTarget } from './types';

/**
 * Student-priority, Synchrony-aligned partners. Offers are realistic:
 * points-funded credits or clearly limited multipliers — never always-on
 * "15% off" gimmicks. See Product Strategy v4 §5–7.
 *
 * DoorDash appears only as a labeled example merchant, not a Synchrony partner.
 */
export const seedPartnerBoosts: PartnerBoost[] = [
  {
    id: 'pb-amazon',
    brand: 'Amazon',
    category: 'Online Shopping',
    offer: '$15 essentials credit for 1,500 points',
    requiredPoints: 1500,
    rankRequirement: 'Gold',
    whyRecommended:
      'School and household purchases are up this month — an essentials credit is the most useful redemption for you right now.',
    url: 'https://www.amazon.com',
    limited: false,
    unlocked: true,
  },
  {
    id: 'pb-samsclub',
    brand: "Sam's Club",
    category: 'Warehouse Club',
    offer: '2x points on grocery & household essentials (this week)',
    requiredPoints: 0,
    rankRequirement: 'Gold',
    whyRecommended:
      'Your groceries category is steady. A limited 2x week helps you stock up while earning faster.',
    url: 'https://www.samsclub.com',
    limited: true,
    unlocked: true,
  },
  {
    id: 'pb-walgreens',
    brand: 'Walgreens',
    category: 'Health & Wellness',
    offer: '3x points on health & wellness (limited)',
    requiredPoints: 0,
    rankRequirement: 'Reliable',
    whyRecommended:
      'A sponsored 3x window on everyday health items — useful for a student and points-funded, not a discount gimmick.',
    url: 'https://www.walgreens.com',
    limited: true,
    unlocked: true,
  },
  {
    id: 'pb-newegg',
    brand: 'Newegg',
    category: 'Electronics',
    offer: '$10 off tech for 1,000 points',
    requiredPoints: 1000,
    rankRequirement: 'Gold',
    whyRecommended:
      'If you are upgrading a laptop or dorm setup, points cover part of the cost outright.',
    url: 'https://www.newegg.com',
    limited: false,
    unlocked: true,
  },
  {
    id: 'pb-guitarcenter',
    brand: 'Guitar Center',
    category: 'Music',
    offer: '2x points on music gear (limited)',
    requiredPoints: 0,
    rankRequirement: 'Reliable',
    whyRecommended: 'A sponsored 2x window for music gear — earn faster on planned purchases.',
    url: 'https://www.guitarcenter.com',
    limited: true,
    unlocked: true,
  },
  {
    id: 'pb-dicks',
    brand: "Dick's Sporting Goods",
    category: 'Sporting Goods',
    offer: '2x points on sporting goods (limited)',
    requiredPoints: 0,
    rankRequirement: 'Reliable',
    whyRecommended: 'Intramural season is here — a limited 2x boost on gear you already buy.',
    url: 'https://www.dickssportinggoods.com',
    limited: true,
    unlocked: true,
  },
  {
    id: 'pb-americaneagle',
    brand: 'American Eagle',
    category: 'Apparel',
    offer: '$10 apparel credit for 1,000 points',
    requiredPoints: 1000,
    rankRequirement: 'Gold',
    whyRecommended: 'A student-favorite apparel partner — redeem points for a wardrobe refresh.',
    url: 'https://www.ae.com',
    limited: false,
    unlocked: true,
  },
  {
    id: 'pb-suncountry',
    brand: 'Sun Country Airlines',
    category: 'Travel',
    offer: 'Transfer points toward a trip home',
    requiredPoints: 2500,
    rankRequirement: 'Gold',
    whyRecommended: 'Save points for breaks — travel partners give the highest value per point.',
    url: 'https://www.suncountry.com',
    limited: false,
    unlocked: false,
  },
  {
    id: 'pb-athome',
    brand: 'At Home',
    category: 'Apartment Setup',
    offer: '$20 apartment credit for 2,000 points',
    requiredPoints: 2000,
    rankRequirement: 'Gold',
    whyRecommended:
      'Tied to your Apartment Ready goal — furnish a first place using points instead of cash.',
    url: 'https://www.athome.com',
    limited: false,
    unlocked: false,
  },
  {
    id: 'pb-doordash',
    brand: 'DoorDash',
    category: 'Example Merchant',
    offer: 'Demo merchant — used to show category pace, not a Synchrony partner',
    requiredPoints: 0,
    rankRequirement: 'Starter',
    whyRecommended:
      'Shown only as a labeled example so you can see how food-delivery pace affects your Pulse.',
    isDemoMerchant: true,
    limited: false,
    unlocked: true,
  },
];

/** The next redemption the student is working toward. */
export const redemptionTarget: RedemptionTarget = {
  partnerId: 'pb-amazon',
  label: '$15 Amazon essentials credit',
  requiredPoints: 1500,
};
