<p align="center">
  <img src="docs/images/hero.jpg" alt="Pulse hero: The first credit card experience that explains itself. Three iPhone screens show Strong Pulse on Home, Gold Rank progression, and a UConn Gameday purchase toast." width="100%">
</p>

<h1 align="center">Pulse</h1>

<p align="center"><strong>The first credit card experience that explains itself.</strong></p>

<p align="center">
  <img src="https://img.shields.io/badge/Expo-54-000020?logo=expo&logoColor=white" alt="Expo 54">
  <img src="https://img.shields.io/badge/React%20Native-0.81-61DAFB?logo=react&logoColor=black" alt="React Native 0.81">
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white" alt="TypeScript 5.9">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license"></a>
</p>

<p align="center">
  <a href="https://github.com/hudakjoseph28/Pulse/tree/joseph"><b>Repository</b></a> ·
  <a href="docs/SETUP.md"><b>Setup</b></a> ·
  <a href="docs/DEMO_QA.md"><b>Demo Q&amp;A</b></a> ·
  <a href="docs/PROJECT_OVERVIEW.md"><b>Overview</b></a> ·
  <a href="docs/IMPLEMENTATION.md"><b>Implementation</b></a> ·
  <a href="messageDemo/README.md"><b>Message demo</b></a>
</p>

Pulse is a student-first mobile companion for first-time cardholders. It sits on top of a Synchrony-style account and turns purchases, payments, utilization, and rewards into plain-language moments. **MySynchrony manages the account. Pulse interprets the behavior.**

This is a **demonstration app**, not a production financial product. All account data is simulated in memory and resets when the app restarts. There is no backend and no public production deploy. The default demo boots into a mock profile named Joseph Hudak, seeded as a UConn student with a Strong Pulse and Gold Rank.

The product work lives on the [`joseph`](https://github.com/hudakjoseph28/Pulse/tree/joseph) branch.

## What it does

- **Pulse Status** — one honest label computed from utilization and spending pace: Strong, Steady, Caution, or At Risk. The redesigned Home header leads with that status, a short confidence line, and metrics for next reward, utilization, and the next payment.
- **Credit Command Center** — Home shows the seeded demo balance ($267.30 of a $2,500 limit, 11% utilization), minimum due, statement and due dates, and Pay Now / Pay in Parts / Schedule.
- **Purchase Impact** — each swipe is classified Smart, Neutral, Stretch, or Risk, with before-and-after Pulse, utilization change, and a next step.
- **Wallet Demo and Activity simulator** — one-tap demo purchases, including **UConn Gameday** ($31.50, Neutral: ticket + pretzel & soda). After a purchase, the app resets the stack to Home and shows a branded toast so Activity or a modal does not linger.
- **Lumen** — a local, chip-first interpreter (keyword matching and templates, not a live LLM) that explains the current screen. It is not financial, legal, or tax advice.
- **Pay in Parts** — preview repayment plans (full, minimum, half-and-half, split into 3, custom) and see the utilization effect before applying. Payments are simulated. This is repayment planning, not buy-now-pay-later.
- **Rank ladder** — Starter → Stable → Reliable → Gold → Platinum → Elite. The demo starts at Gold (1.8× Pulse Points, 3% partner cashback, 72% to Platinum). Rank Detail has a scorecard and a **View All Ranks** path to the full ladder.
- **Insights and Weekly Recap** — habit score, utilization forecast, spending mix, and a week-in-credit summary with an Apartment Ready habit bar.
- **Product landing (optional)** — a Synchrony-styled Pulse Student Mastercard page in the app (`LandingScreen`). Off by default; launch with `npm run ios:landing` or `EXPO_PUBLIC_PREVIEW_LANDING=1`.
- **Message demo (optional)** — an iMessage-style cold open, “Huskies Game Night,” that ends on a Pulse link preview. Launch with `npm run ios:message-demo` or `EXPO_PUBLIC_PREVIEW_MESSAGE_DEMO=1`. See [`messageDemo/`](messageDemo/).

## Screenshots

All of these are from the Expo app in an iPhone 15 Pro viewport, using the in-app demo data (no real account or private email). The Home, Rank, Recap, and Activity shots are the default seeded state. The purchase toast is the Home screen immediately after a UConn Gameday swipe — balance $298.80, 12% utilization.

<table>
  <tr>
    <td width="33%" valign="top">
      <img src="docs/images/gallery-home.jpg" alt="Home: PULSE Strong, Synchrony card for Joseph Hudak, $267.30 balance, 11% utilization"><br>
      <sub><b>Home</b> — Strong Pulse, command center, and the Synchrony card</sub>
    </td>
    <td width="33%" valign="top">
      <img src="docs/images/gallery-purchase.jpg" alt="Home after a UConn Gameday purchase: Neutral toast, balance $298.80, 12% utilization"><br>
      <sub><b>Purchase flow</b> — UConn Gameday toast, then back on Home</sub>
    </td>
    <td width="33%" valign="top">
      <img src="docs/images/gallery-activity.jpg" alt="Activity purchase simulator with Coffee, UConn Gameday, Campus Bookstore, and other demo swipes"><br>
      <sub><b>Activity</b> — purchase simulator, including UConn Gameday</sub>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <img src="docs/images/gallery-rank.jpg" alt="Gold Rank at 3% partner cashback, 72% to Platinum, with the Starter–Gold journey"><br>
      <sub><b>Rank</b> — Gold, scorecard, and the path to Platinum</sub>
    </td>
    <td width="33%" valign="top">
      <img src="docs/images/gallery-pay.jpg" alt="Pay in Parts plans: full, minimum, half-and-half, split into 3, custom, with utilization impact"><br>
      <sub><b>Pay in Parts</b> — plan previews and utilization impact</sub>
    </td>
    <td width="33%" valign="top">
      <img src="docs/images/gallery-message-demo.jpg" alt="Huskies Game Night iMessage thread ending on a Pulse by Synchrony link preview"><br>
      <sub><b>Message demo</b> — Huskies Game Night cold open</sub>
    </td>
  </tr>
</table>

The in-app landing page and Rank Ladder have captures in [`docs/images/`](docs/images/) and [`screenshots/`](screenshots/) as well.

## How it works

```mermaid
flowchart TB
  subgraph Default["Default launch"]
    Home["Home · status, card, pay actions"]
    Stack["Native stack · Activity, Wallet Demo, Purchase Impact, Pay in Parts, Rank, Rank Ladder, Insights, Rewards, Recap"]
  end

  subgraph State["Zustand store — in memory, no backend"]
    Seed["Seeded demo profile, UConn Gameday history, transactions"]
    Actions["addDemoPurchase · payNow · applyPayPlan · resetDemo"]
  end

  subgraph Engines["Local engines — no network, no API keys"]
    Pulse["lib/pulse.ts · status, utilization, recommended payment"]
    Lumen["lib/lumen · structured templates"]
  end

  subgraph Optional["Optional previews — env flags"]
    Landing["LandingScreen · Pulse Student Mastercard"]
    iMsg["messageDemo · Huskies Game Night"]
  end

  Home --> Stack
  Stack --> Actions
  Actions --> Seed
  Seed --> Pulse
  Pulse --> Home
  Stack --> Lumen
  Landing -. "EXPO_PUBLIC_PREVIEW_LANDING=1" .-> Home
  iMsg -. "EXPO_PUBLIC_PREVIEW_MESSAGE_DEMO=1" .-> Landing
```

A typical demo path, from [docs/DEMO_QA.md](docs/DEMO_QA.md): open Home → simulate **UConn Gameday** in Activity or Wallet Demo → the stack returns to Home with a Neutral toast → open Purchase Impact → ask Lumen → preview a Pay in Parts plan → check Rank and Rewards → reset from Activity before the next run.

The optional message demo can open first (`npm run ios:message-demo`); tapping the Pulse link in that flow is wired to the landing preview in `App.tsx`.

## Tech stack

| Layer | Tools |
| --- | --- |
| App | Expo SDK 54, React Native 0.81, React 19, TypeScript 5.9 |
| Navigation | React Navigation 7 (native stack) |
| State | Zustand 5 |
| Motion and graphics | Reanimated 4, react-native-svg, expo-linear-gradient |
| Device | expo-haptics, expo-notifications (local; Wallet Demo) |
| Optional scenes | `src/screens/LandingScreen.tsx`, `messageDemo/` |
| Marketing page | Static HTML/CSS/JS in `website/`, served with Python's `http.server` |
| Hosting | None. No production deploy is configured. |

## Quick start

Requires **Node.js 18 or newer** (`setup.sh` checks this). npm or yarn. Expo Go on a phone is the fastest path; Xcode is optional.

```bash
git clone https://github.com/hudakjoseph28/Pulse.git
cd Pulse
git checkout joseph
chmod +x setup.sh
./setup.sh
npx expo start
```

`./setup.sh` confirms Node 18+ and runs `npm install`. Then install **Expo Go** and scan the QR code. If the phone and computer are on different networks:

```bash
npx expo start --tunnel
```

Commands from [`package.json`](package.json):

| Command | What it does |
| --- | --- |
| `npx expo start` / `npm start` | Dev server and QR code for Expo Go |
| `npm run ios` | `expo start --ios` |
| `npm run ios:native` | `expo run:ios` (needs Xcode) |
| `npm run ios:landing` | Landing preview (`EXPO_PUBLIC_PREVIEW_LANDING=1`) |
| `npm run ios:message-demo` | iMessage cold-open preview |
| `npm run android` | Native Android build (needs Android Studio) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run web` | `expo start --web` — see note below |
| `cd website && npm run dev` | Marketing page at [http://localhost:3456](http://localhost:3456) |

Verified against this tree: `npm install`, `npm run typecheck` (clean), `cd website && npm run dev` (serves the marketing page), and `npx expo start --web` after installing the missing web peers. `npm run ios`, `ios:native`, and `android` were not run here.

**Web caveat.** `npm run web` is in the scripts, but `react-dom` and `react-native-web` are not in `package.json`. A clean install fails with Expo asking for `react-dom@19.1.0` and `react-native-web@^0.21.0`. After `npx expo install react-dom react-native-web`, the web app does boot; haptics and notifications are still limited. Prefer Expo Go or a simulator for the full demo.

Full troubleshooting is in [docs/SETUP.md](docs/SETUP.md). Demo talking points are in [docs/DEMO_QA.md](docs/DEMO_QA.md).

## Environment variables

The default app run needs no keys. Public `EXPO_PUBLIC_*` values are read in [`src/config/website.ts`](src/config/website.ts) and [`App.tsx`](App.tsx). A template is in [`.env.example`](.env.example). Do not commit secrets; `.env*.local` is already gitignored.

| Variable | Required | Type | Default | Purpose |
| --- | --- | --- | --- | --- |
| `EXPO_PUBLIC_PULSE_WEBSITE_URL` | No | URL string | `http://localhost:3456` | Opens from Home → Learn more |
| `EXPO_PUBLIC_PREVIEW_LANDING` | No | `"1"` to enable | unset | Boot into `LandingScreen` |
| `EXPO_PUBLIC_PREVIEW_MESSAGE_DEMO` | No | `"1"` to enable | unset | Boot into the iMessage demo |

```bash
# Local marketing page, in a second terminal:
cd website && npm run dev
```

On a physical device, `localhost` will not reach your laptop — use a LAN IP for the Learn more URL.

## Documentation

| Document | What it covers |
| --- | --- |
| [docs/DEMO_QA.md](docs/DEMO_QA.md) | Demo prep, swipe classes, talking points |
| [docs/PROJECT_OVERVIEW.md](docs/PROJECT_OVERVIEW.md) | Architecture, features, data flow |
| [docs/BUSINESS.md](docs/BUSINESS.md) | Vision, audience, positioning |
| [docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md) | Technical deep dive |
| [docs/SETUP.md](docs/SETUP.md) | Install, env, troubleshooting |
| [messageDemo/README.md](messageDemo/README.md) | How to run the iMessage cold open |

## Demo flow

Reset the demo from **Activity** before each run.

1. **Home** — Strong Pulse, Gold Rank, $267.30 balance, UConn Gameday already in latest impact.
2. **Activity or Wallet Demo** — Coffee, then **UConn Gameday**. The stack returns to Home with a Neutral toast.
3. Open the toast or row to see **Purchase Impact**.
4. Ask **Lumen** on that screen.
5. **Pay in Parts** — preview a 3-part plan and apply it.
6. **Rank** — Gold scorecard, then **View All Ranks**.
7. **Rewards** — points, multiplier, partner boosts.

Optional open: `npm run ios:message-demo` for the Huskies Game Night thread.

## Honest limits

- **Demo data only.** Zustand seed data, not a bureau file or a real Synchrony account. The name “Joseph Hudak,” the 712 score, the $2,500 limit, and the UConn framing are hardcoded defaults.
- **No payments move money.** Pay Now and Pay in Parts only update local state.
- **Lumen is not generative AI.** It will not reliably answer arbitrary questions.
- **Landing CTAs are not live.** “Apply now,” “See if you prequalify,” and “Sign in” are part of the in-app landing preview, not a connected application flow.
- **No tests beyond TypeScript.** There is no unit-test script and no CI workflow in this repo.
- **`LICENSE` is the MIT text shipped with the Expo template** (copyright 650 Industries, Inc.). It has not been rewritten for this project.

## License

[MIT](LICENSE)
