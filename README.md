# Pulse · Synchrony Credit Companion

A premium-feeling, calm, brand-forward credit experience built for
first-time cardholders. Expo + React Native + TypeScript.

```
▌▌▌  synchrony  ·  Pulse
```

## Quick start

```bash
git clone https://github.com/hudakjoseph28/Pulse.git
cd Pulse
./setup.sh
```

That installs Node dependencies and prints the commands you can use to run
the app. The fastest path (no Xcode / no Android Studio):

```bash
npx expo start
# install "Expo Go" from the App Store, scan the QR code
```

If your phone and laptop are on different networks, use `npx expo start --tunnel`.

## Requirements

| | Min | Notes |
|---|---|---|
| Node.js | **18** | tested on 18, 20, 22 |
| npm or yarn | any recent | npm ships with Node |
| (optional) Xcode 16+ | for iOS Simulator builds | Xcode 26 also works but needs the iOS 26 simulator runtime |
| (optional) Android Studio | for Android emulator builds | |

## Project layout

```
src/
├── theme/         design tokens — colors, type, spacing, motion
├── state/         Zustand store + seed data + level system
├── lib/           haptics + formatting helpers
├── components/    reusable UI (CardArt, SynchronyMark, PulseRing, …)
├── screens/       Home, Activity, Grow, Me, WhatIf
│   └── onboarding/   Welcome → Ritual → Reveal → FirstWin
└── navigation/    onboarding stack + bottom tabs
```

## Scripts

| Command | What it does |
|---|---|
| `npx expo start` | Metro bundler with QR for Expo Go (recommended) |
| `npm run ios` | Build into the iOS Simulator (needs Xcode) |
| `npm run android` | Build for Android emulator |
| `npm run web` | Run in the browser |
| `npm run typecheck` | TypeScript check (no emit) |

## Native projects

The `ios/` and `android/` folders are **not** committed — they're
regenerated from `app.json` when you run a native build. If you need to
work in Xcode directly:

```bash
npx expo prebuild --platform ios
```

## License

MIT — see `LICENSE`.
