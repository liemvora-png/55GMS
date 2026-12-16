# 55GMS design contract

This file records the design decisions already embodied in the code, so new
pages and fixes follow them instead of re-deciding (or drifting). It describes
the site as of the design-audit fixes on `fix/design-audit`. When a value here
and the code disagree, the code is wrong or this file is stale: update the one
that changed, in the same commit.

## Product and mode

55GMS is an unblocked games, apps, media, proxy, and chat portal used mostly
from school devices. The visitor's job is operational: find a game or enter a
link fast, on mediocre hardware and networks. Design serves that task first:
scanability, predictable chrome, and small payloads outrank expression.
Brand expression lives in the palette and the homepage title, not in layout
novelty.

## Brand

The name is Reds Exploit Corner; the working palette is neutral (warm greys,
near-black and white) with no chromatic brand color. The earlier steel-blue
and amber system, and a short-lived red title accent, were both retired in
the modernization pass: restraint is the identity now. Do not reintroduce a
brand hue without recording that decision here first.

## Color and themes

- **Source of truth:** the `--site-*` tokens in `static/assets/css/style.css`.
  Every surface derives from them. Page stylesheets alias (`--chat-*`,
  `--a-*`, `--p-*`, `--acct-*`) or consume the tokens directly; new hard-coded
  palette values in page CSS are drift. `var()` fallbacks, where a page needs
  one, must carry the current token values (the Light palette).
- **Themes:** exactly three neutrals. `light` is the `:root` default in
  `style.css` (no block needed: `[data-theme="light"]` resolves to the same
  values), `dark` is a `:root[data-theme="dark"]` block, and `contrast` is
  the high-contrast black/white variant. Each sets `color-scheme`. The older
  chromatic themes (legacy, blue, midnight, forest, sunset) were removed;
  stored values for them fall back per the selection rule below.
- **Selection:** `localStorage.siteTheme` wins. With nothing stored (or an
  unrecognized stored value), the fallback is `light` when the OS prefers a
  light scheme, otherwise `dark` (`script.js`, mirrored in `settings.js` and
  `loader-ui.js`). The allowed list exists in `script.js` and `settings.js`
  and in the Settings `<select>`; change all three together.
- **Mirrors:** surfaces that cannot load `style.css` repeat the palettes
  mapped onto their own roles: `browser.css` (per-theme shell variables) and
  `loader-ui.css` (`--loader-*`). Any palette change in `style.css` must be
  mirrored there in the same commit.
- **Contrast contract:** every text role (text, muted, link, placeholder,
  accent-text) reaches at least 4.5:1 on every surface it can appear on, in
  every theme; large text at least 3:1. Both neutral palettes were computed
  to meet this for every role pair. Check new color pairs numerically before
  shipping; do not eyeball them.
- **Accent discipline:** near-black on Light and near-white on Dark
  (`--site-accent`) is the one accent (primary buttons, focus ring, active
  states). It is not a background wash, a border color for every card, or a
  glow. In-text links use the slate/grey `--site-link` steps and underline on
  hover; button-like links are excluded from the underline.
- **Liquid Glass chrome:** `--site-glass-*` tokens and `.site-glass` in
  `style.css` apply neutral translucent glass (`backdrop-filter: blur(14px)` +
  inset rim highlights, no gradients) to `.navbar` (pill-rounded), the
  homepage search bubble, and settings switches. Glass disables automatically
  in `contrast` theme and under `prefers-reduced-transparency: reduce`.

## Typography

- **Roboto** is the site face for the classic pages (home, games, apps,
  media, settings, auth). It is loaded exactly once per page, by the `@import`
  at the top of `style.css`; page stylesheets must not re-import it.
- **Geist / Geist Mono** serve the dense app surfaces (browser shell, chat,
  profile/account/admin/premium), loaded by those pages' own `<link>`. The
  split is deliberate: app surfaces were rebuilt later and keep their face;
  do not introduce a fifth family.
- **Inter** (self-hosted `@font-face` in `game-loader.css`) is loader-only.
- **Comic Sans** in `unity-cdn-loader.css` is a deliberate, contained joke for
  the Unity loading screen; it stays out of site UI.
- Display type: the homepage title scales with `clamp(2.5rem, 1rem + 6vw,
  4.5rem)` at weight 700 with `-0.02em` tracking. Functional UI text never
  goes below 11px; shrink containers or abbreviate labels instead of
  shrinking text.
- Radii are small and token-driven (`--site-radius-sm` 6px, `md` 8px, `lg`
  10px, `xl` 14px; chat/profile mirrors match). Pills are only for functional
  circles and switches, never as the default card/button shape. One named
  exception: the homepage search field is a floating bubble
  (`--site-radius-pill` + `--site-control-shadow` with a leading search
  icon), and the homepage hero (title + bubble) sits centered in the first
  screen.

## Focus, states, and motion

- **Focus:** `style.css` defines the global `:focus-visible` ring (3px solid
  accent, 2px offset). Page stylesheets may refine their own controls
  (chat's shadow ring, auth's border-plus-shadow) but no control may remove
  the indicator without a replacement of equal visibility. `outline: none`
  always needs its `:focus-visible` counterpart in the same file.
- **States are designed, not emergent:** games shows loading progress,
  load-error with retry, and a named empty state; account/chat dialogs and
  forms have error text tied to fields with `aria-describedby` or labelled
  regions. New data views ship empty/loading/error states together.
- **Motion:** hover feedback is color/weight change; transform scale is
  reserved for press feedback on primary actions. The progress-bar shine is
  loading-only. Everything respects `prefers-reduced-motion` by dropping the
  transform/animation while keeping the state change legible.

## Navigation and chrome

- The navbar has one canonical form, emitted by the build
  (`scripts/build/html.js`, `NAV_HTML`). Source pages carry copies for
  unbuilt serving; `npm run check:nav` fails if a copy loses a canonical link
  or an icon link's `aria-label`. Icon-only links (Chat, Profile) always
  carry `aria-label`.
- Nav collapses at 860px to a title row plus a four-tab grid; labels stay at
  11px or above down to 340px.
- Touch targets meet 44px on coarse pointers for primary controls (nav tabs
  and icons, favorite button, settings actions); the WCAG 24px minimum is a
  floor, not a target.
- Every page has one `<h1>`, a `<main>` landmark, and labelled form controls
  (placeholder text is never the only label).

## Ads placement rules

- In-flow slots (`.site-ad`, `.site-ad-rail`) reserve their space; they never
  shift content.
- Floating vendor units (partner `.pp-banner-*`, 55GMS Ads
  `.bottom-addisplay`) are hidden below 900px (`style.css`) and the partner
  script never loads on Settings, whose controls they covered. Do not add new
  fixed-position ad units over content.

## Performance rules that affect design

- Below-the-fold thumbnails load lazily; `fetchpriority="high"` is rationed
  to the first screenful. Designs must reserve media boxes (fixed dimensions
  or `aspect-ratio`) so lazy content cannot shift layout.
- Head scripts that only define click handlers or wait for
  `DOMContentLoaded` carry `defer`. `script.js` stays render-blocking: it
  applies the saved theme before first paint.
- Icon fonts load via the FontAwesome kit (`font.js`); text remains usable if
  it fails, so icon-only controls keep text accessible names independent of
  the icon font.
