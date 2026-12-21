# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [1.0.0] - 2026-12-21

First release, online at [aquarius-pro.com](https://aquarius-pro.com).

### Added
- **Hourly limit on the contact form**: 5 messages per email address and 20 in all, then the API answers 429 and the
  page asks to try again later ([ADR 0022](docs/adr/0022-contact-form-through-the-api.md)).
- **Credited photos for fish and the home page**: 29 credited photos from iNaturalist, Flickr and Commons for 16 of
  the 20 workbook fish that still had pictures of unknown licence (`backend/data/workbook_photos_externes.json`; most
  are CC BY-NC, allowed because the site is non-commercial). No reusable photo was found for *Tyttocharax tambopatensis*,
  *T. cochui*, *Rineloricaria* sp. Red and *Aphyosemion celiae*, which keep their original pictures, of unknown licence.
  The home page photo and family tiles use credited catalogue photos, and the sharing image a CC0 one. The pictures they
  replace are removed. A fish with no picture at all shows a neutral drawing.
- **30 new fish**, chosen to fill the regions and families the catalogue lacked (North America 6 → 9 species,
  Central America and Oceania 3 more each): *Nannostomus beckfordi*, *Apistogramma nijsseni*, *Sturisomatichthys
  panamensis*, *Corydoras rabauti*, *Leporinus fasciatus*, *Geophagus surinamensis*, *Crenuchus spilurus*,
  *Carnegiella marthae*, *Herotilapia multispinosa*, *Phallichthys amates*, *Limia nigrofasciata*, *Lucania goodei*,
  *Enneacanthus gloriosus*, *Notropis chrosomus*, *Pelvicachromis subocellatus*, *Julidochromis transcriptus*,
  *Tropheus duboisi*, *Ladigesia roloffi*, *Synodontis multipunctata*, *Poropanchax normani*, *Steatocranus
  casuarius*, *Desmopuntius pentazona*, *Brevibora dorsiocellata*, *Betta channoides*, *Botia lohachata*, *Danio
  tinwini*, *Pseudosphromenus dayi*, *Melanotaenia herbertaxelrodi*, *M. trifasciata* and *Mogurnda adspersa*, through
  the usual pipeline (`fetch_sources`, `draft_fish` reviewed by hand, profiles in three languages, Commons photos
  picked by eye, GBIF range points). Values missing from the sources for the species without a Seriously Fish page
  were completed by hand. Left out: *Hemiodus gracilis* and *Sundadanio axelrodi* (only “cf.” photos on Commons) and
  *Polypterus senegalus* (only albino photos, like the discus left out in ADR 0011).
- **Fish tree** (`/arbre`, opened from the « Voir l’arbre des poissons » button of the fish catalogue, in the
  sitemap): every catalogue fish in a tree
  that follows evolution (Betancur-R. et al. 2017: bichirs first, then bonytongues, ostariophysans and percomorphs),
  drawn with photo cards: orders and families are cards with a photo and their common name in three languages
  (`lib/taxa.ts`), and an open family shows its species as a gallery of photo tiles leading to their profiles. It
  starts on the main groups and opens one branch at a time; single-child branches open through and same-name order
  and family share one card. The clicked card stays in place and new cards fade in. Desktop shows a horizontal tree
  that fits the window; phones get an accordion of the same cards with a 2-column gallery. The search opens only the
  branches of the species found. The fish list API now gives each fish its profile's `classification` line. Design
  rules in `docs/design-rules.md`.
- **Custom Vercel Analytics events** (`lib/analytics.js`): `video_lue`, `bac_charge_simulateur`,
  `simulation_espece_ajoutee`, `contact_envoye`, `langue_changee`, `theme_change`, `catalogue_filtre` and
  `catalogue_recherche`, with site identifiers only (biotope, species, catalogue, language), never text typed by the
  visitor; the privacy section of `/cgu` mentions them.
- **Audience measurement with Vercel Web Analytics** (`<Analytics/>` from `@vercel/analytics` in the root layout):
  cookieless, anonymous page views; the privacy section of `/cgu` now says so in the three languages instead of
  "no audience measurement".
- **Fancy goldfish**: seven aquarium varieties of *Carassius auratus* (fantail, ryukin, oranda, black moor, ranchu,
  pearlscale, bubble eye) with water values from the OATA fancy goldfish care sheet, Fishkeeper and FishBase,
  profiles in three languages and free Commons photos. Simulator rule 23 blocks goldfish with warm-water species
  (temperature range centred on 22 °C or more) and, with any other animal, recommends a tank of their own.
- **Contact form that works** ([ADR 0022](docs/adr/0022-contact-form-through-the-api.md)): the page posts to the API
  (`POST /contact`), which validates the message and sends it over SMTP straight to the publisher's own mail server,
  set by `CONTACT_*` environment variables. EmailJS and its public keys are gone; a hidden field and a minimum fill
  time stop simple bots.
- **Terms of use, legal notice and privacy policy** (`/cgu`, in three languages), linked from the footer: publisher,
  host, licences of the code and photos, what the contact form collects and how long it is kept.
- A new logo: two waves, like the Aquarius sign, as an SVG mark in the theme colours, with a matching favicon and
  Apple touch icon.
- The "Ready to plan your next tank?" banner shows a free (CC0) nature aquarium photo, used nowhere else on the home
  page.
- **Biotopes** ([ADR 0020](docs/adr/0020-biotopes.md), [ADR 0021](docs/adr/0021-biotope-videos-and-more-habitats.md)):
  a new section in the navigation with eleven natural habitats (Rio Negro, Xingu rapids, Gulf of Guinea forest
  streams, Lake Malawi, Lake Tanganyika rocky shores and shell beds, Southeast Asian peat swamps, Sri Lanka wet zone,
  Western Ghats rivers, Usumacinta basin, Florida springs and marshes) in three languages: water measured in the wild
  with primary sources, the catalogue species living there, free-licensed Commons photos of the habitats and of
  existing tanks, two YouTube videos of biotope tanks per habitat (the player loads only on click, from
  youtube-nocookie), and an example tank checked by the simulator that opens in it.
- Species found in these habitats: four fish (*Neolamprologus similis*, *Trichromis salvini*, *Poecilia mexicana*,
  *Dawkinsia filamentosa*) and four plants (*Cryptocoryne longicauda*, *Cryptocoryne spiralis*, *Lagenandra
  meeboldii*, *Aponogeton natans*), each with its profile in three languages, free photos and range map; existing
  plants join the habitats where GBIF records them (*Ceratopteris cornuta*, *Ottelia ulvifolia*, *Utricularia
  aurea*, *Rotala rotundifolia*, *Heteranthera dubia*…).
- **Public demo on Vercel** ([ADR 0018](docs/adr/0018-demo-on-vercel.md)): the site and the API are two Vercel
  projects built from GitHub. Without `config.py`, the API reads a versioned read-only snapshot of the database,
  `backend/demo/aquarius.db`, refreshed with `make demo-db`; a test runs the API that way. Resized images are kept a
  month to spare the image transformation quota, and `IMAGES_UNOPTIMIZED=1` serves the originals if it runs out.
- **Japanese version and translated content** ([ADR 0017](docs/adr/0017-japanese-and-translated-content.md)): the
  whole site in Japanese under `/ja`; common names and texts of the 304 fish, 132 plants and 21 invertebrates in
  English and Japanese, served by the API with `?lang=` (`backend/data/i18n/`); the six lessons of the practical
  guide and their diagrams in both languages; Japanese country and ecoregion names. A language menu in the header
  and a language list in the footer replace the Instagram links.
- **English version and light theme** ([ADR 0015](docs/adr/0015-english-version-and-light-theme.md)): the interface
  under `/en` (French stays at the root), with page metadata, `hreflang` alternates, English sitemap URLs, translated
  compatibility alerts, category values, country and ecoregion names; species texts and the practical guide stay in
  French. A light theme that follows `prefers-color-scheme` until the visitor picks one in the header.
- **End-to-end tests** (Playwright, `npm run e2e`, own CI job): catalogue → species page → simulator → alerts, on a
  database built from the versioned data files.
- **SEO**: `sitemap.xml` with every species page, `robots.txt`, Open Graph and Twitter cards (site image, and each
  species' photo on its page), canonical URL from `NEXT_PUBLIC_SITE_URL`.
- **Missing data completed** ([report](docs/data/data-completion-2026-10-10.md)): free-licensed Commons photos with
  their credits for 115 of the 135 workbook fish, whose pictures had no known author or licence (the old images are
  removed; 20 species have no usable free photo yet); French names for 44 plants (GBIF vernacular names, Wikidata);
  a CO₂ need for every plant (Tropica, otherwise derived from Flowgrow's advised concentration) and 34 more Tropica
  heights; floating plants filed as floating; shell sizes for the eight snails. Values that no source gives stay
  empty and are listed in the report.
- `import_excel.py` runs as a `main()` function, now covered by tests that import a small workbook twice (95 %
  coverage, up from 44 %).
- **Simulator for fish, plants and invertebrates** ([ADR 0014](docs/adr/0014-simulator-fish-plants-invertebrates.md)):
  one `/simulation` page (the old `/simulation/starting` redirects to it) with the tank and its water on top (typical
  waters in one click), one searchable list with a tab per catalogue and the tank beside it, plus a tank bar at the
  bottom of the screen on phones. Nine new rules (shrimps eaten by fish, crayfish and carnivorous shrimps, assassin
  snail, land area, larvae in brackish water, shared light, CO₂, plant eaters); species that do not suit the water stay
  in the tank, blocked with the reason, instead of disappearing. The invertebrate and plant lists of the API give the
  fields these rules read.
- **Plants like fish, with their native range** ([ADR 0013](docs/adr/0013-plants-like-fish-native-range.md)): the
  plant catalogue grows from 10 to 132 references (species, forms and cultivars from Flowgrow, three free photos
  each from Wikimedia Commons or iNaturalist, [report](docs/data/plant-expansion-2026-10-04.md)) and its pages are
  built like the fish ones: filter by growth form in the URL, pagination, then *Dans la nature* (presentation,
  classification, IUCN status, range map) and *En aquarium* (growing advice, sources). The native and introduced
  countries come from the World Checklist of Vascular Plants of Kew (TDWG regions mapped to countries), the map
  points from GBIF observations inside the native countries; introduced countries are drawn in amber. New `pays`,
  `introduits`, `points` and `uicn` columns (Alembic migration); `make plants-fetch` collects the range and IUCN
  status, `make occurrences` the points.
- **Invertebrates like fish** ([ADR 0012](docs/adr/0012-invertebrates-like-fish.md)): the 21 shrimps, crabs, snails
  and crayfish now follow the fish structure. Each one is a JSON file in `backend/data/invertebrates/` with the fish
  field names (water parameters, size, minimum tank and group, lifespan, behaviour, way of life, diet) and the same
  profile (classification, IUCN status, range, native countries, presentation, habitat, behaviour), plus
  maintenance, feeding and reproduction advice. An `invertebre` table (Alembic migration), `GET /invertebres` and
  `GET /invertebres/<id>` serve them; `make invertebrates` loads them. The catalogue and the detail page are built
  like the fish ones, with the range map of GBIF observations, and the static JSON bundle is gone.
- **169 more fish** ([ADR 0011](docs/adr/0011-fish-added-as-data-files.md)): the catalogue grows from 135 to 304
  freshwater species (tetras, barbs, rasboras, Corydoras, Malawi and Tanganyika cichlids, killifish, rainbowfish,
  gouramis, catfish…). Each one is a JSON file in `backend/data/fish/` with its water parameters from Seriously Fish
  and FishBase, simulator values derived with the rules measured on the workbook (volume, population points, group,
  lifespan) and categories reviewed by hand, a French profile with its range map, and up to three photos from
  Wikimedia Commons under free licences, picked by eye. The fish page gallery now shows the author and licence of
  each photo (`credits` column, Alembic migration). `tools/draft_fish.py` drafts a file from the sources,
  `make fish-photos` downloads the photos and `make fish` loads the files.

- **World globe on the home page** ([ADR 0010](docs/adr/0010-home-globe-freshwater-ecoregions.md)): a canvas globe
  that turns in any direction (mouse, finger, keyboard), zooms (buttons, pinch, +/-) and shows one marker per
  freshwater ecoregion where the catalogue fish live (121 zones from the Freshwater Ecoregions of the World,
  sized by number of species). Picking a zone, on the globe or in the list by realm, flies to it, lights up the
  observations of its species and lists the fish with a link to their page. `make ecoregions` places each
  species with its range-map points; `scripts/build-globe-map.sh` builds the light 1:110m base map that keeps
  the globe at 60 fps.
- **Plant catalogue** ([ADR 0009](docs/adr/0009-plants-scraped-data-and-free-photos.md)): a `plante` table
  (Alembic migration) with 10 aquarium plants common in the hobby, `GET /plantes` and `GET /plantes/<id>`, a
  `/plantes` page with a search and a filter by growth form, and a page per plant (photos with their credits,
  pH, KH, tolerated and ideal temperature, light, CO₂ need, height, placement, propagation, French presentation
  and growing advice). `make plants-fetch` scrapes the values from Flowgrow (water and growing parameters),
  Tropica (height in the tank, CO₂ need) and GBIF (current name and family) and downloads three photos per plant
  from Wikimedia Commons, free licences only; `make import` and `make plants` load them. The plants course links
  to the catalogue.
- **Practical guide** ([ADR 0008](docs/adr/0008-practical-guide-content.md)): `/cours` now holds six courses
  (nitrogen cycle, water parameters, temperature and equipment, plants and decor, maintenance, introducing and
  feeding fish) instead of four "coming soon" cards. Each course has a table of contents, reading time, key
  points and sources (UF/IFAS, OATA, RSPCA, Tropica, USGS, Emerson et al. 1975, Hovanec et al. 1998).
  Diagrams are computed from tested formulas: free ammonia by pH and temperature, oxygen saturation, CO₂ from
  KH and pH, hardness units (°dGH and French °f), typical cycling curves, a layout plan, the pH ranges of
  catalogue species (live from the API), plus a free ammonia calculator and an equipment calculator.
  The simulator and fish pages link to the water parameters course.
- Fish profiles ([ADR 0006](docs/adr/0006-fish-profiles-and-sources.md)): each of the 135 fish pages now has a
  "Dans la nature" section with a presentation (description, naming, taxonomy, IUCN status), the natural habitat
  with a range map (native countries, GBIF observations, rivers and lakes, locator globe), the behaviour and the
  sources. Texts are written in French from FishBase, Seriously Fish and GBIF and versioned in
  `backend/data/profiles/`; `GET /poissons/<id>` returns them as `profil`.
- `make sources`, `make occurrences` and `make profiles`, plus `backend/tools/` to fetch reference data,
  compare it with the base, draft new profiles and refresh the range-map points.
- Simulator: new compatibility engine ([ADR 0005](docs/adr/0005-compatibility-rules-engine.md),
  [rules](docs/compatibility-rules.md)) with 14 rules and three levels (blocking, to watch, good to know):
  shared water range across species, declared predators, mouth size, temperament gap, water current, biotope,
  solitary / aggressive / pair / harem species, delicate species, overpopulation, under-sized groups and
  incompatible families. All conflicts are reported, the shared water range is shown, and each species
  previews its risks before being added.
- Front-end unit tests with Vitest (26 tests), run by `make test` and in CI.
- Data quality ([ADR 0004](docs/adr/0004-data-normalization-and-audit.md)): the Excel import now normalizes
  labels into fixed categories (behaviour 9 → 6, way of life 15 → 5, water current 16 → 9 combinations,
  hardiness, availability, diet, region), applies reviewed corrections from `backend/corrections.py`
  and removes unused label variants.
- `make audit` writes `docs/data-audit.md`, the list of suspicious values to check by hand.
- API: each fish now exposes `nom_robustesse`, `nom_zone_geo` and `nom_courant`.
- Accessibility: labelled icon buttons, visible focus rings, `prefers-reduced-motion` support.
- One-command developer workflow: `make dev`, `make test`, `make lint`, `make build`, `make import`.
- Backend test suite (pytest, 11 tests) and GitHub Actions CI (ruff, pytest with coverage, ESLint, Next.js build).
- Architecture decision records in `docs/adr/`, PR and issue templates, MIT licence.
- `.env.example` for the front end; backend config driven by `AQUARIUS_DSN` / `AQUARIUS_EXCEL_FILE`.

### Changed
- **Next.js 16.5.3** (from 16.3.8), with its ESLint configuration.
- **Plant catalogue filters**: the same « Filtres » panel as the fish, with difficulty, light (low is enough,
  medium, high), CO₂ (none, some, high), place in the tank (foreground, midground, background, surface, on decor) and
  growth form, which replaces the row of form chips; `?type=` links still filter.
- **Fish catalogue filters**: the scientific family drop-down is replaced by a « Filtres » panel with clickable
  chips by category: temperament (peaceful, slightly aggressive, territorial, aggressive or predator), care level
  (easy, intermediate, delicate) and tank size (under 60 L, 60 to 150 L, over 150 L). Chips of one category add up,
  categories narrow down; checked chips stay visible when the panel is closed and are kept for the session.
- **Back button keeps your place**: the fish, invertebrate and plant catalogues remember their page and search,
  the fish tree its open branches, and the simulator its tab, search and number of cards, for the browser tab's
  session (`lib/session-state.js`), so coming back from a profile lands where you left.
- **Catalogue families follow the 2024 classification**: Characidae was split into four families (Melo et al. 2024,
  *Zool. J. Linn. Soc.* 202: zlae101), which FishBase and the Catalog of Fishes now use. 37 tetras (neons,
  cardinals, *Hyphessobrycon*, *Hemigrammus*…) move to Acestrorhamphidae, *Tyttocharax* and *Boehlkea* to
  Stevardiidae; *Austrolebias* goes back to Rivulidae and *Arnoldichthys* to Lepidarchidae. Workbook fish are
  corrected by genus (`FAMILLES_PAR_GENRE` in `corrections.py`), file-described fish in `data/fish/`; the API
  snapshot only changes these 42 rows. The home « Tétras et néons » card now opens Acestrorhamphidae, and the
  « Classé dans le catalogue avec les… » note no longer shows, since profiles and catalogue agree.
- **Small labels in sentence case**: « Nom scientifique », « Classification »… on profiles, realm names on the home
  globe and the simulator's tank and verdict headings no longer use spaced-out capitals.
- **Share image in the site fonts**: `app/opengraph-image.jpg` is rendered again with Schibsted Grotesk and
  Instrument Sans (it still used Inter and Space Grotesk); same photo, logo and text.
- **Home hero without a subtitle**: the title is followed straight by the two buttons (« Simuler un bac », « Explorer
  les espèces »); the sentence under it repeated what they say.
- **No arrow icons on buttons**: « Simuler un bac » (home hero and closing block), « Toutes les espèces » and
  « Ouvrir dans le simulateur » are plain text buttons; the hero keeps its teal « votre bac » and its two buttons.
- **Flat surfaces, no generated-site effects**: no teal halo behind inner page titles (it also ended in a
  hard line under the title), no film grain over the page (invisible, a full-screen layer for nothing), no teal
  gradient on the home closing block, and no frosted glass: the header, the catalogue filter bar and the simulator's
  phone bar are opaque, the cards lose their background blur.
- **No box in a box on fish and invertebrate profiles**: in the « Présentation » block, the scientific name,
  classification and IUCN status sit in a plain column next to the text instead of a second bordered frame.
- **No duplicate simulator entry in the desktop menu**: the « Simuler un bac » button stays, the « Simulation » link
  goes (it stays in the phone menu, where the button is hidden, and in the footer).
- **Less of the generated-site look, continued**: the home steps are numbered instead of icon tiles, and profile
  blocks keep their title alone; question headlines become plain titles (« Écrire à Aquarius », « Biotopes d'eau
  douce », « Parcourir par famille »…, the 404 keeps its line); the home figures read as one sentence instead of a
  strip of big numbers; hovers no longer lift cards, zoom photos or reveal an arrow (border colour or underline
  only); no dash stands for a missing value (« Non renseigné », or the fact is left out of a plant card).
- **Less of the generated-site look**: no fade-in any more (the 34 `Reveal` blocks and the hero animation are gone, so
  the home title no longer waits about 3 s for the JavaScript on a phone); Schibsted Grotesk for headings and
  Instrument Sans for text instead of Space Grotesk and Inter; no small uppercase label above page titles and no
  descriptive sentence under them (catalogues, guide, lessons, biotopes, simulator, contact, terms, 404, home). The
  family, plant type or invertebrate group of a profile and the type of a biotope now sit under the title.
- **Guide and Biotopes pages without grids of identical cards**: the six lessons, meant to be read in order, are a
  numbered list (number, title, summary, reading time); the biotopes are a photo mosaic, the first one large, with
  type, region and name over the photo, and the summary left to each biotope's page.
- **Share image of the site**: a 1200 × 630 card in English with the logo, the name, the tagline and aquarius-pro.com
  over the home page aquascape, in the site's fonts and colours, instead of the bare photo (`scripts/og-image.mjs`
  renders it with Playwright). Species and biotope pages still share their own photo.
- The Instagram link and icon are removed from the contact page.
- **Species pages rendered on the server** ([ADR 0019](docs/adr/0019-species-pages-rendered-on-the-server.md)):
  the texts, water parameters and range of every fish, invertebrate and plant are in the HTML instead of being
  fetched by the browser after a skeleton; the page and its metadata share one API request, and an unknown species
  answers 404.
- **One catalogue component** for fish, invertebrates and plants (search, URL filter, pagination), 24 species per
  page instead of 12, and the 50 fish families in a drop-down list instead of a row of chips.
- **TypeScript, starting with `lib/`** ([ADR 0016](docs/adr/0016-typescript-incremental-migration.md)): every module
  of `frontend/lib/` (compatibility engine and rules, catalogue helpers, globe, guide texts, languages) is TypeScript
  in strict mode, with shared types in `lib/types.ts`; pages and components stay JavaScript (`allowJs`) until their
  turn. `npm run typecheck` runs in CI.
- `.DS_Store` files are no longer tracked; ADR 0001 describes the current stack.
- Range bars write French decimals (6,5) like the course pages, and can show an ideal band inside the tolerated
  range. The gallery, range bar and prose components moved out of `components/fish/` to be shared.
- The header keeps its five links on one line between 768 and 1024 px (the Instagram icon shows from 1024 px).
- **Design review** ([rules](docs/design-rules.md)), keeping the dark theme and teal accent: the home hero fits
  on two lines with one CTA label ("Simuler un bac") used everywhere, the "three steps" section shows a real
  screenshot of the simulator instead of three numbered cards, glows, gradient text and extra uppercase labels
  are gone, and corner radii follow one scale. Fish cards and the family mosaic use two columns on phones,
  and the family label moved from the photo to the card text. Fish pages keep the gallery in view while
  scrolling and show the scientific name once when there is no common name. Simulator result cards put the
  risk of adding a species on its own line, and "Tout vider" asks for confirmation. Skip link, `theme-color`,
  balanced headings and non-breaking spaces before French punctuation. README screenshots updated.
- **Next.js 16 and React 19** ([ADR 0007](docs/adr/0007-nextjs-16-react-19.md)), with Turbopack for dev and
  build, Framer Motion 12, SWR 2.5, React Hook Form 7.89 and ESLint 9 (flat config, `npm run lint`). State copied
  from props or the URL through effects is now derived during render. The simulator is rendered in the browser
  only, so the saved tank is read without a hydration step; species that no longer suit the water are hidden
  from the tank instead of deleted, and come back when the water is changed back.
- Fish and family photos downscaled to 2000 px at most and re-encoded (progressive JPEG, quality 82):
  `public/images` and `public/families` go from 112 MB to 42 MB (largest file 0.42 MB instead of 5.5 MB)
  and the first display of a large photo is about twice as fast. `make images` runs
  `frontend/scripts/optimize-images.py` on new photos.
- **UI redesign** ([ADR 0003](docs/adr/0003-ui-redesign-tailwind.md)): Tailwind CSS design system (dark theme,
  teal accent, Space Grotesk / Inter), new header with mobile menu, footer, home page with a photo hero,
  "how it works" steps and family showcase, fish cards with search and family chips, fish detail page with
  photo gallery and water-parameter ranges, restyled simulator (water form, verdict, tank load bar) and
  contact form with sending status, "Guide pratique" preview and a custom 404 page.
- Routes renamed to lowercase: `/simulation`, `/contact`, matching the navigation links.
- Replaced React-Bootstrap, Sass, Font Awesome, react-icons and the range sliders with Tailwind CSS,
  Framer Motion and lucide-react.
- SQLite is now the default database, so a fresh clone runs without a MySQL server.
- README rewritten in English with architecture diagram and quick start.

### Removed
- The API's quick search and family filter on `GET /poissons` (`?q=`, `?famille=`) and their five tests: the
  site loads the full list once and searches and filters it in the browser, so nothing called them.
- Cypress, installed but without any test (its binary download was already disabled in CI).

### Fixed
- **Fresh data after each deployment**: the API responses that the server keeps for an hour outlived a deployment, so
  profiles pointed to photos removed since. Each version of the site now has its own cache (`fetchApi`, `lib/site.ts`).
- **Addresses ending in a backslash** (`/simulation%5C`, asked for by bots) answer the 404 page instead of a 500 error.
- **README**: 345 fish, ADR 0023 in the list, no more link to a portfolio page that does not exist yet.
- **Globe keeps spinning after « back to the starting view »**: zooming stopped the rotation and the reset button
  recentred the globe without starting it again. The zone list now only says « Touchez un repère sur le globe ou
  choisissez une zone géographique » (no more fish count above it).
- **Two profiles without a classification**: *Parambassis ranga* (Ovalentaria › Ambassidae, an order-less
  family per FishBase and Betancur-R. et al. 2017) and *Rineloricaria* sp. Red (Siluriformes › Loricariidae); the
  API snapshot only changes these two rows.
- **Header over the text while scrolling**: the menu bar stayed see-through for the first 12 px and then faded in
  over 300 ms, so the page text showed under it; it now turns opaque on the first pixel scrolled, with no fade, and
  stays transparent only at the very top (over the home photo).
- **Photo credits at the bottom of the page**: profiles list their photos' authors and licences under the sources
  (numbered like the thumbnails), biotope pages list them in « Sources », and the home closing block shows its credit
  under the card instead of over the photo. Credit, source and footer links are at least 24 px tall for phones.
- **Heading order in the catalogues**: a hidden « Résultats » h2 sits between the page title and the cards (h3).
- **Simulator tabs on phones**: Poissons, Invertébrés and Plantes share the row instead of running off the right edge.
- **Globe count**: « 183 zones, 304 poissons sur 315 », with a line on the 11 others (bred forms such as fancy
  goldfish, and species with no located record).
- **Two more species on the globe** (306 of 315): *Corydoras duplicareus* and *Pseudomugil furcatus* had no GBIF
  record, so their profiles now carry the type locality from the Catalog of Fishes (rio Poranga near Cucuí, upper
  rio Negro, placed with the Biotope Aquarium Project; Kwagila River, Papuan peninsula, placed with GeoNames), which
  also shows on their range maps (API snapshot `backend/demo/aquarius.db` updated for these two profiles only).
- **SEO details**: canonical address on every page (filters point to the catalogue), own title on the 404 page
  (« Page introuvable », no canonical or translations), own description on the CGU.
- **Fish whose family differs from their classification** (42, mostly tetras now in Acestrorhamphidae): the
  « Présentation » block adds « Classé dans le catalogue avec les Characidae » under the classification line.
- **Simulator fields no longer look filled in**: the grey examples read « ex. 120 », « ex. 7 »… instead of a bare value.
- **Light theme contrast**: the teal is one shade darker in light mode only, so button and link text reach 5.2:1
  (it was 3.6:1); the dark theme is unchanged.
- **Profile descriptions for species without a common name** no longer repeat the scientific name
  (« Aciotis acuminifolia (Melastomataceae) : … »).
- **Simulator species list**: long common names were squeezed into a column a few dozen pixels wide (next to
  "My tank", with the behaviour badge), and broke word by word. The four key values now sit under the name, so the
  name gets the full width on every screen size.
- **Production wording**: catalogue and simulator load errors no longer tell visitors to start the API, the contact
  form says it is temporarily unavailable instead of "not connected to a mailbox yet", the footer drops "project",
  and the home page, guide, contact and Biotopes intros lose generic marketing lines and over-promises.
- **Photos disappeared once Vercel's free image quota was used up** (5,000 transformations a month for about
  1,300 photos): the build now makes WebP thumbnails of every photo (128 to 1,280 px, `scripts/thumbnails.mjs`) and a
  custom `next/image` loader serves them as static files, so the site stays on the free plan and the catalogue
  loads small images again ([ADR 0023](docs/adr/0023-prebuilt-thumbnails.md)).
- Home family cards in the light theme: the text scrim took the page colour and washed the photos out in white; it
  is now dark in both themes, with white text.
- Home page family cards: each photo keeps its fish in view (the angelfish lost its head, the corydoras hid under the
  text), and the call-to-action banner no longer reuses the American cichlid card's photo.
- The home globe and the species range maps follow the light theme (map colours are theme tokens).
- The home globe no longer traps the page on phones (a vertical swipe scrolls, a horizontal one spins, two fingers
  zoom and turn it) and zooms with ctrl + wheel or trackpad pinch on computers.
- The simulator no longer scrolls sideways on phones (its two-column grid had no column sizes below `lg`).
- The home page simulator preview was a French, dark-theme screenshot on every page: it is now the real verdict of an
  example tank, computed by the compatibility engine from the catalogue data, in the page's language and theme.
- Fish common names: three pairs of species shared a name (*Thayeria ifati* is now "Tétra pingouin ifati",
  *Corydoras pygmaeus* "Corydoras pygmée", *Hyphessobrycon bentosi* "Tétra orné"), and eight names were
  capitalised after the first word ("Néon Bleu" → "Néon bleu"). A test on the demo snapshot keeps the common names
  of each catalogue unique.
- The README counted 121 globe ecoregions; the globe shows 183.
- Commons credits that ask to be credited under another name ("please credit me as author: …") now keep only that
  name.
- `make plants-fetch` deleted the iNaturalist photos of a plant gallery and could not read Commons titles written
  without `File:`; both are now kept.
- Photos: the Commons cache gave the same file to titles in non-Latin scripts and to titles differing only by case.
  Four fish (*Amatitlania nigrofasciata*, *Herichthys cyanoguttatus*, *Carinotetraodon travancoricus*, *Sewellia
  lineolata*) showed a photo of Java moss and three others a duplicate photo; the right photos are downloaded and
  credited again. Public-domain photos link to the Commons page on the public domain, and authors guessed by
  Commons ("No machine-readable author provided…") are reduced to the name.
- GBIF matching for genus names shared with another group (*Trichogaster*): the match is retried within
  ray-finned fishes instead of returning the kingdom.
- A local database created before a new optional column is now upgraded by the loaders instead of failing on
  every request.
- Footer: the "Suivre" heading sat on the same line as the Instagram link.
- Form labels were uppercased, which displayed "pH" as "PH"; the tank load read "0 / — points" without a volume.
- Catalogue: typing a search while a family filter was active erased the first letter typed.
- Simulator: the saved tank and water are read after the first render, which removes the hydration error
  (the whole page was re-rendered in the browser) when a tank had been saved; unreadable or blocked local
  storage no longer breaks the page.
- Fish search ignores accents and matches anywhere in the names ("pleco" finds "Pléco zèbre", "neon" finds
  "Faux-néon"); every word must match. The catalogue loads the list once and filters it in the browser.
- API: `%` and `_` are searched as plain text in `q` and `famille`, `/poissons/<id>` only accepts numbers,
  and the search no longer prints its SQL query.
- Each page now has its own browser title and description; fish pages use the fish's common name.
- "Retour" on a fish page opened from a shared link goes to the catalogue instead of leaving the site.
- Fish data checked against FishBase and Seriously Fish ([report](docs/data-sources-check.md)): 98 values
  corrected on 63 fish in `backend/corrections.py`, including water ranges (tiger barb, *Corydoras sterbai*,
  *Aborichthys elongatus*…), sizes, families (Serrasalmidae, Botiidae, Gastromyzontidae, Nemacheilidae,
  Nothobranchiidae), regions (Central America for platys and swordtails, new "Océanie" for rainbowfishes),
  behaviours (tiger barb, *Betta gladiator*, *Gambusia*…), misspelt names and wrong common names
  ("Poisson-zèbre" for the zebra pleco, "Poisson du paradis" for a killifish). "Cyprinidé" is normalized to
  "Cyprinidae". A species renamed by a correction keeps its row and id on re-import.
- Simulator: an empty volume field no longer empties the tank, and saved tanks are refreshed with the latest
  fish data; adding a species adds its minimum group.
- Mariposa (*Cichla ocellaris*), a 60 cm piscivore, was labelled "peu agressif"; it is now "prédateur".
- Simulator: the external hot-linked images are replaced by local ones; the unused pH range slider and
  debug logs are removed.
- Fish detail page crashed on a freshly imported database: the Excel import now fills `poisson.images`.
- Excel import tested the *Points* column instead of *Courant* before setting the water current.
- `/Simulation/starting` failed to build on case-sensitive file systems (`results.js` was in `app/simulation/`).
- `/cours` was not a valid React page and broke the production build.
- `Flask-Cors` was missing from `requirements.txt`.

### Security
- Next.js 13.4.7 → 13.5.11 (and `eslint-config-next`), which fixes the middleware authorization bypass
  (GHSA-f82v-jwr5-mffw) and the zod DoS; Vitest 3 → 4 and `npm audit fix` for the development tools.
  The remaining Next.js advisories (two critical) are fixed by the move to Next.js 16: `npm audit` reports
  0 vulnerabilities.

[Unreleased]: https://github.com/TheGreatArthur/aquariusproject/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/TheGreatArthur/aquariusproject/releases/tag/v1.0.0
