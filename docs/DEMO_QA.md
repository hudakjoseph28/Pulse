# Pulse Demo Q&A — Everything You Need to Know

**Use this doc to prep for technical and product questions tomorrow.**

---

## 30-Second Elevator Pitch

> **Pulse by Synchrony** is a student-first credit experience layer — not a replacement for MySynchrony. MySynchrony manages the account; **Pulse interprets the behavior**. It answers one emotional question: *"Am I okay right now?"* with a single **Pulse status** (Strong / Steady / Caution / At Risk), explains every purchase in context, and rewards good habits through **Rank**, **Pulse Points**, and **Synchrony partner boosts**.

---

## What This App Actually Is

| Fact | Detail |
|------|--------|
| **Platform** | Expo 54 + React Native + TypeScript |
| **Audience** | First-time cardholders, college students (demo user: Joseph Hudak @ UConn) |
| **Data** | 100% simulated, in-memory — **no backend, no real card API** |
| **AI** | **Lumen is NOT ChatGPT** — local rules engine with guardrails |
| **Purpose** | Hackathon demo of product thinking + UX + technical execution |

---

## Architecture (Layers You Should Know)

Your intuition is right: **screens + navigation + typed components**. But there are four layers judges often ask about:

```
┌─────────────────────────────────────────────────────────┐
│  UI Layer — screens/ + components/                      │
│  HomeScreen, ActivityScreen, RankDetailScreen, etc.     │
└───────────────────────────┬─────────────────────────────┘
                            │ useStore() read / actions write
┌───────────────────────────▼─────────────────────────────┐
│  State Layer — state/store.ts (Zustand)                 │
│  Single global store: balance, txs, rank, notifications │
└───────────────────────────┬─────────────────────────────┘
                            │ calls pure functions
┌───────────────────────────▼─────────────────────────────┐
│  Logic Layer — lib/                                     │
│  pulse.ts (status math), lumen/engine.ts (Q&A rules)    │
└───────────────────────────┬─────────────────────────────┘
                            │ seeded from
┌───────────────────────────▼─────────────────────────────┐
│  Data Layer — state/seed.ts, rank.ts, partners.ts       │
│  Static demo profile + domain types in state/types.ts   │
└─────────────────────────────────────────────────────────┘
```

### Global overlays (not screens)
Mounted above the navigator in `RootNavigator.tsx`:
- **`PulseNotificationToast`** — branded in-app alert after Activity purchases
- **`LumenSheet`** — bottom-sheet financial interpreter

### Navigation
- **One native stack** (`React Navigation 7`), Home is the hub
- Routes typed in `src/navigation/types.ts` (`AppStackParamList`)
- No bottom tabs in the live demo (types exist but tabs were removed)

### Path aliases
`@/` → `src/` (configured in `tsconfig.json`)

---

## Three Product Layers (How We Talk About the App)

| Layer | What it is | Examples |
|-------|------------|----------|
| **Layer 1 — Card Controls** | Real banking primitives | Balance, pay now, due dates, Pay in Parts |
| **Layer 2 — Pulse Interpretation** | Behavior → meaning | Pulse status, Purchase Impact, Lumen, notifications |
| **Layer 3 — Identity & Rewards** | Motivation loop | Gold Rank, points, partner boosts, weekly recap |

**Data flow:** User action → Zustand mutation → `derive()` calls `lib/pulse.ts` → UI re-renders. Pulse math is never hardcoded in UI copy.

---

## Demo Profile (Memorize These Numbers)

| Field | Value |
|-------|-------|
| User | Joseph Hudak |
| Credit limit | $2,500 |
| Balance | ~$267 |
| Utilization | ~11% |
| Pulse status (start) | **Strong** |
| Rank | **Gold** (72% to Platinum) |
| Reward multiplier | **1.8x** |
| Partner cashback (Gold) | **3%** |
| Pulse Points | 1,240 |
| On-time streak | 14 months |
| Due date | July 28 |
| Statement close | July 12 |

---

## Core Concepts (Explain Like a Product Person)

### Pulse Status
One honest answer derived from utilization + behavioral flags:
- **Strong** — util < 30%, no risk flags
- **Steady** — util 30–50% or slightly above pace
- **Caution** — util 50–90% or category over pace
- **At Risk** — util > 90%, over limit, missed payment, repeated risk spend

Source of truth: `src/lib/pulse.ts` → `computePulse()`

### Swipe Classes (Purchase Impact)
Every purchase gets a classification:
| Class | Meaning | Color |
|-------|---------|-------|
| **Smart** | Planned, essential (e.g. textbooks) | Green |
| **Neutral** | Fine, on pace (e.g. UConn gameday) | Blue |
| **Stretch** | Category pace building (e.g. 3rd DoorDash) | Yellow |
| **Risk** | Large unplanned spend | Red |

### Rank System
Progression ladder: Starter → Stable → Reliable → **Gold** → Platinum → Elite  
Earned through behavior (on-time payments, low utilization, streaks) — not just spend.  
Gold unlocks 3% partner cashback + priority offers.

### Lumen
Contextual financial interpreter — **not open-ended AI advice**.
- Chip-first suggested questions per screen
- Answers from current app state snapshot
- Keyword matching for optional free text
- Always shows: *"Educational guidance only. Not financial advice."*

### Pay in Parts
Responsible repayment planning — **not BNPL**. Shows honest utilization previews before you commit.

### Two Notification Experiences (Important!)
| Source | What happens |
|--------|--------------|
| **Activity simulator** | Branded in-app `PulseNotificationToast` (product experience) |
| **Wallet Demo** | Real iOS local notification via `expo-notifications` (POC) |

Both deep-link to **Purchase Impact** for that transaction.

---

## Seed Activity (What’s Pre-Loaded on Start)

| Merchant | Swipe | Story |
|----------|-------|-------|
| UConn Gameday | Neutral | Husky ticket + pretzel & soda · Entertainment |
| Campus Bookstore | Smart | Planned textbook purchase |
| DoorDash | Stretch | Delivery above weekly pace |
| Amazon | Risk | Unplanned purchase to watch |
| Spotify | — | Background subscription |
| Statement Payment | — | On-time payment |

Tap any Smart / Stretch / Risk row → full **Purchase Impact** screen.

---

## Recommended Demo Script (~5 min)

1. **Home** — Strong Pulse, Gold rank, metric widgets, card, pay CTA  
2. **Activity** — Show pre-loaded transaction mix; tap DoorDash (Stretch) → Purchase Impact  
3. **Simulate UConn Gameday** — Branded toast → tap → Neutral impact, still Strong  
4. **Lumen** — Open from Home or Impact; ask a chip question ("What should I pay today?")  
5. **Rank** — Progression hero, scorecards, next-rank requirements, View All Ranks → Ladder  
6. **Pay in Parts** — Split a payment, show utilization preview  
7. **Rewards** — Points, multiplier, partner boosts  

**Before each demo:** Activity → **Reset** (restores seed state).

---

## Screen Map

| Screen | File | Entry point |
|--------|------|-------------|
| Home | `HomeScreen.tsx` | App start |
| Activity | `ActivityScreen.tsx` | Home quick action |
| Purchase Impact | `PurchaseImpactScreen.tsx` | Tap transaction / notification |
| Wallet Demo | `WalletDemoScreen.tsx` | Activity CTA |
| Rank Detail | `RankDetailScreen.tsx` | Home rank card |
| Rank Ladder | `RankLadderScreen.tsx` | Rank → View All Ranks |
| Pay in Parts | `PayInPartsScreen.tsx` | Home pay actions |
| Pulse Insights | `PulseInsightsScreen.tsx` | Home |
| Rewards | `RewardsScreen.tsx` | Home |
| Partner Detail | `PartnerDetailScreen.tsx` | Rewards |
| Weekly Recap | `WeeklyRecapScreen.tsx` | Home |
| Landing | `LandingScreen.tsx` | Optional (`EXPO_PUBLIC_PREVIEW_LANDING=1`) |

**Built but not wired:** None — unused legacy screens removed in cleanup pass.

---

## Key Files Cheat Sheet

| If they ask about… | Point here |
|--------------------|------------|
| Global state | `src/state/store.ts` |
| Demo transactions | `src/state/seed.ts` |
| Pulse math | `src/lib/pulse.ts` |
| Lumen logic | `src/lib/lumen/engine.ts` |
| Rank definitions | `src/state/rank.ts` |
| Navigation | `src/navigation/RootNavigator.tsx` + `types.ts` |
| Purchase simulator | `addDemoPurchase()` in `store.ts` |
| Types / domain model | `src/state/types.ts` |
| Design tokens | `src/theme/index.ts` |
| App entry + notifications | `App.tsx` |

---

## Purchase Simulator Flow (Technical Walkthrough)

When you tap **UConn Gameday** in Activity:

1. `ActivityScreen` → `addDemoPurchase('uconn')`
2. Store reads `PURCHASES.uconn` catalog entry
3. Updates `currentBalance`, behavioral counters
4. `derive()` → `computePulse()` + `recommendedPayment()`
5. Builds `Transaction` + `PurchaseImpact` object
6. Sets `activeToast` → toast animates in
7. Fires haptic (`expo-haptics`) based on swipe severity
8. Tap toast → `navigation.navigate('PurchaseImpact', { transactionId })`

**No network call. Entire loop is client-side.**

---

# Potential Questions & Answers

## Product & Business

### "What problem does Pulse solve?"
Traditional banking apps show numbers but don't interpret them. Students get a credit card with no guidance on what purchases *mean*. Pulse gives one confidence signal (Pulse status) and explains spending at the moment it happens.

### "How is this different from MySynchrony?"
MySynchrony = account management (pay bill, view statement). Pulse = experience layer (interpret behavior, educate, motivate). They complement each other; Pulse doesn't replace core banking.

### "Why students specifically?"
First credit relationship is formative. Synchrony already has student card products — Pulse is the engagement layer that builds lifetime habits and partner spend.

### "Is this financial advice?"
No. Lumen and all copy are **educational guidance**. We never guarantee credit score increases, apartment approval, or unlimited rewards.

### "Why gamification / ranks?"
Rank is proof of progress, not the reward itself. The real reward is what rank unlocks (partner cashback, boosts). Think Duolingo leagues or Apple Fitness rings — progress creates engagement without encouraging reckless spending.

### "What's Apartment Ready?"
A habit-based milestone showing progress toward financial readiness — **not** a guarantee of rental approval.

---

## Technical Architecture

### "What's the tech stack?"
Expo 54, React Native 0.81, TypeScript, Zustand, React Navigation 7, Reanimated 4, react-native-svg, expo-haptics, expo-notifications.

### "Is there a backend?"
**No.** All data is in-memory Zustand state. Resets on app restart. `resetDemo()` restores seed data without restarting.

### "Why Zustand instead of Redux?"
Lightweight, minimal boilerplate, great TypeScript selectors. Perfect for a demo app with one global store.

### "How is state managed?"
One Zustand store (`store.ts`) holds profile, transactions, derived Pulse fields, rank, points, notifications, Lumen context. Screens subscribe with `useStore((s) => s.field)`.

### "How do you keep UI consistent with the math?"
Pulse status and recommended payment are **always derived** via `derive()` → `lib/pulse.ts`. UI never invents its own status. If balance changes, Pulse recalculates automatically.

### "Is navigation type-safe?"
Yes. `AppStackParamList` defines every route and params. `navigation.navigate('PurchaseImpact', { transactionId })` is compile-time checked.

### "What's the folder structure?"
`src/screens/` (pages), `src/components/` (reusable UI), `src/state/` (store + seeds + types), `src/lib/` (pure business logic), `src/navigation/`, `src/theme/`.

---

## Pulse Engine

### "How is Pulse status calculated?"
```text
util = balance / creditLimit

At Risk  → over limit, util > 90%, missed payment, 2+ risk purchases
Caution  → util 50–90% OR category meaningfully over pace
Steady   → util 30–50% OR slightly above pace
Strong   → util < 30%, positive available, no flags
```
See `computePulse()` in `src/lib/pulse.ts`.

### "What are behavioral flags?"
Beyond raw utilization: delivery count, night-out count, risk purchase count, missed payment. These nudge Strong → Steady → Caution without requiring extreme utilization.

### "What's recommended payment?"
Computed from utilization thresholds — not hardcoded. Tells user how much to pay to move toward a safer zone before due date.

---

## Lumen / AI

### "Is Lumen AI?"
**Not generative AI in this demo.** It's a local structured engine (`lib/lumen/engine.ts`) that:
- Takes a read-only snapshot of app state
- Matches question chips / keywords to templates
- Returns calm, constrained explanations

### "How would Lumen work in production?"
Same snapshot pattern, but backend could use a **constrained LLM** with guardrails — no investment/tax/legal advice, no shame language, numbers must match Pulse engine output.

### "Can Lumen hallucinate balances?"
Not in the demo — every number comes from the same store snapshot as the rest of the app.

---

## Notifications & Haptics

### "Why two notification systems?"
- **In-app toast** = the product experience we want to ship (on-brand, tappable, opens Purchase Impact)
- **Wallet Demo iOS notification** = proof-of-concept for "real phone buzzes when you tap to pay"

### "How do notification taps deep-link?"
`App.tsx` listens for `expo-notifications` response → reads `data.transactionId` → `navigate('PurchaseImpact', ...)`.

### "What do haptics do?"
Light tap for Neutral/Smart, medium for Stretch, warning for Risk — reinforces swipe severity without being gimmicky.

---

## Rank & Rewards

### "How do ranks work?"
Six tiers from Starter to Elite. Demo user is **Gold** at 72% progress to Platinum. Multiplier at Gold = **1.8x** Pulse Points.

### "What unlocks at each rank?"
Cashback % increases, partner perks unlock (Amazon, Newegg, Sun Country, etc.). See `src/state/rank.ts`.

### "Are partner boosts real?"
Static demo catalog. Some marked as demo merchants (e.g. DoorDash). Real product would sync from Synchrony partner API.

---

## Demo & Limitations (Be Honest)

### "What's mocked?"
Everything: identity, balance, transactions, credit score, payments, purchases, Lumen, partner URLs.

### "What's built but not shown?"
Nothing significant — legacy onboarding, Grow, Me, and WhatIf screens were removed during cleanup. The demo path is fully wired.

### "Does data persist?"
No. App restart = fresh seed. Use **Reset** in Activity between demos.

### "Does it work offline?"
Yes — fully offline for demo purposes.

### "Android?"
Runs on Expo Go Android, but Wallet Demo local notifications are primarily demoed on iOS.

---

## Scaling to Production (If They Ask "What's Next?")

1. **API layer** — Replace seed data with MySynchrony / card processor APIs
2. **Auth** — Real user sessions, secure token storage
3. **Persistence** — AsyncStorage or server sync for offline cache
4. **Push notifications** — Server-driven purchase events (not local scheduling)
5. **Lumen** — Constrained LLM backend with same snapshot contract
6. **Re-enable onboarding** — Welcome → Ritual → Reveal → First Win

---

## Tricky Questions — Good Answers

### "Why no backend? Isn't that lazy?"
For a hackathon, we prioritized **product UX and interpretation logic** over infrastructure. The architecture is deliberately structured so real APIs plug into the same store actions — `addDemoPurchase` becomes `onPurchaseWebhook`, `derive()` stays the same.

### "How do you prevent Lumen from giving bad advice?"
Rule-based engine with hard guardrails: no legal/tax/investment advice, no shame, no "spend more to earn points," disclaimer on every session. Production would add LLM constraints + human-reviewed templates.

### "How is this different from Credit Karma / Mint?"
Those are retrospective dashboards. Pulse is **moment-of-spend** interpretation tied to a Synchrony card — Purchase Impact fires when you swipe, not 30 days later on a statement.

### "Could utilization math be wrong?"
It's simplified demo math from mock balance/limit — not bureau data. Production would use real statement balances and posting dates.

### "Why React Native vs native Swift/Kotlin?"
Cross-platform speed for hackathon, Expo for rapid iteration, one codebase for iOS demo + future Android. Synchrony could ship native modules for Wallet tap-to-pay where needed.

### "How do you test this?"
TypeScript strict mode (`npm run typecheck`), manual demo script, Reset button for deterministic state. No automated test suite in hackathon scope.

---

## Commands You'll Need

```bash
npx expo start              # Start dev server
npm run typecheck           # TypeScript check
npm run ios                 # iOS simulator
npm run ios:landing         # Landing page preview mode
npm run ios:message-demo    # iMessage demo mode
```

---

## One-Liners to Close Strong

**Product:**  
> "Pulse doesn't teach credit like a textbook — it interprets credit like a coach, at the moment you actually spend."

**Technical:**  
> "Typed React Native screens on top of a Zustand store, with pure Pulse logic separated so the UI can never contradict the math."

**Honest scope:**  
> "Everything you see is simulated locally — we built the experience layer and structured it so real Synchrony data drops in without rewriting the product."

---

## Related Docs

| Doc | Use for |
|-----|---------|
| [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md) | Architecture diagrams |
| [IMPLEMENTATION.md](./IMPLEMENTATION.md) | Deep technical dive |
| [BUSINESS.md](./BUSINESS.md) | Vision and differentiation |
| [KNOWN_LIMITATIONS.md](./KNOWN_LIMITATIONS.md) | Honest tradeoffs |
| [SETUP.md](./SETUP.md) | Install and run |

---

*Last updated for demo prep — UConn gameday seed, Rank progression redesign, Home header polish.*
