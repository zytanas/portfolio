Portfolio

Personal portfolio of Julia Almoite, UI/UX Engineer & QA.

**Live:** [juliaalmoite.netlify.app](https://juliaalmoite.netlify.app)

---

## ■ Stack

- **Framework:** Vue 3 + Vite (plain JavaScript)
- **Prerendering:** vite-ssg (static output)
- **Hosting:** Netlify

## ■ Design System

Dark only, one scrolling page, with glass surfaces over a fixed film grain.

| Token      | Value                                                                                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Ground     | `#08080a`, text `#ededee`, muted `#8d8d94`, dim `#4c4c54`, hairline `rgba(255,255,255,.08)`                                                            |
| Accent     | Blue `#3d82e8` / `#7db3f5` / `#2556b3`                                                                                                                 |
| Typography | Inter Tight (UI and headings), Instrument Serif italic (occasional emphasis), JetBrains Mono (small labels)                                            |
| Surfaces   | One `.glass` style in `src/assets/main.css`: translucent gradient, `backdrop-filter: blur(18px) saturate(150%)`, 1px light border, inner top highlight |
| Icons      | `lucide-vue-next`                                                                                                                                      |

**Motion:** one `requestAnimationFrame` loop in `src/composables/useScrollScenes.js`. Each section registers a scene that writes CSS custom properties while it is on screen; the CSS animates transform, opacity, filter and clip-path only. Simple reveals use CSS scroll-driven animations (`animation-timeline: view()`) where supported. The prerendered page is a plain static layout: `html.scenes` switches the pinned, scroll-linked one on, and never with `prefers-reduced-motion: reduce`.

## ■ Sections

- **Hero** (`#top`): a cursor-following spotlight on the headline, four pinned project cards that jump to their project, and an exit on scroll.
- **About** (`#about`, `#experience`): portrait, the bio brightening word by word, and the experience list.
- **Work** (`#work`): ten projects in a pinned scroll sequence, with a progress rail and counter.
- **Kind words** (`#recs`): recommendations as glass cards that stack as you scroll.
- **Contact** (`#contact`): email, LinkedIn and GitHub links, and the contact form on Netlify Forms.
- **Case study:** `/work/vibeteams`.

`/selected-work`, `/recommendation` and `/about` redirect (301) to `/#work`, `/#recs` and `/#about`.

All copy comes from `src/data/*`. Project screenshots live in `src/assets/images/work/` (see the README there).

## ■ Checks

```bash
cd jz-portfolio
npx vite-ssg build            # build without the prebuild step, which rewrites the tracked logo and OG files
npm run sitemap && npm run verify   # sitemap/robots, then the prerender check
node scripts/audit-layout.mjs # overflow and fit at 1440/1024/768/390, with and without reduced motion (needs local Chrome or Edge)
```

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
