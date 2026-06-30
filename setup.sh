#!/usr/bin/env bash
# Pulse — setup script
# Run from the project root:  ./setup.sh

set -euo pipefail

cyan='\033[0;36m'
green='\033[0;32m'
yellow='\033[1;33m'
red='\033[0;31m'
reset='\033[0m'

say() { printf "${cyan}▌▌▌${reset}  %s\n" "$1"; }
ok()  { printf "${green}✓${reset}  %s\n" "$1"; }
warn(){ printf "${yellow}!${reset}  %s\n" "$1"; }
die() { printf "${red}✗${reset}  %s\n" "$1"; exit 1; }

say "Pulse setup starting…"

# --- 1. Node version check -------------------------------------------------
if ! command -v node >/dev/null 2>&1; then
  die "Node.js is not installed. Install Node 18+ (https://nodejs.org) and re-run."
fi

node_major=$(node -p "process.versions.node.split('.')[0]")
if [ "$node_major" -lt 18 ]; then
  die "Node $node_major detected. Pulse needs Node 18 or newer."
fi
ok "Node $(node -v) detected"

# --- 2. Pick a package manager ---------------------------------------------
if command -v npm >/dev/null 2>&1; then
  pm="npm"
elif command -v yarn >/dev/null 2>&1; then
  pm="yarn"
else
  die "Neither npm nor yarn found. Install one and re-run."
fi
ok "Using $pm"

# --- 3. Install dependencies -----------------------------------------------
say "Installing dependencies (this may take a minute)…"
if [ "$pm" = "npm" ]; then
  npm install
else
  yarn install
fi
ok "Dependencies installed"

# --- 4. Done ---------------------------------------------------------------
cat <<'EOF'

  ▌
  ▌  ▌  ▌      Pulse is ready to run.
  ▌  ▌

  Recommended:  Expo Go on your phone (no Xcode required)
  ───────────────────────────────────────────────────────
      npx expo start
      → install "Expo Go" from the App Store
      → scan the QR code with your iPhone camera

  Other options:
      npm run ios     # build into the iOS Simulator (needs Xcode)
      npm run android # build for Android (needs Android Studio)
      npm run web     # run in the browser

EOF
ok "Setup complete."
