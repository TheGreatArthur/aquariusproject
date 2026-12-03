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
- Show less, open on demand: the tree starts on the main evolutionary groups with their orders folded; below them only
  one branch is open at a time (opening a family closes the other one); a branch with a single child opens through to
  the species; an order whose only family has the same common name is one row (« Cichlidés », Cichliformes ›
  Cichlidae); a genus gets its own node only when it holds at least two species in a family of several genera.
- Order: main groups in evolutionary order (Betancur-R. et al. 2017, oldest lineage first), then alphabetical.
- Names: the common name first, its size giving the rank (orders largest, clades muted), the scientific name under it
  in small muted text. On desktop, species rows show the common name only; the scientific name is in the hover card.
- Desktop (1024 px and wider): horizontal cladogram, trunk on the left, each group's name written on the branch that
  leads to it, one column per depth as wide as its longest visible name. Never a sideways scroll: a tree opened wider
  than the frame is scaled down to fit.
- Phones and tablets (below 1024 px): accordion list, one row per node at least 44 px tall, 12 px indent per level
  with guide lines; names wrap instead of being cut; species rows carry a thumbnail.
- The node that was clicked stays where it was on screen; new rows fade in (180 ms, none with reduced motion).
  Colour only marks the hovered path and search results.

## Accessibility
- "Aller au contenu" skip link, `theme-color` matching the background, visible focus rings.
- Status changes (verdict, contact form) are announced with `role="status"`.
- Content is shown at once: no fade-in on load or on scroll (a hidden title waited for the JavaScript, about 3 s on a
  phone). Remaining animations honour `prefers-reduced-motion` and animate `transform` / `opacity` only.
