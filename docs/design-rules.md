# Design rules

The front end keeps the identity of [ADR 0003](adr/0003-ui-redesign-tailwind.md): dark theme, one teal accent,
Schibsted Grotesk for headings and Instrument Sans for text (Space Grotesk and Inter until December 2026). These rules came out of a design review (October 2026) and apply
to every new page or component.

## Tokens and shapes
- **One accent**, `accent` (`#2DD4BF`), for actions, links and highlights. No gradient text, no glow
  shadows, no blurred colour blobs behind content (page titles included), no gradient-tinted blocks.
- **Flat surfaces**: no grain overlay and no frosted glass; the header, the sticky filter bar and the cards have a
  plain background.
- **Corner radius:** containers and images `rounded-2xl`, form controls and small tiles `rounded-xl`,
  buttons and chips `rounded-full`.
- **Numbers** that are compared (stats, ranges, quantities) use `tabular-nums`.

## Text
- Headings wrap with `text-wrap: balance`, paragraphs with `text-wrap: pretty` (set in `globals.css`).
- French punctuation: a non-breaking space before `?`, `!` and `:` in headings and short labels
  (`&nbsp;` in JSX, ` ` in strings) so they never start a line.
- No em dash in visible text. Missing values read "Non renseigné".
- Form labels are in sentence case (`.label`): uppercase turned "pH" into "PH".
- Small labels are in sentence case too (profile facts, globe realms, simulator tank and verdict headings): no
  `uppercase tracking-wider` captions; only the language code (FR, EN, JA) stays in capitals.
- No small uppercase label above a title, and no descriptive sentence under a page title: the title says what the page
  is; an explanation, when needed, goes in the page itself.

## Actions
- One label per intent: the simulator is always reached with **"Simuler un bac"** (`/simulation/starting`).
- Destructive actions ask for confirmation ("Tout vider" → "Confirmer" / "Annuler").
- Loading labels end with an ellipsis ("Envoi…").

## Layout
- The home hero holds a headline (two lines on desktop), one sentence of subtext and two buttons.
- Use real visuals: fish photos, or the app's own components fed with real data (the home page simulator preview
  runs the compatibility engine on an example tank, so it follows the language and the theme), never mock-ups
  built from divs or screenshots that only exist in one language and theme.
- Grids are designed for phones too: two columns of fish cards and families below 640 px, and no empty
  cell in the family mosaic at any width.
- Labels go in the card body, not as pills over photos.

## Accessibility
- "Aller au contenu" skip link, `theme-color` matching the background, visible focus rings.
- Status changes (verdict, contact form) are announced with `role="status"`.
- Content is shown at once: no fade-in on load or on scroll (a hidden title waited for the JavaScript, about 3 s on a
  phone). Remaining animations honour `prefers-reduced-motion` and animate `transform` / `opacity` only.
