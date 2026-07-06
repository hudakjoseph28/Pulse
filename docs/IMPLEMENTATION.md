# Pulse by Synchrony — Implementation Guide

Technical documentation for engineers reviewing or extending the codebase.

---

## Architecture Decisions

| Decision | Rationale |
|----------|-----------|
| **Expo + React Native** | Fast cross-platform demo, native haptics and notifications |
| **Single Zustand store** | Demo scope; one source of truth for Pulse math consistency |
| **Local Lumen engine** | No API dependency; deterministic demo; safe constrained responses |
| **Native stack only** | Home-as-hub simpler than tabs for hackathon narrative |
| **Onboarding disabled** | Demo boots to Joseph Hudak profile instantly |
| **Pulse logic in `lib/pulse.ts`** | Separates business rules from UI; testable thresholds |
| **Global overlays** | Toast + Lumen sheet above stack — accessible from any screen |

---

## Component Hierarchy

```
App.tsx
└── RootNavigator
    ├── AppStack (screens)
    │   ├── HomeScreen
    │   │   ├── HomeHeader / StatusMetrics
    │   │   ├── CardArt
    │   │   ├── RankEmblem
    │   │   └── QuickAction (inline)
    │   ├── ActivityScreen
    │   ├── PurchaseImpactScreen
    │   │   └── LumenButton
    │   ├── PayInPartsScreen
    │   ├── WalletDemoScreen
    │   ├── RankDetailScreen
    │   │   ├── RankJourney
    │   │   └── Scorecard
    │   ├── RankLadderScreen
    │   ├── PulseInsightsScreen
    │   │   ├── CircularProgress
    │   │   ├── DonutChart
    │   │   └── TrendLine
    │   ├── RewardsScreen
    │   ├── PartnerDetailScreen
    │   ├── WeeklyRecapScreen
    │   └── LandingScreen (optional entry via env flag)
    ├── PulseNotificationToast (global)
    └── LumenSheet (global)
```

### Shared layout components

- **`ScreenContainer`** — dark gradient backdrop, Synchrony watermark, scroll
- **`ScreenHeader`** — kicker + title pattern
- **`CardArt`** — 3D flip card with haptics
- **`SynchronyMark` / `SyfBarMark`** — brand marks

---

## Navigation Flow

```mermaid
graph TD
    Launch[App Launch] --> Home[Home]
    Home -->|Pay in Parts| PIP[Pay in Parts Modal]
    Home -->|Wallet Demo| WD[Wallet Demo Modal]
    Home -->|Quick Actions| Activity[Activity]
    Home -->|Quick Actions| Insights[Pulse Insights]
    Home -->|Quick Actions| Rewards[Rewards]
    Home -->|Quick Actions| Recap[Weekly Recap]
    Home -->|Rank Card| Rank[Rank Detail]
    Rank --> Ladder[Rank Ladder]
    Activity -->|Simulate Purchase| PI[Purchase Impact]
    WD -->|Confirm Purchase| Notif[Notification]
    Notif --> PI
    PI -->|Ask Lumen| Lumen[Lumen Sheet]
    PI --> PIP
    Rewards --> Partner[Partner Detail]
    PIP -->|Apply Plan| Home
```

### Modal vs. push

| Screen | Presentation |
|--------|----------------|
| Pay in Parts | Modal, slide from bottom |
| Wallet Demo | Modal, slide from bottom |
| All others | Push, slide from right |

### Deep linking

`App.tsx` listens for notification taps and routes to `PurchaseImpact` via `lib/navigation.ts` ref.

---

## Data Flow

```mermaid
sequenceDiagram
    participant User
    participant Screen
    participant Store as Zustand Store
    participant Pulse as lib/pulse.ts
    participant Lumen as lumen/engine.ts

    User->>Screen: Confirm purchase
    Screen->>Store: addDemoPurchase()
    Store->>Store: Update balance, pace counters
    Store->>Pulse: computePulse(), recommendedPayment()
    Pulse-->>Store: status, detail, payment
    Store->>Store: Attach PurchaseImpact to transaction
    Store-->>Screen: Re-render + activeToast
    User->>Screen: Ask Lumen
    Screen->>Store: openLumen({ surface, transactionId })
    Store-->>LumenSheet: lumenContext
    Lumen->>Lumen: explainPurchaseImpact(state)
    Lumen-->>LumenSheet: response + follow-up chips
```

### Purchase simulation pipeline

1. User selects demo purchase (Activity or Wallet Demo)
2. `addDemoPurchase(kind, source)` runs in store
3. Balance, utilization, category pace counters update
4. `computePulse()` derives status from utilization + flags
5. `PurchaseImpact` object attached to transaction
6. Pulse Points earned (base × rank multiplier)
7. Haptic feedback by swipe class
8. Notification: in-app toast (Activity) or iOS local (Wallet Demo)

---

## Pulse Engine (`lib/pulse.ts`)

Authoritative rules — UI must match.

| Status | Primary conditions |
|--------|-------------------|
| **Strong** | Util &lt; 30%, positive available, no risk flags |
| **Steady** | Util 30–50% or slightly above pace |
| **Caution** | Util 50–90% or categories over pace |
| **At Risk** | Util &gt; 90%, over limit, missed payment, repeated risk |

```mermaid
flowchart TD
    Start[Balance + Flags] --> OverLimit{Over limit or util > 90%?}
    OverLimit -->|Yes| AtRisk[At Risk]
    OverLimit -->|No| High{Util >= 50%?}
    High -->|Yes| Caution[Caution]
    High -->|No| Mid{Util >= 30% or pace flag?}
    Mid -->|Yes| Steady[Steady]
    Mid -->|No| Strong[Strong]
```

Recommended payment: `max(0, balance - targetUtil × limit)` for threshold targets.

---

## Lumen Interaction Flow

```mermaid
flowchart LR
    Entry[User taps Ask Lumen] --> Context[openLumen with surface + ids]
    Context --> Chips[Suggested question chips]
    Chips --> Engine[engine.ts handler]
    Engine --> Response[Short response card]
    Response --> FollowUp[Follow-up chips]
    FollowUp -->|Build plan| PIP[Navigate Pay in Parts]
    FollowUp -->|Done| Close[closeLumen]
```

### Engine functions

| Function | Surface |
|----------|---------|
| `explainPulse` | Home |
| `explainPurchaseImpact` | Purchase Impact |
| `buildPaymentPlan` | Pay in Parts |
| `explainRank` | Rank Detail |
| `explainRewards` | Rewards |
| `explainApartmentReady` | Insights context |
| `explainUtilization` | Cross-surface |

Optional keyword matcher for free-text — secondary to chips.

---

## Purchase Analysis Flow

```mermaid
flowchart TD
    Swipe[User swipes / confirms purchase] --> Classify[Classify: Smart / Neutral / Stretch / Risk]
    Classify --> Math[Update balance & utilization]
    Math --> Pulse[Recompute Pulse status]
    Pulse --> Impact[Build PurchaseImpact object]
    Impact --> Notify[Fire notification]
    Notify --> Screen[Purchase Impact screen]
    Screen --> Action{Swipe class}
    Action -->|Stretch/Risk| Corrective[Corrective action card]
    Action -->|Smart/Neutral| Calm[Calm confirmation card]
    Corrective --> PIP[Pay in Parts CTA]
```

Swipe classes consider purchase kind, utilization delta, and category pace counters (`deliveryCount`, `nightOutCount`, `riskCount`).

---

## Payment Flow

```mermaid
flowchart TD
    Entry[Pay Now or Pay in Parts] --> PayNow{Pay Now?}
    PayNow -->|Yes| Immediate[payNow amount]
    PayNow -->|No| Plans[Show plan previews]
    Plans --> Select[User selects plan]
    Select --> Preview[payPlanPreviews from real math]
    Preview --> Apply[applyPayPlan]
    Immediate --> Update[Reduce balance]
    Apply --> Update
    Update --> Pulse[Recompute Pulse]
    Pulse --> Home[Return to stronger state]
```

Pay in Parts plans: full balance, minimum, half/half, split 3, custom stepper.

---

## State Management

**File:** `src/state/store.ts`

### Seed data sources

| File | Provides |
|------|----------|
| `seed.ts` | Transactions |
| `companion.ts` | Credit health, habits, spending mix, today insight |
| `rank.ts` | Payment history, rank multipliers, ladder metadata |
| `partners.ts` | Partner boosts, redemption target |

### Key selectors (computed in store)

- `available()` — limit minus balance
- `utilizationPct()` — rounded percentage
- `payPlanPreviews()` — per-plan impact previews

---

## Reusable Component Strategy

| Pattern | Components |
|---------|------------|
| Layout | `ScreenContainer`, `ScreenHeader` |
| Data viz | `CircularProgress`, `DonutChart`, `TrendLine`, `RankEmblem` |
| Brand | `CardArt`, `SynchronyMark`, `SyfBarMark` |
| Interpreter | `LumenSheet`, `LumenButton` |
| Feedback | `PulseNotificationToast`, `lib/haptics` |

New screens should use `ScreenContainer` + `ScreenHeader` and read from Zustand — not local mock state.

---

## Feature Breakdown by Layer

### Layer 1 — Card controls

- Home balance block, pay row, statement metadata
- `payNow`, `applyPayPlan`, `scheduledPayments`

### Layer 2 — Interpretation

- `pulseStatus`, `pulseDetail`, `recommendedPaymentReason`
- `PurchaseImpactScreen`, `PulseNotificationToast`
- `LumenSheet` + `lib/lumen/engine.ts`

### Layer 3 — Identity & rewards

- `currentRank`, streaks, `pulsePoints`, `partnerBoosts`
- `RankDetailScreen`, `RewardsScreen`, `WeeklyRecapScreen`
- `apartmentReadyProgress` in Insights

---

## API Flow

**No remote API.** All flows terminate in Zustand + local libs.

External links only:

- `PULSE_WEBSITE_URL` — Learn more on Home
- Partner URLs in `partners.ts` — `Linking.openURL`

---

## Type System

Central types in `src/state/types.ts`:

- `Transaction`, `PurchaseImpact`, `SwipeClass`, `PulseStatus`
- `RankLevel`, `PartnerBoost`, `PayPlanId`, `LumenContext`
- Navigation param lists in `src/navigation/types.ts`

---

## Testing & Verification

```bash
npm run typecheck   # TypeScript — no emit
npx expo start      # Manual smoke test
```

**Smoke test checklist:**

1. Home renders Strong Pulse with consistent math
2. Wallet Demo → notification → Purchase Impact
3. Activity purchase → in-app toast
4. Pay in Parts → balance updates
5. Lumen opens with contextual chips
6. Reset demo restores default state

---

## Extension Points

| To add… | Start here |
|---------|------------|
| New screen | `navigation/types.ts` + `RootNavigator.tsx` |
| New purchase type | `store.ts` `addDemoPurchase` + demo catalog |
| New Lumen question | `lib/lumen/engine.ts` + `LumenSheet` chips |
| New partner | `state/partners.ts` |
| Real API | Replace store actions with async fetch + optimistic UI |
