# Aquarius

> Browse 345 freshwater aquarium fish, 21 shrimps, crabs, snails and crayfish, and 136 aquarium plants, and check whether the species you pick can live
> together in your tank.

[![CI](https://github.com/TheGreatArthur/aquariusproject/actions/workflows/ci.yml/badge.svg)](https://github.com/TheGreatArthur/aquariusproject/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

![Home page](docs/screenshots/home.png)

**Live site:** [aquarius-pro.com](https://aquarius-pro.com) (API: [aquarius-api.vercel.app](https://aquarius-api.vercel.app/poissons/familles))

## Features

- **Fish catalogue** — 345 species with water parameters (pH, GH, temperature), size, behaviour, lifespan and
  Creative Commons photos credited to their authors.
- **Fish profiles** — for each species, a French text on its description and naming, natural habitat and
  behaviour, with a range map (native countries, GBIF observations, rivers and lakes) and its IUCN status,
  written from FishBase, Seriously Fish and GBIF; the data itself was checked against the same sources
  ([report](docs/data-sources-check.md)).
- **Invertebrate catalogue** — 21 shrimps, crabs, snails and crayfish with the same structure as the fish: water
  parameters, size, minimum tank, behaviour, range map, habitat, and maintenance, feeding and reproduction advice
  ([ADR 0012](docs/adr/0012-invertebrates-like-fish.md)).
- **Plant catalogue** — 136 species, forms and cultivars (Anubias, Java fern, Cryptocoryne, Rotala, Bacopa,
  Ludwigia, mosses, floating plants…) with pH, KH, tolerated and ideal temperature, light, growth, height,
  placement and propagation, French texts, and three free-licensed photos each with their credits. The data is
  scraped from Flowgrow, Tropica and GBIF, the photos from Wikimedia Commons and iNaturalist
  ([ADR 0009](docs/adr/0009-plants-scraped-data-and-free-photos.md)). The pages are built like the fish ones, with
  a range map of the native countries (World Checklist of Vascular Plants, Kew), the countries where the plant was
  introduced, and GBIF observations ([ADR 0013](docs/adr/0013-plants-like-fish-native-range.md)).
- **World globe** on the home page — turn it in any direction, pick one of the 183 freshwater ecoregions where the
  catalogue fish live (Rio Negro, Lake Malawi, Mekong Delta…) and see its species and their observations
  ([ADR 0010](docs/adr/0010-home-globe-freshwater-ecoregions.md)).
- **Biotopes** — eleven natural habitats (Rio Negro, Xingu rapids, Lake Malawi, Lake Tanganyika rocks and shell
  beds, Western Ghats rivers, Usumacinta basin…): their water from published measurements, the catalogue species
  living there, photos of the wild and of public tanks, YouTube videos of biotope tanks loaded on click, and an
  example tank checked by the simulator ([ADR 0020](docs/adr/0020-biotopes.md), [ADR 0021](docs/adr/0021-biotope-videos-and-more-habitats.md)).
- **Instant search** by common name, scientific name, family, genus or behaviour (accents ignored), plus a
  filter by family.
- **Modern, responsive UI** — dark and light themes (following the system until you pick one) with Tailwind CSS,
  subtle scroll animations, respecting *reduced motion*.
- **French, English and Japanese** — the whole site under `/en` and `/ja`, with a language menu in the header:
  interface, simulator alerts, species names and texts, and the practical guide
  ([ADR 0015](docs/adr/0015-english-version-and-light-theme.md), [ADR 0017](docs/adr/0017-japanese-and-translated-content.md)).
- **Family showcase** on the home page linking to each family's fish.
- **Tank simulator** — enter your tank volume and water (or pick a typical water), then add fish, plants and
  invertebrates from one searchable list; the tank is checked by [23 compatibility rules](docs/compatibility-rules.md)
  (shared water, predation, shrimps eaten by fish, crayfish and assassin snails, plant light and plant eaters,
  temperament, current, group size, overpopulation…) with blocking / warning / info levels, and each species shows
  its risks before you add it ([ADR 0014](docs/adr/0014-simulator-fish-plants-invertebrates.md)).
- **Practical guide** — six French courses (nitrogen cycle, water parameters, equipment, plants and decor,
  maintenance, introducing and feeding fish) with diagrams computed from published formulas, two calculators
  (free ammonia, equipment for a given volume) and the sources of every figure.
- **Contact form** posted to the API, which mails it over SMTP straight to the publisher's own mail server: no
  third-party form service, no credentials in the browser, a honeypot and an hourly limit against spam
  ([ADR 0022](docs/adr/0022-contact-form-through-the-api.md)). Terms of use, legal notice and privacy policy at `/cgu`.

| Fish list | Fish detail | Simulator |
|---|---|---|
| ![Fish list](docs/screenshots/fish-list.png) | ![Fish detail](docs/screenshots/fish-detail.png) | ![Simulator](docs/screenshots/simulation.png) |

| Plant list | Plant detail |
|---|---|
| ![Plant list](docs/screenshots/plant-list.png) | ![Plant detail](docs/screenshots/plant-detail.png) |

![Globe of freshwater ecoregions on the home page, with the Rio Negro selected](docs/screenshots/globe.jpg)

![Natural habitat section of a fish profile, with its range map](docs/screenshots/fish-profile.jpg)

![A course of the practical guide, with the free ammonia table and calculator](docs/screenshots/guide.jpg)

## Architecture

```mermaid
flowchart LR
    Browser["Browser<br/>React + SWR"] -->|"/api/*"| Next["Next.js 16<br/>App Router"]
    Next -->|"rewrite to BACKEND_URL"| Flask["Flask API<br/>Flask-SQLAlchemy"]
    Flask --> DB[("SQLite (default)<br/>or MySQL / PostgreSQL")]
    Excel["db.xlsx<br/>(source of truth)"] -->|"import_excel.py"| DB
    Sources["Flowgrow · Tropica · GBIF · WCVP<br/>Wikimedia Commons"] -->|"tools/fetch_plants.py"| Plants["data/plants<br/>+ plant_sources.json"]
    Plants -->|"plants.py"| DB
    FEOW["FEOW ecoregions<br/>(cache only)"] -->|"tools/build_ecoregions.py"| Zones["public/maps/ecoregions.json"]
    Next -->|"static"| Zones
    Next -->|"static"| Images["public/images · public/invertebrates · public/plants"]
```

The browser only talks to Next.js; Next.js proxies `/api/*` to Flask, which serves JSON from the database.
The data is maintained in an Excel workbook and loaded with `make import`. See the [ADRs](docs/adr/) for the reasoning.

| Endpoint | Description |
|---|---|
| `GET /poissons` | All fish with their family, genus and behaviour names (the site searches and filters this list) |
| `GET /poissons/<id>` | One fish, including its images |
| `GET /poissons/familles` | All families, sorted |
| `GET /invertebres` | All invertebrates with their main photo, sorted by common name |
| `GET /invertebres/<id>` | One invertebrate, with its profile, photo credits and sources |
| `GET /plantes` | All plants with their main photo, sorted by common name |
| `GET /plantes/<id>` | One plant, with its texts, photo credits, sources, native and introduced countries and map points |
| `POST /contact` | Contact form message (JSON: `nom`, `prenom`, `email`, `sujet`, `message`), mailed over SMTP; 400 with the invalid fields, 429 above the hourly limit, 503 when no mail server is configured |

## Tech stack

- **Front end:** Next.js 16, React 19, TypeScript (`lib/`, strict) and JavaScript, Tailwind CSS, Framer Motion,
  lucide-react, SWR, react-hook-form
- **Back end:** Python 3.11, Flask, SQLAlchemy 2, Alembic, openpyxl; BeautifulSoup and Pillow for the data tools
- **Quality:** pytest + pytest-cov, ruff, Vitest, ESLint, Playwright, GitHub Actions

## Quick start

Prerequisites: **Python 3.11+**, **Node.js 20.9+**, `make`.

```bash
make dev
```

This installs the dependencies, creates `backend/config.py` and `frontend/.env.local` from their templates, and
starts the API on <http://localhost:5001> (not 5000, which macOS reserves for AirPlay) and the site on
<http://localhost:3000>.

To load the fish data, put the workbook at `backend/db.xlsx`, then:

```bash
make import
```

The import cleans and normalizes the workbook's labels, applies the reviewed corrections and loads the fish
profiles from `backend/data/`; run `make audit` to list values that look wrong
([docs/data-audit.md](docs/data-audit.md)) and `make sources` to compare the base with FishBase and
Seriously Fish (see [ADR 0006](docs/adr/0006-fish-profiles-and-sources.md) to add a species' profile).
The import then loads the species described by files in `backend/data/fish/` (`make fish` reloads them alone;
see [ADR 0011](docs/adr/0011-fish-added-as-data-files.md) to add a species and its photos), and the invertebrates of
`backend/data/invertebrates/` (`make invertebrates`, [ADR 0012](docs/adr/0012-invertebrates-like-fish.md)).
`make ecoregions` places the fish in their freshwater ecoregions for the home page globe
([ADR 0010](docs/adr/0010-home-globe-freshwater-ecoregions.md)). The import also loads the plants of `backend/data/plants/` (`make plants` reloads them alone); `make plants-fetch`
scrapes their data, native range and photos again (see [ADR 0009](docs/adr/0009-plants-scraped-data-and-free-photos.md)
to add a plant, [ADR 0013](docs/adr/0013-plants-like-fish-native-range.md) for the range), and `make occurrences`
refreshes the map points of fish, invertebrates and plants.
Run `make help` for all commands. Configuration:

| Variable | Where | Default |
|---|---|---|
| `AQUARIUS_DSN` | backend | `sqlite:///backend/aquarius.db` |
| `AQUARIUS_EXCEL_FILE` | backend | `backend/db.xlsx` |
| `BACKEND_URL` | `frontend/.env.local` | `http://localhost:5001` |
| `CONTACT_SMTP_HOST`, `CONTACT_SMTP_PORT`, `CONTACT_SMTP_USER`, `CONTACT_SMTP_PASSWORD`, `CONTACT_TO`, `CONTACT_FROM` | backend (environment) | empty: the contact form answers that it is not connected yet. Port 465 (TLS, default) or 587 (STARTTLS); `CONTACT_FROM` defaults to the SMTP user |
| `NEXT_PUBLIC_SITE_URL` | front-end build | `http://localhost:3000` (canonical URL of the sitemap and share images) |

## Tests

```bash
make test   # backend (pytest) and front-end (Vitest) tests
make lint   # ruff + ESLint
make build  # production build of the front end
cd frontend && npm run e2e  # browser journeys (Playwright, first run: npx playwright install chromium)
```

The end-to-end tests build their own database from the versioned data files (no workbook needed), start the API
on port 5055 and a production build of the front end on port 3055, then follow a visitor from the catalogues to a
species page and through the simulator and its alerts.

CI runs the same checks on every pull request and on pushes to `main`.

## Deployment

The site runs on Vercel as two projects built from this repository ([ADR 0018](docs/adr/0018-demo-on-vercel.md)),
aquarius-demo for the site, served at [aquarius-pro.com](https://aquarius-pro.com), and
[aquarius-api](https://aquarius-api.vercel.app) for the API. The domain is registered at Infomaniak, which keeps its
DNS zone and the `admincontact@` mailbox: two A records and a `www` CNAME point to Vercel, and `www` and
`aquarius-demo.vercel.app` redirect to the domain.

| Project | Root directory | Environment variables |
|---|---|---|
| Site (Next.js) | `frontend` | `BACKEND_URL` = the API's address, `NEXT_PUBLIC_SITE_URL` = the site's address |
| API (Flask) | `backend` | the `CONTACT_*` mail server settings above, with an Infomaniak device password (not the mailbox password) as `CONTACT_SMTP_PASSWORD`; without `config.py`, the API reads the snapshot `backend/demo/aquarius.db` |

Both redeploy on every push to `main`. When the data changes, refresh the snapshot before merging:

```bash
make import && make demo-db   # then commit backend/demo/aquarius.db
```

## Architecture decisions

- [0001 — Next.js front end + Flask API](docs/adr/0001-tech-stack.md)
- [0002 — SQL database fed from an Excel workbook, SQLite by default](docs/adr/0002-database-and-excel-import.md)
- [0003 — UI redesign: Tailwind CSS and Framer Motion](docs/adr/0003-ui-redesign-tailwind.md)
- [0004 — Data normalization, reviewed corrections and audit](docs/adr/0004-data-normalization-and-audit.md)
- [0005 — Compatibility rules engine with severities](docs/adr/0005-compatibility-rules-engine.md)
- [0006 — Fish profiles, reference sources and range maps](docs/adr/0006-fish-profiles-and-sources.md)
- [0007 — Upgrade to Next.js 16 and React 19](docs/adr/0007-nextjs-16-react-19.md)
- [0008 — Practical guide written as data, with computed diagrams](docs/adr/0008-practical-guide-content.md)
- [0009 — Aquarium plants: scraped growing data and free-licensed photos](docs/adr/0009-plants-scraped-data-and-free-photos.md)
- [0010 — Home page globe of freshwater ecoregions](docs/adr/0010-home-globe-freshwater-ecoregions.md)
- [0011 — More fish: species added as data files, with the workbook's house rules](docs/adr/0011-fish-added-as-data-files.md)
- [0012 — Invertebrates stored and served like fish](docs/adr/0012-invertebrates-like-fish.md)
- [0013 — Plant pages built like fish pages, with a native range map](docs/adr/0013-plants-like-fish-native-range.md)
- [0014 — One simulator for fish, plants and invertebrates](docs/adr/0014-simulator-fish-plants-invertebrates.md)
- [0015 — English version under /en and a light theme](docs/adr/0015-english-version-and-light-theme.md)
- [0016 — Incremental migration of the front end to TypeScript](docs/adr/0016-typescript-incremental-migration.md)
- [0017 — Japanese version, translated species data and guide, language menu](docs/adr/0017-japanese-and-translated-content.md)
- [0018 — Public demo on Vercel, API reading a versioned database snapshot](docs/adr/0018-demo-on-vercel.md)
- [0019 — Species pages rendered on the server, one catalogue component](docs/adr/0019-species-pages-rendered-on-the-server.md)
- [0020 — Biotopes: natural habitats grouping species, written as data from published measurements](docs/adr/0020-biotopes.md)
- [0021 — Biotope tank videos from YouTube, loaded on click, and five more habitats](docs/adr/0021-biotope-videos-and-more-habitats.md)
- [0022 — Contact form sent by the API over SMTP to the publisher's mail server](docs/adr/0022-contact-form-through-the-api.md)
- [0023 — Thumbnails built with the site instead of Vercel image optimization](docs/adr/0023-prebuilt-thumbnails.md)

## Roadmap & known limitations

- Species texts exist in three languages: a correction must be made in each (`backend/data/i18n/`, `content/cours/`).
- Compatibility rules run in the browser and are indicative, not expert advice.

## Credits & license

Built by Arthur Litschig, with guidance from Laurent Daverio. Released under the [MIT License](LICENSE).

The globe zones (`frontend/public/maps/ecoregions.json`) are derived from Freshwater Ecoregions of the World,
© 2008 The Nature Conservancy and World Wildlife Fund, Inc. ([www.feow.org](https://www.feow.org); Abell et al. 2008,
BioScience 58(5): 403-414), used for non-commercial, educational purposes under its own terms, not under the MIT
licence. Base maps: Natural Earth (public domain).

Plant photos come from Wikimedia Commons and iNaturalist and keep their own licences (CC0, public domain, CC BY,
CC BY-SA): each author and licence is shown on the plant's page and listed in `backend/data/plant_sources.json`.

Fish photos are credited the same way (`backend/data/fish_photos.json`). Those of a few species, from iNaturalist and
Flickr, are under CC BY-NC or CC BY-NC-SA (`backend/data/workbook_photos_externes.json`): they cannot be used commercially.
Four fish still have pictures of unknown origin ([list](docs/data/data-completion-2026-10-10.md)), not covered by any licence here.
