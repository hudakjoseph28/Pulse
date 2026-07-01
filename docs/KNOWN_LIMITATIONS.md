# Known Limitations

Honest documentation of tradeoffs, shortcuts, and unfinished work. Professional teams document what they chose not to build.

---

## Hackathon Scope

This is a **demonstration application**, not a production financial product. Judges should evaluate product thinking, UX, and technical execution — not production readiness.

---

## Mocked Services

| Area | Current state |
|------|---------------|
| **All account data** | In-memory Zustand; resets on app restart |
| **User identity** | Hardcoded Joseph Hudak; no auth |
| **Credit score** | Static seed value with illustrative forecast |
| **Payments** | Simulated; no payment processor |
| **Partner boosts** | Static catalog; some marked example/demo |
| **Lumen** | Local rule engine; not a live LLM |
| **Purchases** | Demo simulator only; not real card network |

---

## Unfinished / Unwired Features

| Feature | Status |
|---------|--------|
| **Onboarding flow** | Built (`OnboardingStack` + 4 screens); disabled in `RootNavigator` |
| **Grow screen** | Built; not in navigation |
| **Me / Profile screen** | Built; not in navigation |
| **WhatIf simulator** | Registered in stack; no `navigate('WhatIf')` entry point |
| **Bottom tab navigation** | Removed (was replaced by Home hub); types remain in `navigation/types.ts` |
| **Celebration modal** | Was never mounted; component removed in cleanup |
| **Legacy gamification UI** | Challenges, XP, achievements in store; no active UI |

---

## Assumptions

- Demo presenter runs on iOS Simulator or device with notifications permission granted
- Wallet Demo iOS local notification requires physical device or simulator with notification support
- `localhost:3456` marketing site requires separate `website/` server for Learn more link
- Single demo profile; no multi-user support
- US-centric copy, currency, and student context
- English only

---

## Pulse Engine Caveats

- Utilization and Pulse status are computed from mock balance — not bureau data
- Recommended payment is educational guidance, not a payment obligation
- Category pace counters are simplified (delivery/night-out/risk counts)
- At Risk escalation depends on demo flags; edge cases should be verified before live demo

---

## Lumen Limitations

- Not generative AI — keyword matching + structured templates
- Cannot answer arbitrary financial questions reliably
- Includes educational disclaimer; not financial, legal, or tax advice
- No conversation memory across sessions (in-memory per sheet open)

---

## Safe Language Constraints (Intentional)

The product does **not** claim:

- Guaranteed credit approval or score increases
- Guaranteed apartment or rental approval
- Unlimited or guaranteed rewards
- Financial, investment, tax, or legal advice
- Automatic upgrade to Plus/Premier products

Copy uses: *"may support"*, *"build toward"*, *"based on current app state"*, *"educational guidance only"*.

---

## Technical Shortcuts

| Shortcut | Risk | Mitigation |
|----------|------|------------|
| Monolithic Zustand store | Harder to scale | Fine for demo; split if productionizing |
| No automated tests | Regressions manual | `npm run typecheck` + demo script |
| `ios/` committed with Pods | Large repo | Documented in SETUP; prebuild alternative |
| `@react-navigation/bottom-tabs` in package.json | Unused dep | Left for potential tab restore; safe to remove |
| Legacy store fields (xp, challenges) | Dead weight | Preserved to avoid store refactor risk |
| `tapPulseRing` no-op | Dead action | Harmless; was daily check-in hook |

---

## Platform Gaps

- **Android** — less tested than iOS for Wallet Demo notifications
- **Web** — `expo start --web` runs but haptics/notifications limited
- **Accessibility** — basic labels; not full a11y audit
- **Offline** — works by default (no network needed except Learn more URL)

---

## Future Improvements

### Product

- Re-enable onboarding with name personalization
- Wire WhatIf from Home long-press or Insights
- Restore Grow/Me as tabs or stack screens
- Real MySynchrony SSO integration
- Production notification pipeline for real transactions

### Engineering

- Extract Pulse engine unit tests
- Split Zustand into domain slices
- Remove legacy store fields after UI audit
- Add E2E tests (Detox / Maestro)
- Environment-based config for staging/production APIs
- Constrained LLM backend for Lumen with guardrails

### Design

- Full accessibility pass
- Android-specific notification styling
- Screenshot / device frame assets for marketing

---

## What We Deliberately Did Not Change (Cleanup Pass)

To preserve working demo behavior:

- `store.ts` legacy fields and seed imports
- Onboarding screens and `OnboardingStack.tsx`
- `GrowScreen.tsx`, `MeScreen.tsx`, `WhatIfScreen.tsx`
- `state/challenges.ts`, `state/lumen.ts`, `state/levels.ts`
- Commented onboarding gate in `RootNavigator.tsx`
- `@react-navigation/bottom-tabs` dependency

See cleanup summary in project README or final review notes.
