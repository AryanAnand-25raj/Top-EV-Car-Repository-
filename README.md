# Top-EV-Car-Repository-

An editorial, multi-page static directory covering **21 electric car manufacturers in India** (**Indian Auto Insights**), with dedicated manufacturer overview pages, detailed Electric Vehicle (EV) variant and specification hubs, model-specific local imagery, brand-inspired scoped color themes, and accessible vanilla JavaScript animations.

## Table of Contents

- [About](#about)
- [Features](#features)
- [Covered Manufacturers & Dedicated Pages](#covered-manufacturers--dedicated-pages)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Design System](#design-system)
- [Animations, Performance & Audio Feedback](#animations-performance--audio-feedback)
- [Accessibility](#accessibility)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)

## About

**Indian Auto Insights** catalogs electric passenger vehicles available or announced in India across **21 automotive manufacturers**. From the entry welcome page (`index.html`) and main catalog (`home.html`), every manufacturer card opens a dedicated brand overview page (`<slug>.html`) and links onward to a dedicated EV models & specifications page (`<slug>-ev.html`) containing variant tables, claimed range figures labeled by test standard (`ARAI/MIDC`, `WLTP`, `NEDC`), battery options, charging metrics, exterior color swatches, and photo galleries.

All data, pages, and assets run directly in any browser over `file://` or any static host (such as GitHub Pages) with zero build tools or backend dependencies.

## Features

- **Welcome Card & Main Directory**:
  - `index.html`: Entry welcome card with synthesized Web Audio API chime notification (respecting browser autoplay rules and `localStorage` mute state) and smooth transition into `home.html`.
  - `home.html`: Main EV directory featuring a hero canvas, 21 clickable manufacturer cards with locally hosted model photos, horizontal range snapshot strip, **Highlights** carousel, **About** counters, **FAQ** accordion, **Contact** section (with client-side form validation and repository details), and CTA banner.
- **42 Dedicated Brand & EV Specification Pages (`<slug>.html` & `<slug>-ev.html`)**:
  - Dedicated static overview page (`<slug>.html`) and dedicated Electric Vehicles catalog (`<slug>-ev.html`) for all **21 brands** (`tata-motors.html` / `tata-motors-ev.html` plus 20 additional manufacturers), plus reusable `brand.html` / `brand-ev.html` templates driven by `assets/js/brands-data.js`.
  - Each overview page includes breadcrumbs, brand summary, typewriter model cycling, marquee ticker, **Quick Facts**, EV lineup cards, horizontal range snapshot, brand-specific **Highlights** carousel, **Official Exterior Colors**, **FAQ** accordion, **Contact & Official Brand Channels** with validated `#contact-form`, **Notes & Data Sources** modal, and regulatory disclaimer (`Prices and specifications checked on 2026-12-07`, with unconfirmed data explicitly marked `TBA` or `Not available`).
  - Each `-ev.html` page includes interactive price-band and battery-size filters, deep-linked model cards (`#model-<id>`), variants & pricing tables, full technical specification tables, exterior paint swatches, and photo galleries.
- **Brand-Matched Floating Navigation & Page Palettes**:
  - `home.html`, `index.html`, `privacy.html`, `terms.html`, and `404.html` preserve the site's Indigo/Teal/Slate official theme with the floating pill header (`.island`) and mobile bottom dock (`.dock`).
  - Brand & EV pages (`html[data-brand="<slug>"]` in `assets/css/brand-page.css`) apply each manufacturer's official-inspired light/dark color palette across the floating `.island` navbar, mobile `.dock`, drawer, main content, modals, and footer.
- **Automotive UI Interaction Sounds (`assets/js/sound.js`)**:
  - Optional Web Audio API micro-sounds (`primary`, `secondary`, `brand`, `ev`, `toggle`, `accordion`, `drawer`, `success`, `error`, plus `data-sound="none"` opt-out) requiring zero audio files (`3,592` bytes gzipped).
  - Defaults **OFF** on first visit and under `prefers-reduced-motion: reduce`, with a navbar speaker toggle (`#ui-sound-toggle`), adjustable volume popover (`#sound-popover`), dismissible `"Enable click sounds?"` prompt, `60 ms` throttle, `localStorage` persistence, and automatic suspend on hidden tabs.
- **Dark & Light Themes**: Follows OS `prefers-color-scheme` on first visit, persists choice in `localStorage`, and applies pre-paint via inline `<head>` script to avoid flash of unstyled theme.
- **SEO & Static Readiness**: Open Graph tags, Twitter Card metadata, canonical URLs, `robots.txt`, `sitemap.xml` (45 HTML entries), `privacy.html`, `terms.html`, `404.html`, and `Top_car.html` redirect.

## Covered Manufacturers & Dedicated Pages

| Manufacturer | Brand Overview Page | EV Variants & Specs Page |
| --- | --- | --- |
| Tata Motors (`TATA.ev`) | `tata-motors.html` | `tata-motors-ev.html` |
| Mahindra Auto | `mahindra.html` | `mahindra-ev.html` |
| Maruti Suzuki (`e Vitara`) | `maruti-suzuki.html` | `maruti-suzuki-ev.html` |
| Toyota India | `toyota-india.html` | `toyota-india-ev.html` |
| Hyundai India | `hyundai-india.html` | `hyundai-india-ev.html` |
| MG Motor India | `mg-motor.html` | `mg-motor-ev.html` |
| BYD India | `byd-india.html` | `byd-india-ev.html` |
| Kia India | `kia-india.html` | `kia-india-ev.html` |
| Citroen India | `citroen-india.html` | `citroen-india-ev.html` |
| VinFast India | `vinfast-india.html` | `vinfast-india-ev.html` |
| Tesla India | `tesla-india.html` | `tesla-india-ev.html` |
| BMW India | `bmw-india.html` | `bmw-india-ev.html` |
| Mercedes-Benz India | `mercedes-benz.html` | `mercedes-benz-ev.html` |
| Audi India | `audi-india.html` | `audi-india-ev.html` |
| Volvo India | `volvo-india.html` | `volvo-india-ev.html` |
| Porsche India | `porsche-india.html` | `porsche-india-ev.html` |
| MINI India | `mini-india.html` | `mini-india-ev.html` |
| Jaguar India | `jaguar-india.html` | `jaguar-india-ev.html` |
| Rolls-Royce India | `rolls-royce.html` | `rolls-royce-ev.html` |
| Lotus Cars India | `lotus-cars.html` | `lotus-cars-ev.html` |
| Vayve Mobility | `vayve-mobility.html` | `vayve-mobility-ev.html` |

## Tech Stack

| Area | Technology |
| --- | --- |
| Markup | Semantic HTML5 (`50` static HTML pages) |
| Styling | Vanilla CSS (`styles.css`, `brand-page.css`, `animations.css`) |
| Scripting | Modular Vanilla JavaScript (`23` scripts in `assets/js/`, classic `<script defer>`) |
| Assets | Locally hosted `.jpg` photos and `.svg` favicon (`51` files in `assets/images/`) |
| Build Step | None (works offline over `file://` and on static hosts) |

## Project Structure

```text
.
├── index.html                  # Welcome card entry with notification & Web Audio chime
├── home.html                   # Main EV catalog (21 brand cards, Highlights, About, FAQ, Contact)
├── tata-motors.html            # Tata Motors brand overview
├── tata-motors-ev.html         # TATA.ev detailed models, variants & specs
├── <brand>.html / <brand>-ev.html  # 40 dedicated pages for the remaining 20 manufacturers
├── brand.html / brand-ev.html  # Reusable data-driven brand & EV page templates
├── privacy.html / terms.html   # Legal notice placeholder pages
├── 404.html / Top_car.html     # Custom 404 page and legacy URL redirect
├── assets/
│   ├── css/
│   │   ├── styles.css          # Core Indigo/Teal/Slate tokens, floating navbar, dock, sound UI, forms & layout
│   │   ├── brand-page.css      # Root [data-brand] official brand palettes (incl. navbar/dock/footer) & spec tables
│   │   └── animations.css      # Scroll reveals, frosted navbar state, carousel, marquee & transitions
│   ├── js/
│   │   ├── main.js             # Back-to-top button and client-side contact form validation + audio feedback
│   │   ├── sound.js            # Web Audio API UI interaction sound engine, config map, toggle & volume popover
│   │   ├── nav.js              # Floating navbar GPU spring-pill, active brand page highlight & scroll-spy
│   │   ├── welcome.js          # Welcome card toast, chime & navigation
│   │   ├── brands-data.js      # Registry of 20 manufacturer EV datasets
│   │   ├── brand-page.js       # Brand page filters, interactive model rendering & fallbacks
│   │   └── animations/         # 17 modular animation scripts (config, theme, loader, navbar, reveal,
│   │                           # parallax, typewriter, counter, carousel, hover, transitions, ui,
│   │                           # scrollEffects, heroCanvas, svgAnim, textEffects, init)
│   └── images/                 # 51 local EV model photos and favicon.svg
├── sitemap.xml                 # XML sitemap covering 45 primary HTML URLs
├── robots.txt                  # Search engine crawl rules
├── LICENSE                     # MIT License
└── README.md                   # Project documentation
```

## Getting Started

### Prerequisites

- Git
- Any modern web browser (Node.js is optional and only needed to run a local static server or `node --check`)

### Installation

```bash
git clone https://github.com/AryanAnand-25raj/Top-EV-Car-Repository-.git
cd Top-EV-Car-Repository-
```

### Run locally

Open `index.html` or `home.html` directly in your browser (`file://`), or serve the repository locally with Node.js:

```bash
npx serve .
```

## Design System

The site's core pages (`home.html`, `index.html`, `privacy.html`, `terms.html`, `404.html`) use one primary brand hue (Indigo) with slate-tinted neutrals and a teal status accent (`assets/css/styles.css`), while each manufacturer page applies official-inspired brand tokens at `html[data-brand="<slug>"]` (`assets/css/brand-page.css`) across the floating navbar, dock, main content, modals, and footer.

| Token | Light | Dark | Used for |
| --- | --- | --- | --- |
| `--bg` | `#F6F7FB` | `#0C0E17` | Page background |
| `--bg-2` | `#ECEEF6` | `#141826` | Alternating bands and surface accents |
| `--surface` | `#FFFFFF` | `#161B2B` | Cards, floating navbar, form inputs |
| `--border` | `#D9DDEA` | `#262D42` | Dividers and 1px card hairlines |
| `--border-strong` | `#7C8499` | `#6C7692` | Input outlines and controls |
| `--text` | `#151A2E` | `#EEF0F7` | Headings |
| `--text-2` | `#353D57` | `#C5CBDB` | Body copy |
| `--text-muted` | `#5A6278` | `#9AA2B8` | Secondary captions and notes |
| `--primary` | `#4338CA` | `#5256E0` | Primary buttons, focus indicators, rules |
| `--primary-text` | `#4338CA` | `#A5B4FC` | Inline links |
| `--accent` | `#0F766E` | `#2DD4BF` | Live status indicator and accents |
| `--success` / `--warning` / `--danger` | `#047857` / `#92400E` / `#B91C1C` | `#34D399` / `#FBBF24` / `#F87171` | Validation and form feedback |

- **Typography**: `Fraunces` for headings and `Source Sans 3` for body text (`display=swap`), with system font fallbacks and fluid `clamp()` sizing.
- **Spacing & Radius**: `4px`/`8px` spacing scale, `8px` (`--radius`) on cards, buttons, and inputs, and pill radius (`--radius-pill: 999px`) on the `.island` navbar and `.dock`.

## Animations, Performance & Audio Feedback

All motion scripts under `assets/js/animations/` animate GPU-composited `transform` and `opacity` properties, pause off-screen loops via `IntersectionObserver` and `visibilitychange`, avoid per-frame layout reads/style recalculations, and respect `prefers-reduced-motion: reduce`:

- **Scroll Reveals & Progress**: One-shot `IntersectionObserver` reveals, staggered card entrances, split-text heading reveals, cached scroll measurement in horizontal strips, and GPU `will-change` reading-progress bar.
- **Navbar & Page Transitions**: Frosted scroll state (`.island.is-scrolled`), hide-on-scroll-down / show-on-scroll-up behavior, GPU `translate3d` spring-pill indicator (with active `Cars` link highlight on brand pages), and View Transitions API page fades with offline `file://` fallback.
- **Interactive Modules**: Fast preloader dismissal (`DOMContentLoaded` + `350 ms` cap), parallax orbital accent, lightweight hero canvas (cached theme tokens via `MutationObserver`), off-screen paused typewriter & marquee ticker, timer-based Highlights carousel, modal focus traps, reflow-free FAQ accordions, and batched `rAF` card tilt, magnetic buttons, and settled-idle cursor follower.
- **UI Sound Controls (`assets/js/sound.js`)**: Lazily creates an `AudioContext` on user gesture (never autoplays on load), supports `data-sound="primary|secondary|brand|ev|toggle|none"` overrides, persists mute/volume in `localStorage`, and exposes `window.SiteSound.config` for tuning or disabling individual cues.

## Accessibility

- Semantic `<header>`, `<nav>`, `<main>`, `<section>`, and `<footer>` landmarks across all pages
- Keyboard-accessible links, accordions, carousel controls, modals with focus trapping, and visible focus outlines
- "Skip to content" links on every page
- Explicit test-cycle labeling (`ARAI/MIDC`, `WLTP`, `NEDC`) and descriptive `alt` attributes on all local car photos
- Zero inline CSS (`style="..."`) and zero `!important` rules in stylesheets

## Deployment

1. Push changes to the `main` branch on GitHub.
2. Open **Settings > Pages** and configure deployment from the `main` branch (`/` root).
3. GitHub Pages serves `index.html` at the site root and resolves all static brand pages (`<slug>.html`, `<slug>-ev.html`) and local `assets/` paths directly.

## Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Update specifications or assets (`assets/js/brands-data.js`, `assets/images/`, or dedicated pages) and verify syntax (`node --check`).
4. Commit your changes: `git commit -m "Describe your update"`
5. Push your branch and open a Pull Request.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## Contact

- Open an issue or pull request on [github.com/AryanAnand-25raj/Top-EV-Car-Repository-](https://github.com/AryanAnand-25raj/Top-EV-Car-Repository-/issues).
- Or use the `#contact` form on `home.html` or any manufacturer page (`<slug>.html#contact`) to note spec, variant, or pricing updates.
