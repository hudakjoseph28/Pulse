# Pulse by Synchrony — Project Overview

## Executive Summary

**Pulse by Synchrony** is a student-first credit card experience layer built as an Expo (React Native) demo application. It helps first-time cardholders understand purchases, payments, utilization, rewards, and long-term financial readiness — without feeling like a generic banking app or an AI finance chatbot.

> **MySynchrony helps users manage their account. Pulse helps students understand their behavior.**

The app is **functionally complete for hackathon demo purposes**. All financial data is simulated locally. There is no backend API.

---

## Problem

First-time cardholders receive credit cards with minimal guidance. Traditional banking apps show balances, APR, and minimum payments — but rarely answer:

> *"What does this purchase actually mean for my future?"*

Students experience anxiety, uncertainty, and poor habits — not because they cannot see numbers, but because those numbers are not interpreted in context.

---

## Solution

Pulse interprets card behavior in real time:

- **Pulse status** — one honest answer: Strong, Steady, Caution, or At Risk
- **Purchase Impact** — explains every swipe at the moment of spending
- **Lumen** — contextual financial interpreter (not open-ended AI advice)
- **Pay in Parts** — responsible repayment planning
- **Rank & rewards** — positive reinforcement tied to real habits
- **Insights & Weekly Recap** — calm summaries and next steps

---

## Core Experience

The demo follows **Joseph Hudak**, a mock first-time cardholder. The app boots directly to Home (onboarding disabled). Judges can:

1. View Pulse status and real card controls on Home
2. Simulate a purchase via Wallet Demo or Activity
3. Receive a branded notification → Purchase Impact
4. Ask Lumen for contextual explanation
5. Build a repayment plan with Pay in Parts
6. Explore Rewards, Insights, and Weekly Recap

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Expo SDK 54, React Native 0.81 |
| Language | TypeScript 5.9 |
| Navigation | React Navigation 7 (native stack) |
| State | Zustand 5 |
| Animation | React Native Reanimated 4 |
| Graphics | react-native-svg |
| Haptics | expo-haptics |
| Notifications | expo-notifications (local, Wallet Demo) |
| Styling | StyleSheet + design tokens in `src/theme/` |

**No backend.** No external AI API. Lumen runs on a local structured engine.

---

## Folder Structure

```
├── App.tsx                 # Root: providers, notification deep links
├── docs/                   # Project documentation
├── website/                # Marketing landing page
├── screenshots/            # README screenshots
├── src/
│   ├── config/             # App config (website URL)
│   ├── components/         # Reusable UI
│   ├── lib/                # Business logic (pulse, lumen, format, haptics)
│   ├── navigation/         # Stack navigator, types
│   ├── screens/            # Feature screens + onboarding (disabled)
│   ├── state/              # Zustand store, seeds, types
│   └── theme/              # Design tokens
```

---

## High-Level Architecture

Pulse is organized in **three product layers**, reflected in state and UI:

```mermaid
graph TB
    subgraph Layer1["Layer 1 — Card Controls"]
        Balance[Balance & Utilization]
        Pay[Pay Now / Pay in Parts]
        Stmt[Statement Dates]
    end

    subgraph Layer2["Layer 2 — Pulse Interpretation"]
        Status[Pulse Status Engine]
        Impact[Purchase Impact]
        Lumen[Lumen Interpreter]
    end

    subgraph Layer3["Layer 3 — Identity & Rewards"]
        Rank[Gold Rank & Streaks]
        Points[Pulse Points]
        Partners[Partner Boosts]
        Recap[Weekly Recap]
    end

    Layer1 --> Layer2
    Layer2 --> Layer3
```

**Data flow:** User action → Zustand store mutation → `lib/pulse.ts` recomputes status → UI re-renders.

---

## Major Features

| Feature | Screen / Component | Purpose |
|---------|-------------------|---------|
| Credit Command Center | `HomeScreen` | Pulse status, card, payments, quick actions |
| Activity & Simulator | `ActivityScreen` | Transaction history + demo purchases |
| Wallet Demo | `WalletDemoScreen` | Tap-to-pay purchase simulator + iOS notification |
| Purchase Impact | `PurchaseImpactScreen` | Per-transaction education moment |
| Pay in Parts | `PayInPartsScreen` | Repayment planning (not BNPL) |
| Rank Detail | `RankDetailScreen` | Identity ladder and streaks |
| Pulse Insights | `PulseInsightsScreen` | Score, forecast, spending mix, Apartment Ready |
| Rewards | `RewardsScreen` | Points, multiplier, partner boosts |
| Partner Detail | `PartnerDetailScreen` | Individual partner offer |
| Weekly Recap | `WeeklyRecapScreen` | Weekly behavior digest |
| Lumen | `LumenSheet` + `lib/lumen/engine.ts` | Contextual Q&A |
| Notifications | `PulseNotificationToast` | In-app purchase alerts |

---

## AI Features

**Lumen is not a generative AI chatbot.** It is a **local structured interpreter** in `src/lib/lumen/engine.ts`:

- Context-aware suggested question chips per screen
- Deterministic responses based on current app state
- Keyword matching for optional free-text input
- Educational disclaimer on every session
- No external API calls, no financial advice

Surfaces: Home, Purchase Impact, Pay in Parts, Rank Detail, Rewards.

---

## Navigation Structure

Single **native stack** with Home as hub. Global overlays: `PulseNotificationToast`, `LumenSheet`.

```mermaid
graph TD
    Home[Home] --> Activity[Activity]
    Home --> WalletDemo[Wallet Demo]
    Home --> PayInParts[Pay in Parts]
    Home --> RankDetail[Rank Detail]
    Home --> Insights[Pulse Insights]
    Home --> Rewards[Rewards]
    Home --> Recap[Weekly Recap]
    Activity --> PurchaseImpact[Purchase Impact]
    WalletDemo --> PurchaseImpact
    Rewards --> PartnerDetail[Partner Detail]
    PurchaseImpact --> PayInParts
    PurchaseImpact --> Lumen[Lumen Sheet]
```

See [IMPLEMENTATION.md](./IMPLEMENTATION.md) for full navigation and modal details.

---

## State Management

One **Zustand store** (`src/state/store.ts`) holds:

- Demo profile (Joseph Hudak, balances, limits)
- Pulse derivation (status, detail, recommended payment)
- Transactions, notifications, purchase impacts
- Rank, streaks, points, partner boosts
- Pay plan previews and scheduled payments
- Lumen context (which surface is open)

Key actions: `addDemoPurchase`, `payNow`, `applyPayPlan`, `resetDemo`, `openLumen`, `closeLumen`.

Pulse math is authoritative in `src/lib/pulse.ts` — UI copy must never contradict it.

---

## Backend Communication

**None.** The app is fully offline-capable for demo purposes.

| Interaction | Implementation |
|-------------|----------------|
| Purchases | `addDemoPurchase()` mutates Zustand state |
| Payments | `payNow()` / `applyPayPlan()` mutate state |
| Lumen | Local engine, no network |
| Notifications | `expo-notifications` local scheduling |
| Learn more link | `Linking.openURL` → marketing site (`src/config/website.ts`) |
| Partner URLs | Static links in `src/state/partners.ts` |

---

## Future Roadmap

- Re-enable onboarding flow (`OnboardingStack`)
- Wire `GrowScreen` and `MeScreen` (built, not routed)
- Add navigation entry to `WhatIfScreen` (registered, no UI entry)
- Connect to real Synchrony / MySynchrony APIs
- Production Lumen with constrained LLM backend
- Push notifications via server for real purchase events
- Android Wallet integration

See [KNOWN_LIMITATIONS.md](./KNOWN_LIMITATIONS.md) for current tradeoffs.

---

## Related Documentation

- [BUSINESS.md](./BUSINESS.md) — vision, audience, differentiation
- [IMPLEMENTATION.md](./IMPLEMENTATION.md) — technical deep dive
- [SETUP.md](./SETUP.md) — install and run
- [KNOWN_LIMITATIONS.md](./KNOWN_LIMITATIONS.md) — honest tradeoffs
