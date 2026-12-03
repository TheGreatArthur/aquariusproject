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
- The home hero holds a headline (two lines on desktop) and two buttons, without subtext.
- Use real visuals: fish photos, or the app's own components fed with real data (the home page simulator preview
  runs the compatibility engine on an example tank, so it follows the language and the theme), never mock-ups
  built from divs or screenshots that only exist in one language and theme.
- Grids are designed for phones too: two columns of fish cards and families below 640 px, and no empty
  cell in the family mosaic at any width.
- Labels go in the card body, not as pills over photos.

## Trees (fish tree, `/arbre`)
- Cards with photos: orders and families are cards (photo, common name, scientific name, number of species); the main
  evolutionary groups stay small labels written on their branch, so the photos carry the eye. A card's photo is the
  one chosen for the home family mosaic when there is one, else the catalogue's oldest (most common) species.
- Show less, open on demand: the tree starts on the main groups with their orders folded; below them only one branch
  is open at a time (opening a family closes the other one); a branch with a single child opens through; an order
  whose only family has the same common name is one card (« Cichlidés », Cichliformes › Cichlidae).
- An open family shows its species as a gallery of photo tiles (4:3 photo, common name, sorted by scientific name so
  genera stay together) in a panel under its card, up to 8 tiles a row; the panel slides left when the card is too far
  right, and a branch holding an open gallery is aligned on its first child so no card ever sits under the panel.
- Order: main groups in evolutionary order (Betancur-R. et al. 2017, oldest lineage first), then alphabetical.
- Desktop (1024 px and wider): horizontal tree, trunk on the left, square branches, card width chosen so the starting
  view fits a 1280 px window; a wider tree is scaled down to fit, never scrolled sideways.
- Phones and tablets (below 1024 px): accordion list of the same cards, 12 px indent per level with guide lines;
  an open family shows its species in a 2-column gallery (3 on small tablets, 4 above).
- The card that was clicked stays where it was on screen (instant scroll correction, browser scroll anchoring off);
  new cards and tiles fade in (180 ms, none with reduced motion). Colour marks the open branch and the hovered one.

## Accessibility
- "Aller au contenu" skip link, `theme-color` matching the background, visible focus rings.
- Status changes (verdict, contact form) are announced with `role="status"`.
- Content is shown at once: no fade-in on load or on scroll (a hidden title waited for the JavaScript, about 3 s on a
  phone). Remaining animations honour `prefers-reduced-motion` and animate `transform` / `opacity` only.
