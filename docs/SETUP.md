# Setup Guide

Get Pulse running locally in under five minutes.

---

## Prerequisites

| Requirement | Version | Notes |
|-------------|---------|-------|
| Node.js | **18+** | Tested on 18, 20, 22 |
| npm or yarn | Recent | Ships with Node |
| Expo Go (optional) | Latest | Fastest path — scan QR from phone |
| Xcode (optional) | 16+ | For iOS Simulator native build |
| Android Studio (optional) | Recent | For Android emulator |

---

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/hudakjoseph28/Pulse.git
cd Pulse
```

### 2. Run setup script

```bash
chmod +x setup.sh
./setup.sh
```

This checks Node version, installs dependencies, and prints run commands.

### Manual install (alternative)

```bash
npm install
```

---

## Running the App

### Recommended: Expo Go

```bash
npx expo start
```

1. Install **Expo Go** from the App Store (iOS) or Play Store (Android)
2. Scan the QR code with your camera (iOS) or Expo Go (Android)
3. App loads with demo profile **Joseph Hudak**

If phone and laptop are on different networks:

```bash
npx expo start --tunnel
```

### iOS Simulator (requires Xcode)

```bash
npm run ios
```

### Android Emulator

```bash
npm run android
```

### Web (limited — no haptics/notifications)

```bash
npm run web
```

---

## Environment Variables

Optional Expo public env vars (prefix `EXPO_PUBLIC_`):

| Variable | Default | Purpose |
|----------|---------|---------|
| `EXPO_PUBLIC_PULSE_WEBSITE_URL` | `http://localhost:3456` | Learn more link on Home screen |

Example:

```bash
EXPO_PUBLIC_PULSE_WEBSITE_URL=https://your-deployed-site.com npx expo start
```

For local marketing site, run in a separate terminal:

```bash
cd website
npm run dev
```

On a physical device, use your machine's LAN IP instead of `localhost`:

```bash
EXPO_PUBLIC_PULSE_WEBSITE_URL=http://192.168.1.x:3456 npx expo start
```

---

## Development Workflow

```bash
# TypeScript check (no emit)
npm run typecheck

# Start Metro bundler
npx expo start

# Clear cache if bundler acts up
npx expo start --clear
```

### Demo reset

Inside the app: **Activity → Reset demo** restores default safe state.

Default state: $267.30 balance, 11% utilization, Pulse Strong, Gold Rank.

---

## Project Structure

```
├── App.tsx              # Root component
├── docs/                # Documentation
├── website/             # Marketing landing page
├── screenshots/         # README screenshots
├── setup.sh             # Install helper
├── src/
│   ├── config/          # website.ts
│   ├── components/      # Shared UI
│   ├── lib/             # pulse.ts, lumen/, haptics, etc.
│   ├── navigation/      # RootNavigator, types
│   ├── screens/         # Feature screens
│   ├── state/           # Zustand store + seeds
│   └── theme/           # Design tokens
└── ios/                 # Native iOS project (for native builds)
```

Path alias: `@/` → `src/` (see `tsconfig.json`).

---

## Build Commands

| Command | Description |
|---------|-------------|
| `npm run typecheck` | TypeScript validation |
| `npm run ios` | Native iOS build via Expo |
| `npm run android` | Native Android build via Expo |
| `npm run web` | Web export dev server |

### Regenerate native projects

If you need a fresh `ios/` or `android/` folder:

```bash
npx expo prebuild --platform ios
```

---

## Notifications (Demo)

- **Activity purchases** → in-app Pulse notification toast
- **Wallet Demo purchases** → iOS local notification via `expo-notifications`

Grant notification permission when prompted on first launch (required for Wallet Demo on device).

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Metro won't start | `npx expo start --clear` |
| Type errors after pull | `npm install && npm run typecheck` |
| Learn more link fails | Start `website/` server or set `EXPO_PUBLIC_PULSE_WEBSITE_URL` |
| Simulator notification tap | Cold-start may need 500ms delay (handled in `App.tsx`) |
| Pulse shows wrong status | Tap Reset demo in Activity |

---

## Documentation

| Doc | Description |
|-----|-------------|
| [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md) | Architecture and features |
| [BUSINESS.md](./BUSINESS.md) | Product vision |
| [IMPLEMENTATION.md](./IMPLEMENTATION.md) | Technical deep dive |
| [KNOWN_LIMITATIONS.md](./KNOWN_LIMITATIONS.md) | Tradeoffs and gaps |

---

## License

MIT — see `LICENSE` if present.
