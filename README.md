# Pulse by Synchrony

**The first credit card experience that explains itself.**

A student-first mobile companion that helps first-time cardholders understand purchases, payments, utilization, and rewards — powered by Synchrony.

> MySynchrony manages the account. **Pulse interprets the behavior.**

---

## Problem

Every student gets a credit card. Almost nobody gets taught how to use one.

Traditional banking apps show balance, APR, and minimum payment. They never answer:

> *"What does this purchase actually mean?"*

Students don't need more numbers. They need **confidence**.

---

## Solution

Pulse turns everyday spending into understandable moments:

- **Pulse Status** — one honest answer: Strong, Steady, Caution, or At Risk
- **Purchase Impact** — explains every swipe at the moment of spending
- **Lumen** — contextual financial interpreter (not a generic AI chatbot)
- **Pay in Parts** — responsible repayment planning
- **Gold Rank & Partner Boosts** — rewards tied to real habits
- **Insights & Weekly Recap** — calm summaries and next steps

---

## Key Features

| Feature | Description |
|---------|-------------|
| Credit Command Center | Home screen with balance, pay actions, Pulse status |
| Wallet Demo | Tap-to-pay purchase simulator with notifications |
| Purchase Impact | Per-transaction education with swipe classification |
| Lumen | Chip-first contextual explanations |
| Pay in Parts | Split repayment with honest utilization previews |
| Rank System | Starter → Gold → Elite earned through behavior |
| Synchrony Partner Boosts | Points redeemable across partner ecosystem |
| Apartment Ready | Habit-based milestone progress |

---

## Screenshots

| | |
|---|---|
| ![Home — Strong Pulse, Gold card, pay actions](./screenshots/home.png) | **Home** — Credit Command Center |
| ![Activity — purchase notification](./screenshots/activity-notification.png) | **Activity** — Stretch notification + transaction history |
| ![Rank Detail — Gold Rank, streaks](./screenshots/rank-detail.png) | **Rank** — Identity and reward power |
| ![Pulse Insights — score, spending mix](./screenshots/pulse-insights.png) | **Insights** — Score ring, forecast, spending mix |
| ![Weekly Recap — week in credit](./screenshots/weekly-recap.png) | **Weekly Recap** — What went well, what to watch |

---

## Tech Stack

- **Expo 54** + React Native + TypeScript
- **Zustand** — global state
- **React Navigation** — native stack
- **Reanimated** + **SVG** — animations and charts
- **expo-haptics** + **expo-notifications** — tactile and local notification demo
- **Local Lumen engine** — no external AI API

No backend. All demo data is in-memory.

---

## Folder Structure

```
├── App.tsx                 # Root: providers, notification routing
├── docs/                   # Project documentation
├── website/                # Marketing landing page
├── screenshots/            # README screenshots
├── src/
│   ├── components/         # CardArt, LumenSheet, charts, layout
│   ├── config/             # Website URL
│   ├── lib/                # Pulse engine, Lumen, haptics, format
│   ├── navigation/         # RootNavigator, types
│   ├── screens/            # Feature screens
│   ├── state/              # Zustand store, seeds, types
│   └── theme/              # SYF design tokens
```

---

## Quick Start

```bash
git clone https://github.com/hudakjoseph28/Pulse.git
cd Pulse
./setup.sh
npx expo start
```

Install **Expo Go** on your phone and scan the QR code.

See **[docs/SETUP.md](./docs/SETUP.md)** for full instructions, environment variables, and troubleshooting.

---

## Documentation

| Document | Description |
|----------|-------------|
| [docs/PROJECT_OVERVIEW.md](./docs/PROJECT_OVERVIEW.md) | Architecture, features, data flow |
| [docs/BUSINESS.md](./docs/BUSINESS.md) | Vision, audience, differentiation |
| [docs/IMPLEMENTATION.md](./docs/IMPLEMENTATION.md) | Technical deep dive + diagrams |
| [docs/KNOWN_LIMITATIONS.md](./docs/KNOWN_LIMITATIONS.md) | Honest tradeoffs |
| [docs/SETUP.md](./docs/SETUP.md) | Install and run |

---

## Demo Flow

1. **Home** — Strong Pulse, Gold Rank, pay actions
2. **Wallet Demo** — Coffee purchase → notification → Purchase Impact
3. **Night Out** — Stretch swipe → Lumen explanation
4. **Pay in Parts** — Split into 3 → apply plan
5. **Rewards** — Points, multiplier, partner boosts

Reset demo from **Activity** before each presentation.

---

## Future Roadmap

- Re-enable onboarding (Welcome → Ritual → Reveal → First Win)
- Wire Grow, Me, and WhatIf screens
- MySynchrony integration and real account data
- Production Lumen with constrained LLM backend
- Server-driven purchase notifications

---

## License

MIT
