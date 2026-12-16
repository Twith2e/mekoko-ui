# Mekoko design system

One brand across three surfaces: the **admin** (`mekoko-admin-ui`), the **shop** and the **landing page** (both in `mekoko-ui`). This file is identical in both repos — change it in one, copy it to the other.

## The idea

Handmade, warm, unhurried. Linen and clay, yarn and stitches. Everything should feel like it was made by a person, not a platform — but stay calm and easy to use.

| Surface | Feel | Density |
| --- | --- | --- |
| Admin | A tidy workshop: calm, legible, fast | Dense — tables, forms, small type |
| Shop | A boutique shelf: product photos first | Airy — big images, generous spacing |
| Landing | An editorial story: who makes it and why | Most expressive — big type, colour blocks |

Same tokens, fonts and logo everywhere. Only the density and the amount of editorial colour change.

## Colour

All colours live in **`mekoko-tokens.css`** (admin: `packages/ui/src/styles/`, shop: `app/`). Never hard-code a hex in a component; if a colour is missing, add a token.

### Core tokens — for UI

Use these for anything interactive or structural. They switch automatically in dark mode.

| Token (Tailwind class) | Light | Use for |
| --- | --- | --- |
| `background` | `#faf6f1` linen | Page background |
| `foreground` | `#2b211d` | Body text |
| `card` | `#ffffff` | Cards, panels, inputs |
| `primary` | `#865046` clay | Main buttons, links, active/selected states |
| `secondary`, `muted`, `accent` | soft blush-beiges | Quiet buttons, hovers, chips, input fills |
| `muted-foreground` | `#7a6760` | Secondary text, hints, captions |
| `border`, `input`, `ring` | warm greys | Lines, field borders, focus rings |
| `destructive` | `#b3261e` | Delete / cancel actions |

**One primary action per view.** Clay is for the thing you most want the user to do (Add to bag, Checkout, Publish). Everything else is outline or ghost.

### Status tones

`tone-success`, `tone-warning`, `tone-info`, `tone-violet`, `tone-danger`, `tone-neutral` — each with a `-bg` partner for the soft background (e.g. `bg-tone-success-bg text-tone-success`). Use them only for status (orders, payments, stock). **Always pair with an icon or a word**, never colour alone.

### Editorial palette — for mood

Fixed colours that don't change in dark mode. The shop and landing page use them freely for section backgrounds, illustrations and campaign moments; the admin uses them sparingly (e.g. a hero tile).

| | | | |
| --- | --- | --- | --- |
| `cream` `#fff8f5` | `parchment` `#f2ebe0` | `sand` `#e8d5c4` | `peach` `#ffdbcf` |
| `petal` `#ffdad9` | `blush` `#e8bba8` | `terracotta` `#c9715a` | `clay` `#865046` |
| `rust` `#974323` | `sage` `#7b9e87` | `plum` `#43325a` (logo ink) | `espresso` `#55433c` |
| `cocoa` `#2d1607` | | | |

Rules:

- Pale editorial colours (`cream` → `blush`) are **backgrounds**. Put `foreground` text on them.
- Deep ones (`terracotta`, `rust`, `sage`, `plum`, `espresso`, `cocoa`) can carry **white text** at 18px+ or bold, or be used for headlines on light backgrounds.
- Never use editorial colours for status, errors or buttons. Buttons are always `primary`, `outline` or `ghost`.
- At most **two editorial colours per section**. Let photos bring the rest.

## Type

Each app keeps its own type pairing — a soft serif for headings, a clean sans for everything else. Colours, spacing and components are what tie them together.

| Role | Admin | Shop & landing | Notes |
| --- | --- | --- | --- |
| Headings & display | **Fraunces** (`font-heading`) | **EB Garamond** (`font-garamond`) | Medium–semibold, tight tracking. Landing hero can go 56–80px. |
| Everything else | **Plus Jakarta Sans** (`font-sans`) | **DM Sans** (`font-sans`) | 14px in admin tables/forms, 16px body in the shop. |
| Playful accents | — | **Quicksand** (`font-quicksand`) | Sparingly: small badges, handwritten-feeling notes. Never body text. |
| Prices & numbers | body font | body font | Add `tabular-nums` so columns line up. |

Eyebrows above headings: 12px, semibold, uppercase, `tracking-[0.14em]`, `text-primary`.

Loading: the admin uses `next/font/google` (Plus Jakarta Sans as `--font-sans`, Fraunces as `--font-serif` with axes `SOFT`, `opsz`). The shop uses `next/font/local` with the font files in `public/` (`--font-garamond`, `--font-sans`, `--font-quicksand`).

## Shape, space, depth

- **Radius:** 12px base (`rounded-lg`/`rounded-xl` on controls), 16–20px on cards (`rounded-2xl`), full on chips, badges and avatars.
- **Spacing:** 4px grid. Admin cards pad 20–24px; shop sections breathe — 64–120px vertical padding between sections.
- **Elevation:** barely there. Cards use a 1px warm border plus a soft shadow (`0 1px 2px rgb(60 30 20 / .04), 0 8px 24px -12px rgb(60 30 20 / .08)`). Popovers/menus get a slightly stronger shadow. No heavy drop shadows.
- **Motion:** short and soft (150–250ms ease-out). Product images may zoom gently (≤ 1.05) on hover. Respect `prefers-reduced-motion`.

## Motifs

- **Stitch line:** a 2px dashed border in `ring` (`border-2 border-dashed border-ring/70`) for upload zones, empty states and placeholders. Use real CSS borders — they follow rounded corners.
- **Yarn rings:** concentric dashed circles as a background decoration on brand panels and hero sections, at ~10% opacity.
- **Colour swatches:** round, 14–20px, with a faint ring. Product colours always show a swatch next to the name.

## Logo

- **Wordmark** (`logo.png`, "MEKOKO" with the yarn ball) is the primary logo. Show it whole at its natural 5:2 ratio — **never crop it into a circle or square**.
- On dark or clay backgrounds, show the wordmark in white.
- **Round mark** (the "M" on blush) only where a wordmark can't fit: a collapsed sidebar, a loading state. Never place it next to the wordmark.
- **Favicon / app icon:** the wordmark on a blush tile.

## Components

The admin uses shadcn components (Base UI, `base-nova` style) in `packages/ui`. The shop should use the **same components and style** (`components.json` → `"style": "base-nova"`, icons: `lucide`), so buttons, inputs, selects, dialogs and sheets match across apps.

- **Icons:** lucide only, 16px in UI, 20px in navigation.
- **Buttons:** `default` (clay) for the primary action, `outline` for secondary, `ghost` for tertiary, `destructive` for delete/cancel.
- **Inputs:** 40px tall in forms (44px on the shop's checkout and login), `bg-card`, label above, hint or error below.
- **Empty states:** stitch-line box, round icon, one-line title in the heading font, one sentence, one action.
- **Prices:** `₦` with thousands separators, no kobo (`formatNaira`). Discounts show the new price first, old price struck through.

## Order status language

The backend's delivery statuses are crochet-themed. Use the same words in both apps so customers and staff talk about the same thing.

| API value | Label | Customer-facing line | Tone |
| --- | --- | --- | --- |
| `stitching` | Stitching | We're crocheting your piece | warning |
| `yarn_ready` | Ready to ship | Finished and packed | info |
| `in_transit` | In transit | On its way to you | violet |
| `delivered` | Delivered | Delivered — enjoy! | success |
| `tangled` | Tangled | We hit a snag — we'll be in touch | danger |
| `cancelled` | Cancelled | Cancelled and refunded | neutral |

Payment: `success` → Paid, `pending` → Awaiting payment, `failed` → Payment failed.

## Voice

Warm, plain, a little playful — never twee. "Gathering the yarn…" for loading is fine; puns in error messages are not. Say what happened and what to do next. British/Nigerian English spellings ("colour").

## Accessibility

- Body text at least 4.5:1 contrast; check any text placed on editorial colours.
- Visible focus ring on everything interactive (`ring`).
- Status is never colour-only (icon or label).
- Every image has alt text; decorative ones get `alt=""`.
- Touch targets at least 40×40px on the shop.

## Keeping the repos in sync

1. Change `mekoko-tokens.css` or this file in either repo.
2. Copy the file to the same place in the other repo (paths at the top of `mekoko-tokens.css`).
3. Commit both with the same message, e.g. `design: add petal to editorial palette`.
