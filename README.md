# Top-EV-Car-Repository-

## Table of Contents

- [About](#about)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Design System](#design-system)
- [Accessibility](#accessibility)
- [Deployment](#deployment)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)

## About

A simple single-page website listing top electric cars available in India (2025) from listed automotive manufacturers. Each car is shown as a card with a photo and a link to the maker's official website. Visitors should browse the cards and follow a link to learn more about a car.

## Features

- Welcome card as the first page (`index.html`) with an "Enter the site" button that opens the main site (`home.html`)
- Welcome notification (toast) with a short synthesized chime (Web Audio API, no audio file). Browsers block sound until the visitor interacts, so it plays on the first click or key press if autoplay is blocked. A sound on/off button is saved in `localStorage`.
- Responsive layout (320px to large desktop)
- Sticky navbar with mobile "Menu" button, current-section highlight and a call-to-action
- Hero, cars grid, About, contact form (validation only, no backend yet), call-to-action banner and footer
- Dark and light themes (follows the OS setting, toggle saved in `localStorage`)
- Subtle motion: staggered hero with a blur-to-sharp heading, scroll reveals, image mask reveal, scroll progress bar and a hide-on-scroll navbar. All of it is disabled with `prefers-reduced-motion`.
- Privacy and Terms placeholder pages, custom 404 page, back-to-top button
- SEO basics: meta description, Open Graph tags, canonical links, `sitemap.xml`, `robots.txt`
- No build step or dependencies: plain HTML, CSS and JavaScript

## Tech Stack

| Area | Technology |
| --- | --- |
| Markup | HTML5 |
| Styling | Plain CSS (`assets/css/styles.css`) |
| Scripting | Vanilla JavaScript (`assets/js/main.js`) |
| Framework | None |
| Hosting | Any static host (for example GitHub Pages) |

## Project Structure

```
.
├── index.html       # Welcome card (first page) with notification and chime
├── home.html        # Main site (hero, cars, about, contact, CTA)
├── privacy.html     # Privacy Policy (placeholder text)
├── terms.html       # Terms (placeholder text)
├── 404.html         # Custom not-found page
├── Top_car.html     # Redirects to home.html (old URL)
├── assets/
│   ├── css/styles.css   # Design tokens and components
│   ├── js/main.js       # Theme, menu, form validation, motion
│   ├── js/welcome.js    # Welcome toast, chime and hand-off to home.html
│   └── images/          # Car photos and favicon
├── sitemap.xml
├── robots.txt
├── LICENSE
└── README.md
```

## Getting Started

### Prerequisites

- Git
- A web browser (Node.js is only needed for the optional local server)

### Installation

```bash
git clone https://github.com/AryanAnand-25raj/Top-EV-Car-Repository-.git
cd Top-EV-Car-Repository-
```

### Run locally

Open `index.html` (the welcome card) in your browser, or use a local server:

```bash
npx serve .
```

## Design System

One brand hue (indigo) with tinted neutrals and a single teal accent, in a light and a dark theme. Every colour is a CSS variable in `assets/css/styles.css`; components use only the semantic tokens (`--bg`, `--surface`, `--border`, `--text`, `--text-muted`, `--primary`, `--primary-hover`, `--accent`, `--success`, `--warning`, `--danger`).

| Token | Light | Dark | Used for |
| --- | --- | --- | --- |
| `--bg` | `#F6F7FB` | `#0C0E17` | Page background |
| `--bg-2` | `#ECEEF6` | `#141826` | Bands, hover fills, placeholders |
| `--surface` | `#FFFFFF` | `#161B2B` | Cards, navbar, form fields |
| `--border` | `#D9DDEA` | `#262D42` | Dividers and card borders |
| `--border-strong` | `#7C8499` | `#6C7692` | Input outlines, buttons (3:1 minimum) |
| `--text` | `#151A2E` | `#EEF0F7` | Headings |
| `--text-2` | `#353D57` | `#C5CBDB` | Body text |
| `--text-muted` | `#5A6278` | `#9AA2B8` | Secondary text |
| `--primary` | `#4338CA` | `#5256E0` | Primary buttons, rules, focus |
| `--primary-text` | `#4338CA` | `#A5B4FC` | Links |
| `--accent` | `#0F766E` | `#2DD4BF` | Live status dot |
| `--success` / `--warning` / `--danger` | `#047857` / `#92400E` / `#B91C1C` | `#34D399` / `#FBBF24` / `#F87171` | Form messages and states |

Contrast was checked against WCAG 2.2 AA: body text is at least 4.5:1 and UI borders and focus indicators at least 3:1 in both themes.

- **Type:** Fraunces for headings and Source Sans 3 for body, both loaded from Google Fonts with `display=swap`. The system font stack is the fallback. Headings use a fluid `clamp()` scale.
- **Shape:** one radius (`--radius`, 8px) for cards, buttons, inputs and panels. The floating navbar and the mobile dock are pills.
- **Theme:** the first visit follows the OS setting, the navbar toggle saves the choice in `localStorage`, and a small inline script in `<head>` sets the theme before first paint.

## Accessibility

- Semantic `header`, `main` and `footer` elements
- "Skip to content" link
- Visible keyboard focus outline
- Respects `prefers-reduced-motion`
- Alt text on car images
- Keyboard-reachable links

## Deployment

1. Push your code to GitHub.
2. Enable GitHub Pages for the repository (or connect it to another static host).
3. In Settings > Pages, choose the `main` branch and the root folder. GitHub Pages serves `index.html` at the site root. Changes show only after they are merged into `main` and the Pages build finishes.

## Roadmap

- Add more electric car models
- Host images locally instead of hotlinking
- Add price, range and battery details to each card

## Contributing

1. Fork the repository
2. Create a branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push: `git push origin feature/your-feature`
5. Open a Pull Request

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## Contact

Open an issue on the [repository](https://github.com/AryanAnand-25raj/Top-EV-Car-Repository-/issues).
