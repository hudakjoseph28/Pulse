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

## Removed Legacy Code (Cleanup)

The following were built early in the hackathon but removed to keep the demo codebase lean:

- Onboarding flow (4 screens + stack navigator)
- Grow, Me, and WhatIf screens
- Legacy gamification (XP, achievements, challenges, PulseRing)
- Unused `@react-navigation/bottom-tabs` dependency

The active demo path is fully wired through Home and its stack screens.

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

## Future Roadmap

- Re-enable onboarding flow
- Connect to real Synchrony / MySynchrony APIs
- Production Lumen with constrained LLM backend
- Push notifications via server for real purchase events
- Android Wallet integration
