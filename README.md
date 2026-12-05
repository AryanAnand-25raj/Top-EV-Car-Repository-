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

- Single-page layout with header, car card grid and footer
- Flexible card grid that wraps to fit the screen width
- Each card has an image, the car name and a link to the manufacturer
- Sticky header
- Meta description and Open Graph tags; lazy-loaded images
- Custom 404 page, `sitemap.xml` and `robots.txt`
- No build step or dependencies: one self-contained HTML file

## Tech Stack

| Area | Technology |
| --- | --- |
| Markup | HTML5 |
| Styling | Plain CSS (inline `<style>` block) |
| Scripting | None |
| Framework | None |
| Hosting | Any static host (for example GitHub Pages) |

## Project Structure

```
.
├── index.html     # The whole site: markup, styles and script
├── Top_car.html   # Redirects to index.html (old URL)
├── 404.html       # Custom not-found page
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

Open `index.html` in your browser, or use a local server:

```bash
npx serve .
```

## Design System

- **Colors:** dark header/footer (`#222`), light background (`#f4f4f4`), white cards, red accent for links (`#e23744`)
- **Fonts:** Arial, sans-serif
- **Components:** header, cards (image, title, link), footer
- Styles live in the `<style>` block at the top of `index.html`.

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
