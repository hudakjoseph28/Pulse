# Pulse by Synchrony — Landing / App Screen Rebuild Spec

> **Status:** Planning document. The static website has been cleared. Implement this as a React Native screen (or web landing) inspired by the Synchrony Mastercard product page structure, rebranded for **Pulse by Synchrony**.

---

## Goal

Build a clean fintech landing / product screen that feels like a real Synchrony financial product with a student-friendly layer — professional, trustworthy, clean, slightly playful through rewards/ranks/streaks, **not gimmicky**.

**Reference:** Synchrony Mastercard page layout (header, comparison cards, reward badges, calculator, learn-more CTAs, resource cards).

**Brand:** Pulse — dark navy, electric blue, Synchrony yellow, white text, clean student fintech energy.

---

## Critical constraint: reuse existing card art

**Do NOT redesign the Pulse card.** The card is already implemented and is the emotional centerpiece of the product.

### Existing components (use as-is)

| Component | Path | Use |
|-----------|------|-----|
| `CardArt` | `src/components/CardArt.tsx` | Hero, feature panels, phone mockup overlay |
| `CardArtThumbnail` | same file | Comparison cards, smaller product tiles |
| `SyfBarMark` / `SyfBarWatermark` | `src/components/SynchronyMark.tsx` | Header logo lockup, footer |

### Card branding (already implemented — do not change)

- Deep navy-to-blue gradient (`colors.syfNavyDeep` → `colors.syfBlue`)
- White **pulse** wordmark
- Synchrony logo + yellow bar mark (top-right)
- Gold chip + contactless icon
- Mastercard circles (bottom-right)
- Cardholder name: **JOSEPH HUDAK** (via `firstName` prop)
- Tagline: **BUILD YOUR FUTURE · SYNCHRONY**
- Rounded corners, abstract translucent blue/gray blooms, etched bar watermark
- Flip interaction + haptics (hero only; thumbnails static)

### Card usage map

| Section | Component | Notes |
|---------|-----------|-------|
| Hero | `CardArt` | Full size, centered or offset right; optional subtle float animation |
| Comparison row | `CardArtThumbnail` | One per tier; scale ~0.38–0.46 |
| Feature tab panel | `CardArt` or `CardArtThumbnail` | Large product visual on left |
| App section phone mockup | `CardArtThumbnail` | Inside device frame |

---

## Design system

### Color palette (landing-specific)

These tokens extend — not replace — the app theme in `src/theme/index.ts`. Add a `landing` namespace or separate `landingTheme.ts` for this screen.

| Token | Hex | Usage |
|-------|-----|-------|
| `background` | `#FFFFFF` | Page background |
| `textPrimary` | `#2F3340` | Headings, body |
| `textSecondary` | `#5F6470` | Subcopy, metadata |
| `accentGold` | `#F7C948` / `#F5C542` | Primary CTAs, badges |
| `badgeGoldLight` | `#E8D28A` | Secondary badge fill |
| `cardGray` | `#B8B8B8` | Comparison card mockup placeholder (if not using real CardArt) |
| `borderGray` | `#E5E7EB` | Card borders, dividers |
| `highlightBlue` | `#D8EAF7` | Selected comparison card background |
| `footerDark` | `#2B2F38` | Footer / dark sections |

**Pulse brand accents** (from existing theme — use for links, highlights, card glow):

- `syfBlue` `#0073E6`
- `syfYellow` `#FFC20E`
- `syfNavy` `#06122B`

### Typography

- **Font:** Rounded modern sans-serif — Poppins or Montserrat via `@expo-google-fonts` (or system fallback).
- **Hero heading:** 40–48px web / 30–34px mobile, weight 700.
- **Section titles:** 28–32px, weight 700.
- **Card titles:** 20–24px, weight 700.
- **Body:** 15–16px, weight 400–500.
- **Nav labels:** Uppercase, bold, small letter-spacing (~1.2px).
- **Labels / eyebrows:** Uppercase micro type, weight 600.

### Spacing & shape

| Token | Value |
|-------|-------|
| Section padding (desktop) | 64px vertical |
| Section padding (mobile) | 32px vertical |
| Card gap | 24px |
| Border radius (cards) | 16–24px |
| Button radius | Pill (`999`) |
| Button padding | 12–16px vertical, 24–32px horizontal |

### Shadows

Soft, low-opacity: `shadowOffset: {0, 4}`, `shadowOpacity: 0.08–0.12`, `shadowRadius: 16–24`.

---

## Screen structure

Implement as a single scrollable screen: `LandingScreen.tsx` (or `ProductLandingScreen.tsx`).

Suggested file layout:

```
src/
  screens/
    LandingScreen.tsx          # Main scroll container
  components/landing/
    LandingHeader.tsx
    HeroSection.tsx
    CardComparisonSection.tsx
    CardTierTabs.tsx
    RewardsCalculator.tsx
    AppPreviewSection.tsx
    ResourceCardsSection.tsx
    LandingFooter.tsx
  theme/
    landingTheme.ts            # Landing-specific tokens
```

Wire into navigation only when ready (e.g. deep link from `messageDemo` → landing → app).

---

## 1. Top navigation — sticky header

**Layout:** Sticky `LandingHeader` with safe-area inset.

| Zone | Content |
|------|---------|
| Left | Pulse / Synchrony logo lockup (`SyfBarMark` + "Pulse" wordmark) |
| Center | Nav links: **Credit**, **Rewards**, **Learn**, **Marketplace**, **Help** |
| Right | Search icon + pill **SIGN IN** button (gold fill) |

**Style:**

- White background, 1px bottom border `#E5E7EB`
- Nav links: uppercase, bold, `#2F3340`, letter-spacing
- Sign-in: gold background `#F7C948`, charcoal text or white text (pick one and stay consistent)
- Mobile: hamburger menu; nav links collapse to sheet/drawer

**Interactions:**

- Sticky on scroll with subtle shadow after 8px scroll
- Link press → scroll to section anchor (or no-op placeholder)
- Sign-in → auth placeholder

---

## 2. Hero section

**Background:** Soft muted gradient or blurred abstract image — light gray-blue wash parallel the card's navy/blue without competing with it.

**Content (left or center-aligned on mobile):**

| Element | Copy |
|---------|------|
| Eyebrow (optional) | Student Mastercard |
| Headline | **Pulse Student Mastercard** |
| Subtext | Build credit, earn rewards, and understand every swipe. |
| Badge | Gold circular badge: **2% BACK** |
| Primary CTA | Gold pill button: **Apply now** |
| Secondary CTA | Outlined pill: **See if you prequalify** |

**Visual (right or below on mobile):**

- `<CardArt firstName="Joseph" />` — hero size, existing flip/haptic behavior
- Optional: soft blue glow shadow beneath card (reuse `shadow.blueGlow` from theme)

**Interactions:**

- CTA pressed states: scale 0.98, opacity 0.9
- Card remains interactive (flip on tap)

---

## 3. Card comparison section

**Background:** White.

| Element | Copy |
|---------|------|
| Heading | Explore Pulse Student Cards |
| Subheading | Our student cards come with a $0 annual fee and tools to help first-time cardholders build confidence. |

**Layout:** Horizontal `ScrollView` / `FlatList` with 3 cards. Desktop: row with gap 24px. Mobile: snap scroll.

### Card tiers

| # | Title | Badge | CTA |
|---|-------|-------|-----|
| 1 | Pulse Premier Student Mastercard | 2% BACK | Apply now |
| 2 | Pulse Plus Student Mastercard | 2% BACK | Apply now |
| 3 | Pulse Starter Mastercard | 1% BACK | By invitation only |

### Each comparison card

- White rounded rectangle, 1px `#E5E7EB` border, soft shadow
- Top: `CardArtThumbnail` (not gray mockup — use real Pulse card)
- Gold circular badge top-right
- Bold title (20–24px)
- Short description paragraph
- Bullet list with small check icons (gold or blue)
- **Great for:** label + one-line audience
- Bottom CTA button (gold) or muted "By invitation only" text

### Card 1 — selected / highlighted state

- Background wrapper: `#D8EAF7`
- Border: 2px `#0073E6` or darker blue
- Slightly larger scale (1.02) or elevated shadow
- Default selected on load

**Interactions:**

- Tap card → select (updates highlight + syncs feature tabs below)
- Horizontal scroll with snap points on mobile

### Sample card copy (draft)

**Premier**

- Description: Maximum rewards for students ready to manage credit actively.
- Bullets: 2% cash back on all purchases · No annual fee · Pulse app with rank & streaks
- Great for: Maximum rewards

**Plus**

- Description: Straightforward cash back with clear math on every swipe.
- Bullets: 2% on dining & transit · 1% everywhere else · Payment streak tracking
- Great for: Easy math

**Starter**

- Description: Build credit safely with guardrails and clear guidance.
- Bullets: 1% cash back · Credit habit coaching · Invitation-only access
- Great for: Build credit

---

## 4. Feature carousel / tabs

Below comparison cards. Three large tab buttons:

| Tab | Title | Subtitle |
|-----|-------|----------|
| 1 | PULSE PREMIER STUDENT | Smart rewards |
| 2 | PULSE PLUS STUDENT | Easy math |
| 3 | PULSE STARTER | Build credit |

**Selected tab** opens a feature panel:

| Left | Right |
|------|-------|
| Large `CardArt` or scaled thumbnail | Title, description paragraph, **Great for: …**, CTA button |

**Behavior:**

- Tab selection syncs with comparison card selection (bidirectional)
- Animated crossfade or slide transition (200–320ms)
- Use `LayoutAnimation` or Reanimated for panel swap

---

## 5. Cash back calculator

| Element | Spec |
|---------|------|
| Section title | Estimate your rewards |
| Input | Text field: **Estimated monthly spending** (numeric, `$` prefix) |
| Slider | Range $0–$5,000; step $50; bound to input |
| Result (large) | **Annual rewards** → `$480` (example at $2,000/mo × 2%) |
| Sub-result | That could equal a monthly reward of **$40**. |
| Icon | Gold dollar circle or `SyfBarMark` accent |

**Logic:**

```
annualRewards = monthlySpending * 12 * cashBackRate
monthlyReward = annualRewards / 12
```

- Default rate: 2% (match selected tier tab)
- Starter tier: 1%
- Live update on slider/input change

**Style:**

- White or very light gray section background
- Large numeric display (36–48px, bold)
- Gold accent on result icon

---

## 6. Student-focused app section

**Background:** `#2B2F38` (dark) or white with dark text — pick dark for contrast with white phone frame.

| Element | Copy |
|---------|------|
| Heading | Manage your credit on the go |
| Bullets | See how each purchase affects your credit habits · Track payment streaks and rank progress · Split big purchases into safer payoff plans · Earn partner rewards at brands students actually use |

**Visual:**

- Phone mockup frame (simple rounded rectangle + notch)
- Inside: screenshot or live mini-preview of existing app Home, **or** `CardArtThumbnail` + simplified UI chrome
- Optional: link CTA **Download the app** or **See Pulse in action**

**Reuse from app:**

- Reference existing screens: `HomeScreen`, `PurchaseImpactScreen`, `RewardsScreen` for mockup content
- Do not rebuild app UI here — frame + card + 2–3 bullet callouts is enough

---

## 7. Article / resource cards

Three cards in a row (horizontal scroll on mobile):

| Title | Meta (example) |
|-------|----------------|
| How to build credit without overthinking it | Pulse Team · 5 min read |
| What your first credit card actually means | Pulse Team · 4 min read |
| How cash back rewards work | Pulse Team · 3 min read |

**Each card:**

- Image placeholder (16:9, rounded top corners, light gray or soft blue gradient)
- Title (bold, 2 lines max)
- Author / date metadata (`#5F6470`)
- Entire card tappable → placeholder article route or external link

---

## 8. Footer

**Background:** `#2B2F38`

- Pulse + Synchrony lockup (white)
- Short disclaimer (educational demo, simulated data)
- Links: Privacy · Terms · Help (placeholder)
- © Pulse by Synchrony

Match tone of existing app disclaimer in `docs/PROJECT_OVERVIEW.md`.

---

## Interactions summary

| Interaction | Implementation |
|-------------|----------------|
| Horizontal card scroll | `ScrollView` horizontal + `snapToInterval` |
| Selected card highlight | Shared state `selectedTier: 'premier' \| 'plus' \| 'starter'` |
| Tab ↔ card sync | Single state drives both sections |
| Calculator live update | `useMemo` on spending × rate |
| Button hover/press | `Pressable` with `style={({ pressed }) => ...}` |
| Smooth transitions | Reanimated or `LayoutAnimation` |
| Header sticky | `Animated.ScrollView` + `stickyHeaderIndices` or absolute header |

---

## Responsive behavior

| Breakpoint | Behavior |
|------------|----------|
| Mobile (<768) | Single column, horizontal card scroll, collapsed nav |
| Tablet | 2-column hero, 2 visible comparison cards |
| Desktop / wide | Full nav, 3 comparison cards visible, side-by-side hero |

Use `useWindowDimensions` or a simple `isWide` hook.

---

## What NOT to do

- Do not create gray generic credit card mockups — always use `CardArt` / `CardArtThumbnail`
- Do not use emoji-heavy or childish illustration style
- Do not copy Synchrony Mastercard copy verbatim — adapt structure, Pulse voice
- Do not merge landing theme into dark app theme globally — keep landing tokens scoped
- Do not implement backend, auth, or real apply flow — CTAs are demo placeholders

---

## Implementation checklist

- [ ] Create `landingTheme.ts` with palette above
- [ ] Load Poppins/Montserrat via expo-font
- [ ] `LandingScreen` scroll shell + section components
- [ ] Sticky `LandingHeader`
- [ ] Hero with `CardArt firstName="Joseph"`
- [ ] Comparison `ScrollView` with 3 tiers + selection state
- [ ] `CardTierTabs` synced to selection
- [ ] `RewardsCalculator` with slider + live math
- [ ] App preview section with phone frame
- [ ] Resource cards row
- [ ] Footer
- [ ] Wire from `messageDemo` `onOpenPulseWebsite` when ready
- [ ] Optional: Expo web build for static hosting in `website/`

---

## Voice & tone

- **Professional** like Synchrony.com
- **Clear** like a product page, not a pitch deck
- **Student-aware** — mention streaks, ranks, partners, first card anxiety
- **No hype** — avoid "revolutionary," "game-changing," excessive exclamation marks
- **Trust signals** — $0 annual fee, Mastercard, issued by Synchrony Bank (footer)

---

## Related files

- Card art: `src/components/CardArt.tsx`
- Synchrony marks: `src/components/SynchronyMark.tsx`
- App theme: `src/theme/index.ts`
- Message demo entry: `messageDemo/MessageDemoScreen.tsx`
- Website placeholder: `website/index.html`
