Portfolio

Personal portfolio of Julia Almoite, UI/UX Engineer & QA.

**Live:** [juliaalmoite.netlify.app](https://juliaalmoite.netlify.app)

---

## ■ Stack

- **Framework:** Vue 3 + Vite (plain JavaScript)
- **Prerendering:** vite-ssg (static output)
- **Hosting:** Netlify

## ■ Design System

The site is set as a newspaper, and turning the page is the navigation:

| Token | Value |
| --- | --- |
| Paper | Newsprint (`#eee6d3` warm by default; grey and bluish stock for the other inks) with an SVG grain |
| Night edition | Inverted press run: warm off-white on deep warm black |
| Accent (only) | Press red (`#9a2b1d` by day) for kicker tabs and pressed states |
| Typography | Oswald (headlines, caps), Newsreader (body), JetBrains Mono (folios, labels) |
| Grammar | Column rules, folio bars, kicker tabs, drop caps, halftone photos |

**Day / night edition:** press `T` anywhere on the site.

**Flip book:** every route is a `FlipBook` (`src/components/paper`) driven by `useFlipBook`. With JavaScript it turns 3D pages on wheel, keys, swipe, dog-ear corners or the section tabs; without it, the same prerendered HTML is a normal stacked newspaper.

## ■ Sections

- **Preloader** — "going to press": the logo prints in behind a scan line. Displays for a minimum of 1750ms on first visit; a `sessionStorage` flag triggers a condensed replay on same-session refresh.
- **A1 Front Page** — masthead, the claim as lead headline, halftone portrait, By the numbers, stack ticker.
- **B1 What I Do** · **C1 Case Studies** · **C2 The Long Read** (VibeTeams) · **D1 The Record** · **E1 The Toolbox** · **F1 Letters to the Editor** · **G1 Classifieds** (contact coupon on Netlify Forms).
- **Supplements** — `/selected-work` (every project) and `/recommendation` (every letter), as their own books.

All copy comes from `src/data/*`; page order and the homepage cut live in `src/data/edition.js`.

## ■ Getting Started

```bash
# install dependencies
npm install

# run the dev server
npm run dev

# build the static site
npm run build

# preview the production build
npm run preview
```

## ■ Deployment

The site deploys to Netlify. Pushes to `main` trigger a build, and the prerendered static output is published.

<!-- Update these to match your Netlify settings -->
- **Build command:** `npm run build`
- **Publish directory:** `dist`

## ■ Branch Naming

`type/short-description`, e.g. `feat/seo-improvements`, `fix/contact-mobile-layout`, `chore/update-deps`.

---

© Julia Almoite
