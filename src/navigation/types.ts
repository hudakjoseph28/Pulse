export type OnboardingStackParamList = {
  Welcome: undefined;
  Ritual: undefined;
  Reveal: { firstName: string };
  Win: { firstName: string };
};

export type MainTabParamList = {
  Home: undefined;
  Grow: undefined;
  Me: undefined;
};

export type AppStackParamList = {
  Home: undefined;
  Activity: undefined;
  PurchaseImpact: { transactionId: string };
  PayInParts: undefined;
  RankDetail: undefined;
  PulseInsights: undefined;
  Rewards: undefined;
  PartnerDetail: { partnerId: string };
  WalletDemo: undefined;
  WeeklyRecap: undefined;
  WhatIf: undefined;
};
