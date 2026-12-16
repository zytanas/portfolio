# Redesign audit: current codebase vs. scroll mockup v2

Date: 2026-12-16 · Branch `main` @ `597070d` · Reference: `reference/julia-portfolio-scroll-mockup-v2.html`

Read-only audit. No source file was changed. The build was run as `npx vite-ssg build` plus the sitemap and verify scripts, not as `npm run build`, because the `prebuild` hook rewrites tracked files (`src/assets/images/julia-logo.svg`, `public/og-image.svg`, `public/og-image.png`). After the run, `git status` shows only the untracked `reference/` folder.

All paths below are relative to `jz-portfolio/` unless they start with `docs/` or `reference/`.

---

## 1. Stack summary

| Item | Current state |
| --- | --- |
| Framework | **Vue 3.5 + Vite 7.3**. Not Nuxt. Router: `vue-router` ^5.0.1 |
| Prerender | **vite-ssg ^28.3**. `src/main.js` exports `createApp = ViteSSG(App, { routes, scrollBehavior })`. `dirStyle: 'nested'`, `formatting: 'minify'`, `beastiesOptions: false` (critical CSS disabled on purpose, see `vite.config.js`) |
| Prerendered routes | `/`, `/selected-work`, `/recommendation`, from `INDEXABLE_ROUTES` in `src/data/site.js` (also used for the sitemap and the verify script). `/about` is a scaffold stub: routed, not prerendered, marked `noindex` |
| Head/meta | `@unhead/vue` ^2.1 (listed as a devDependency) through `src/composables/usePageMeta.js` |
| Language | **Plain JavaScript. No TypeScript files, no `lang="ts"`, no `@ts-` directives.** `jsconfig.json` only. Some JSDoc type comments are used (`/** @type {import('vue').Ref<…>} */` in `Classifieds.vue`, `@param` in `usePageMeta.js`). That is JS with comments, not TS. `tailwind.config.js` `content` globs include `ts,tsx` (harmless) |
| Package manager | **npm** (`package-lock.json`). Local: Node v24.13.0, npm 11.6.2. `engines.node`: `^20.19.0 \|\| >=22.12.0`. No `.nvmrc` and no `NODE_VERSION` in `netlify.toml`, so Netlify uses its default Node version |
| Repo layout | Two `package.json` files. The root one only proxies `dev/build/preview` into `jz-portfolio/` and lists **`lucide-vue-next` ^0.564, which nothing imports**. The app is `jz-portfolio/` |
| Netlify | `netlify.toml`: `command = "npm run build"`, `publish = "dist"`, `SECRETS_SCAN_OMIT_KEYS = "VITE_SUPABASE_URL,VITE_SUPABASE_ANON_KEY"`, one unforced SPA fallback `/* → /index.html 200`. The same rule is duplicated in `public/_redirects`. Both files warn against adding `force`/`!` |
| Build hooks | `prebuild`: `logo` (writes `src/assets/images/julia-logo.svg`) and `og-image` (writes `public/og-image.svg` and `.png` via sharp). `postbuild`: `sitemap` (writes `dist/sitemap.xml` and `dist/robots.txt`) and `verify` (`scripts/verify-prerender.mjs`, which checks the newspaper DOM) |
| Env | `.env.example`: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, optional `VITE_SITE_URL` (default `https://juliaalmoite.netlify.app`) |

### Dependencies relevant to the redesign

| Category | Present | Notes |
| --- | --- | --- |
| Animation (GSAP, Lenis, motion, @vueuse/motion…) | **None** | All motion is hand-written CSS plus rAF in composables. The mockup is also dependency-free (CSS custom properties + one rAF loop) |
| Tailwind | `tailwindcss` ^3.4.19 + `postcss` + `autoprefixer` | `main.css` uses `@tailwind base/components/utilities` and `@layer base/components`. **No Tailwind utility classes are used in any template**: a grep for `flex/grid/p-*/text-*/bg-*` etc. in `class=""` returned nothing. Tailwind currently provides Preflight and nothing else. `theme.extend` maps `fontFamily` (PT Sans / Oswald / JetBrains Mono) and `colors` to the paper CSS variables |
| UI library (Reka UI) | **Not installed.** "Reka UI" appears only as text in `src/data/stack.js` and `skills.js` (the Stack section's tool list) |
| Icons | None in the app. Theme-switch sun/moon icons are inline SVG. `lucide-vue-next` sits in the root `package.json` but is unused |
| Fonts | Google Fonts `<link>` in `index.html`: **JetBrains Mono 400/500/700, PT Sans 400/700 (+ italics), Oswald 500/700**. The mockup needs **Inter Tight 400–900, Instrument Serif (regular + italic), JetBrains Mono 400/500** |
| Realtime | `@supabase/supabase-js` ^2.116, dynamically imported by `src/composables/useLivePresence.js` for the "live viewers" widget in the section bar. It becomes a ~224 KB lazy chunk (`dist/assets/index-*.js`, 56 KB gzip) |
| Image tooling | `sharp` (dev) in `scripts/optimize-images.mjs` and `generate-og-image.mjs` |
| Other dev | `playwright-core` (used by `scripts/audit-mobile.mjs`, `test-flipbook.mjs`), `prettier` 3.8.1, `terser` (`drop_console: true`), `vite-plugin-vue-devtools` (dev only) |

### SSR / prerender-sensitive code

The current code is careful about this: all `window`/`document`/storage access sits inside `onMounted` or event handlers. The one module-level read is guarded (`src/composables/useTheme.js:14`, `typeof document === 'undefined'`). Patterns the redesign has to keep or replace:

- **Blocking script in `index.html`.** It sets `html[data-mode]`, `html.js` and `html.jz-intro-short` before first paint, reading `localStorage['julia.theme.v2']` and `sessionStorage['jz.preloader.v1']`. Delete it with the theme and the preloader.
- **`index.html` ships `data-mode="light"`, `theme-color #efe7d6` and `color-scheme: light dark`.** These must become dark-only values.
- **FrontPage date** is filled in `onMounted` so the prerender never prints a stale date (newspaper-only, so it goes away).
- **Preloader** renders `visible = true` in the prerendered HTML, so every static page ships with the overlay. A `<noscript>` style hides it.
- **`scrollBehavior` in `src/router/index.js`** depends on book mode (`html.is-book` / `is-swipe`) and dispatches `book:open`. It has to be rewritten for a normal scrolling page.
- **The mockup itself is not SSR-safe as written** (details in section 7): the rAF loop, `matchMedia`, `document.fonts`, `innerWidth`, DOM word-splitting and `innerHTML` rendering of projects all have to move into `onMounted`/templates.

---

## 2. File map

### Folder structure (`jz-portfolio/`)

```
index.html                 head, fonts, blocking theme/preloader script, hidden Netlify form
netlify.toml · public/_redirects
public/                    favicon.ico, og-image.png (1200×630), og-image.svg
scripts/                   generate-logo, generate-og-image, generate-sitemap, verify-prerender,
                           optimize-images, check-contrast, audit-mobile, test-flipbook (.mjs)
src/
  main.js                  ViteSSG entry; imports assets/main.css + assets/paper.css
  App.vue                  <Preloader/> + <router-view/> + SVG duotone filters
  router/index.js          routes, scrollBehavior, BOOK_OPEN, quietNav
  views/                   HomeView, SelectedWorkView, RecommendationsView, AboutView (stub)
  sections/                FrontPage, WhatIDo, CaseStudies, LongRead, Experience, Toolbox,
                           Letters, Classifieds
  components/              Preloader, ThemeSwitch, LiveViewers, PixelAvatar, PortraitFrame,
                           ProjectThumb
  components/paper/        FlipBook, PaperPage, SectionBar, SectionHead, PressPhoto, PaperColophon
  composables/             useFlipBook, useSwipeBook, useTheme, useLivePresence, usePageMeta
  data/                    projects, recommendations, experience, site, edition, skills,
                           stack, metrics
  assets/                  main.css (392 lines), paper.css (939 lines)
  assets/images/           hero-avatar-bnw.webp, hero-avatar-color.webp, jzoa-logo.webp,
                           jzoa-favico.svg, julia-logo.svg (generated)
  assets/images/work/      10 project screenshots + README.md
```

There is no Nuxt Content or markdown content. **All copy lives in `src/data/*.js`**, apart from a few headings and labels hardcoded in the section components (listed below).

### Homepage sections

The homepage is `src/views/HomeView.vue`: a `FlipBook` of `PaperPage`s, ordered by `HOME_PAGES` in `src/data/edition.js`.

| Section (bar label) | Anchor id | Renders it | Content source | Hardcoded copy in component |
| --- | --- | --- | --- | --- |
| Front Page | `#top` | `sections/FrontPage.vue`, `components/PortraitFrame.vue` | `site.js` (`MASTHEAD`, `JOB_TITLE`, `ABOUT[]`, `FULL_NAME`, `EMAIL`, `PROFILES`, `AVAILABILITY`, `AVAILABLE_NOTE`), `metrics.js` (stats), `edition.js` (`FRONT_FEATURED`) | **H1 "Need a design? Done. Need it built? Also me."**, CTA labels "View work →", "What I build", "LinkedIn ↗", "Available for work", "Featured this week", "By the numbers" |
| What I Build | `#skills` | `sections/WhatIDo.vue` | `skills.js` (`skills`, `PROCESS`), `edition.js` (`DESK_ORDER`) | "Three disciplines, one desk.", "What you get", "Tools", "Where it shows", "How I work" |
| Projects | `#work` | `sections/CaseStudies.vue`, `components/paper/PressPhoto.vue`, `components/ProjectThumb.vue` | `projects.js`, first 4 only (`HOMEPAGE_CUT = 4` in `edition.js`). Lead = the entry with `study` (VibeTeams) | "The colours are hiding in the case studies.", "All projects", "Read the deep dive", "The result", "Stack" |
| Deep Dive | `#vibeteams` | `sections/LongRead.vue` | `projects.js` → VibeTeams `study` + `outcome` | "Case study", "The facts", "The result" |
| Experience | `#experience` | `sections/Experience.vue` | `experience.js`, `recommendations.js` (`pull`), `metrics.js` (`since`) | "Current", "Shipped", "Education", "Read more" |
| Stack | `#stack` | `sections/Toolbox.vue` | `stack.js` (`stack`, `stackTotal` = 16) | "tools in circulation" |
| Recommendations | `#recommendations` | `sections/Letters.vue` | `recommendations.js` (`recommendations`, `LETTERS_DEK`) | "Recommendations", "N reviews, printed in full" |
| Open a Pull Request (Contact) | `#contact` | `sections/Classifieds.vue`, `components/paper/PaperColophon.vue` | `site.js` (`AVAILABILITY`, `EMAIL`, `PROFILES`) | "Open a pull request", "Classifieds", "Send a dispatch", "✂ Clip & send", "Send dispatch", "Received — thank you.", error copy |

Other routes:
- `/selected-work` → `views/SelectedWorkView.vue`: all 10 projects, 6 per page, flip book.
- `/recommendation` → `views/RecommendationsView.vue`: all letters.
- `/about` → `views/AboutView.vue`: scaffold stub, noindex.

Chrome around every page: `components/paper/SectionBar.vue` (logo, section links, `LiveViewers`, `ThemeSwitch`, phone index dialog, page dots) and `components/paper/FlipBook.vue` (skip link, `<main id="contents">`, page-turn engine).

---

## 3. Work / projects

### 3a. Coverage against the mockup's 10

| # | Mockup project | In code? | Slug | Screenshot (`src/assets/images/work/`) |
| --- | --- | --- | --- | --- |
| 1 | VibeTeams | ✅ | `vibeteams` | `vibeteams.webp`, 2880×1800, 160 KB. Shows the **marketing landing page**, not the product (flagged in a code comment) |
| 2 | SynerPark | ✅ | `synerpark` | `synerpark.webp`, 2880×1800, 308 KB. **Shows the desktop marketing landing page** ("The future of parking is here"). The `imageAlt` says "three-step QR payment screens", which is wrong |
| 3 | Clowder | ✅ (as Figma prototype) | `clowder` | `clowder.webp`, 1440×900, 29 KB. **Shows the app logo/mascot only**, no screens. The `imageAlt` says "onboarding and main flow", which is wrong |
| 4 | Marlboro.ph | ✅ | `marlboro` | `marlboro.webp`, 1440×900, 95 KB (three phone screens, `imageFocus: 'center'`) |
| 5 | Prestige Paper | ✅ | `prestige-paper-products` | `prestige-paper-products.webp`, 1440×900, 158 KB (desktop storefront) |
| 6 | **MeetMD** | ❌ **Not anywhere in the repo** | none | none |
| 7 | CoreProc website | ✅ | `coreproc-website` | `coreproc-website.webp`, 2880×1800, 228 KB |
| 8 | Eeny Meeny Eats | ✅ | `eme` | `eme.webp`, **4146×2360, 570 KB** (not 16:10, oversized) |
| 9 | Halden | ✅ | `halden` | `halden.webp`, 2880×1828, 156 KB |
| 10 | **Alon Resort** | ❌ **Not anywhere in the repo** | none | none |

**In code but not on the mockup list:**
- **My Shopping Box** (`my-shopping-box`): has a screenshot and is named in the CoreProc experience entry.
- **Adrian's Portfolio** (`adrians-portfolio`): has a screenshot. It is a client portfolio build ("a personal portfolio build for a client in Makati"), and Adrian Ramirez is also a recommender.

**ScanToPDF** does not appear anywhere in the repo, the docs or the git history I searched. MeetMD, Watsons, Alon and Siargao also return no hits outside `reference/`.

All 10 image files exist and resolve by slug convention (`import.meta.glob` in `ProjectThumb.vue`). No project has a gallery. The only embed is Clowder's Figma `embedSrc`, and no page renders it.

### 3b. Summary table

| Project | Slug | `tech` (tags) | Role | Timeline | Client | Live URL / status | Outcome | Case study |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CoreProc, Inc. Website | `coreproc-website` | Web, Corporate | Supporting UI + dev | none | CoreProc (employer) | https://coreproc.com/ | none (deliberately) | none |
| Halden Mobile Detailing | `halden` | Concept, Landing Page, Astro | Personal concept — design + build | none | self-initiated | https://halden-mobile-detailing.vercel.app/ | none (deliberately) | none |
| VibeTeams | `vibeteams` | UI/UX, SaaS, Vue | (in `study.meta`) lead ui/ux + frontend | oct 2025 – jan 2026, ~3 months | CoreProc product | https://vibeteams.ai/ | ✅ | ✅ full `study` |
| Eeny Meeny Eats | `eme` | Web App, Self-initiated, Vue | Personal project — design + build | none | self | https://emechos.netlify.app/ | none (deliberately) | none |
| SynerPark | `synerpark` | Landing Page, UX, Nuxt | Lead UI/UX + frontend | none | via CoreProc (from experience.js) | https://synerpark.com/ | ✅ | none |
| Clowder | `clowder` (`type: 'figma'`) | Mobile, Figma | none on project (experience.js: "UI/UX and design QA") | 2026 — present (experience.js) | "US-based client" (experience.js) | Figma proto link | none | none |
| Marlboro.ph — Sustainability Page | `marlboro` | Consumer, Rewards, Campaign, Figma | none | none ("2027 promo pages" is a forward reference) | Marlboro.ph (via CoreProc is **not stated** in code) | https://marlboro.ph/ | none (template reuse is in the description) | none |
| My Shopping Box | `my-shopping-box` | E-commerce, Blade | none | none | via CoreProc (experience.js) | https://my-shoppingbox.com/ph | none | none |
| Prestige Paper Products | `prestige-paper-products` | Revamp, E-commerce, Vue | none | none | via CoreProc (experience.js) | `links: []`. A code comment says the contract ended and the site is no longer public, **but the `status` field the comment describes is never set** | none | none |
| Adrian's Portfolio | `adrians-portfolio` | Portfolio, TSX, Tailwind | none | none | Adrian (client, Makati) | https://lemonadezzz.vercel.app/ | none | none |

### 3c. Verbatim content per project

Copied exactly from `src/data/projects.js` (plus related lines from `experience.js` / `skills.js`).

**VibeTeams** (`vibeteams`)
- `description`: "A chat platform where you consult a team of specialist agents, not a single chatbot. Led the UI/UX for the room and agent system in Figma and built the Vue 3 frontend."
- `blurb`: "Consult a team of specialist agents, not a chatbot. Design led, frontend built."
- `imageAlt`: "VibeTeams landing page — “Make smarter decisions now” over a dark gradient, beside a demo video card."
- `study.tagline`: "a chat platform where you consult a team, not a chatbot"
- `study.roleLine`: ['Lead UI/UX + frontend', 'Figma → Vue 3', '~3 months', 'oct 2025 – jan 2026']
- `study.meta`: Role "lead ui/ux + frontend" · Stack "figma → vue 3" · Timeframe "~3 months" · Year "oct 2025 – jan 2026"
- Beat **Problem**: "General AI assistants give you one generalist you re-brief on every question. VibeTeams is built on a different idea: real work gets done by teams of specialists. The product is organized into rooms — a room is a focused team of ~5 agents (a frontend dev team, a content team) that share context, orchestrated by DIVA, the assistant that assembles the team from a plain-language request. The design problem: make a room of five agents feel like a team collaborating, not five chatbots in a list — for a “no tech skills” audience, at scales from one person to an enterprise."
- Beat **The key decision**, kicker "make the invisible work legible": "The hardest moment in a multi-agent chat is the wait. Several agents work in parallel behind the scenes, and a generic spinner throws away the one thing that makes VibeTeams different: that a team is on it. So I designed the thinking state to narrate the collaboration — DIVA responds first, then the UI surfaces which specific agents are being consulted (“Consulting Creative Catalyst…”, a “Consulting 2 agents” indicator with each agent’s color) before their answers resolve. The tradeoff: speed-of-perception vs. honesty-of-process. The faster path was to buffer everything and show one clean answer. I chose to expose the intermediate steps — more states to design and build — because that legibility IS the value proposition."
- Beat **Owning both ends**: "As lead UI/UX, I owned the design direction and built the Vue 3 frontend myself — which is why the hardest parts came out right. Consulting states, streaming order, thinking transitions — none of that is real in a static Figma frame; it only tells the truth in the running app. Building it myself meant I could tune timing and sequencing live instead of specifying a feeling and hoping it survived handoff. The persistent agent rail came from the same instinct — keep the five agents visible so the team stays present even when only DIVA is talking."
- Beat **Supporting decisions**:
  - **DIVA over a config form.** "building a team could have been a setup form. I made it conversational — describe the team, DIVA returns a structured, editable 5-agent team. Lower barrier for non-technical users, at the cost of a slower path for power users. Right trade for the audience."
  - **One system, three scales.** "the same room concept holds for a solo user, a family, and an enterprise sharing credits under one group plan — without bloating the interface."
- `outcome.body`: "Shipped end to end in ~3 months and live in production at vibeteams.ai — DIVA-assisted team creation, real-time multi-agent chat with per-agent consulting states, and account management across personal, group, and enterprise plans. Led design and built the Vue 3 frontend."
- `links`: https://vibeteams.ai/

**SynerPark** (`synerpark`)
- `description`: "Smart parking payment platform. Designed the mobile-first UX down to a 3-step QR flow and built the Nuxt frontend, tuned for low-end Android devices."
- `blurb`: "Smart parking payments — a mobile-first UX down to a 3-step QR flow."
- `imageAlt`: "SynerPark mobile parking flow — the three-step QR payment screens." (**does not match the file**)
- `role`: "Lead UI/UX + frontend"
- `outcome.body`: "Live in production — the payment flow I designed and built is deployed in real parking sites."
- skills.js proof: "Mobile-first UX, down to a 3-step QR flow." / "Built the Nuxt frontend. It runs at real parking sites."
- `links`: https://synerpark.com/

**Clowder** (`clowder`, `type: 'figma'`)
- `description`: "Mobile app — interactive prototype. Tap through the real flows."
- `imageAlt`: "Clowder mobile app screens — onboarding and main flow from the Figma prototype." (**does not match the file**)
- `embedSrc`: https://embed.figma.com/proto/c57h2VKgCZVVJzEPejFn1c/clowder?node-id=4-3138&embed-host=coreproc&scaling=scale-down&content-scaling=fixed&hide-ui=1
- `links`: https://www.figma.com/proto/c57h2VKgCZVVJzEPejFn1c/clowder?node-id=4-3138
- experience.js: "UI/UX and design QA on Clowder, an iOS app for a US-based client: Figma prototypes, design tokens, and QA of builds against design specs." (period "2026 — present")
- skills.js proof: "A Figma prototype of the app’s real flows."
- Note: the mockup's "five seats, one-hour rooms", "Android revamp" and "social rooms app" claims **are not in the codebase**.

**Marlboro.ph — Sustainability Page** (`marlboro`)
- `description`: "Campaign page for Marlboro.ph pairing store-code entry with an environmental pledge. Designed mobile-first in Figma, with every module mapped across its states — the layout became the template for the brand’s 2027 promo pages."
- `blurb`: "Campaign page, designed mobile-first in Figma. The layout became the template for the brand’s 2027 promo pages."
- `imageAlt`: "Three mobile screens from the Marlboro.ph sustainability page: pledge confirmation, impact stats, and store-code entry"
- `imageFocus`: 'center'
- skills.js proof: "Every module mapped across its states. The layout became the template for the brand’s 2027 promo pages."
- `links`: https://marlboro.ph/

**Prestige Paper Products** (`prestige-paper-products`)
- `description`: "Full frontend revamp of an outdated storefront into an editorial-style site for a paper goods brand, including a responsive product gallery and a reusable layout system."
- `imageAlt`: "Prestige Paper Products storefront after the revamp — responsive product gallery."
- `links`: [] (contract ended, per a code comment)
- experience.js: "Prestige Paper, an editorial e-commerce revamp"
- skills.js proof: "A reusable layout system under the revamped storefront."

**CoreProc, Inc. Website** (`coreproc-website`)
- `description`: "Corporate site for a B2B SaaS company. Supporting UI and frontend development — contributed design work in Figma and helped build the site against a cohesive visual language and dev-ready specs."
- `blurb`: "Corporate site for a B2B SaaS company — supporting UI and frontend."
- `imageAlt`: "CoreProc corporate site homepage — full-width hero over a product feature grid."
- `role`: "Supporting UI + dev"
- `links`: https://coreproc.com/

**Eeny Meeny Eats** (`eme`)
- `description`: "Self-initiated food discovery app for “kahit saan” eaters — browse nearby restaurants and cafes, then let the randomizer pick. Fast food is left out on purpose; the neo-brutalist UI uses my own retro food illustrations."
- `blurb`: "Food discovery for “kahit saan” eaters — browse nearby, then let the randomizer pick."
- `imageAlt`: "Eeny Meeny Eats homepage — “Kahit saan.” “Ikaw bahala.” in bold type on pink, ringed by retro food illustrations above a “Bahala na!” button."
- `role`: "Personal project — design + build"
- `links`: https://emechos.netlify.app/
- Note: the mockup's "OpenStreetMap" and "Netlify" meta rows are **not in the code** (Netlify can be inferred from the URL).

**Halden Mobile Detailing** (`halden`)
- `description`: "Self-initiated concept site for a mobile car-detailing service — a premium, photo-led landing page built in Astro, with a quote builder that prices a job live from postcode, car size, package and add-ons."
- `blurb`: "Concept site for a mobile detailing service — photo-led, with a live quote builder."
- `detail`: "Built in Astro. The quote builder prices a job live from postcode, car size, package and add-ons."
- `imageAlt`: "Halden Mobile Detailing homepage — “Showroom finish. On your driveway.” beside a glossy red convertible."
- `role`: "Personal concept — design + build"
- skills.js proof: "Built in Astro, with a quote builder that prices the job as you go."
- `links`: https://halden-mobile-detailing.vercel.app/

**My Shopping Box** (`my-shopping-box`, not in the mockup)
- `description`: "E-commerce product showcase with an editorial layout and brand-forward identity. Blade templates, reusable product cards, and an image pipeline that keeps a growing SKU catalog fast."
- `imageAlt`: "My Shopping Box storefront — editorial product grid with brand-forward type."
- `links`: https://my-shoppingbox.com/ph

**Adrian's Portfolio** (`adrians-portfolio`, not in the mockup)
- `description`: "A fully custom portfolio — no template — designed in Figma and shipped solo. TSX and Tailwind with scroll-based animation, deployed on Vercel."
- `imageAlt`: "Adrian's portfolio homepage — custom scroll-based layout in TSX and Tailwind."
- `links`: https://lemonadezzz.vercel.app/

### 3d. Missing fields per project (against the mockup's needs)

The mockup needs: name, `cat`, `lede`, 3 `meta` rows, `quote` (key decision), `tags`, link label, thumbnail, `device` (web/phone), `c1`/`c2`. `tag` (the chip on the frame) and `url` are extra.

Legend: ✅ real content exists · ◐ can be derived from real content · ❌ missing (the mockup copy would be invented)

| Project | name | cat | lede | meta ×3 | quote | tags | link | thumb | device | c1/c2 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| VibeTeams | ✅ | ◐ (tech: SaaS) | ✅ description | ✅ study.meta | ✅ lift verbatim from "The key decision" | ✅ | ✅ (case study exists) | ⚠️ landing page, not product | web | ◐ sampled |
| SynerPark | ✅ | ◐ | ✅ | ◐ Role ✅, Status ✅ (outcome), **When ❌** | ❌ (only "3-step QR flow" facts) | ✅ | ◐ no case study, live link only | ⚠️ desktop landing, alt wrong | ❓ mockup says phone, shot is web | ◐ sampled (indigo/purple, not teal) |
| Clowder | ✅ | ◐ | ◐ (experience.js line) | ◐ When ✅, Role ◐, **Platform ❌** | ❌ | ✅ | ◐ Figma proto | ❌ logo only | phone | ◐ sampled (green, not orange) |
| Marlboro.ph | ✅ | ◐ | ✅ | ◐ Tool ✅, Outcome ✅, **Role ❌** | ◐ (no decision quote; description has the fact) | ✅ | ◐ live site only | ✅ | phone | ◐ sampled |
| Prestige Paper | ✅ | ◐ | ✅ | ◐ Type ✅, **Role ❌**, Status only in a comment | ❌ | ✅ | ❌ no link (needs a status label) | ✅ | web | ◐ sampled |
| MeetMD | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| CoreProc | ✅ | ◐ | ✅ | ◐ Role ✅, Type ✅, Team ❌ | ❌ | ✅ | ✅ visit site | ✅ | web | ◐ sampled |
| Eeny Meeny Eats | ✅ | ◐ | ✅ | ◐ Role ✅, **Maps/Host ❌** | ◐ ("neo-brutalist UI… no fast food" are facts in description) | ✅ | ✅ | ✅ (oversized) | web | ◐ sampled |
| Halden | ✅ | ◐ | ✅ | ✅ Role/Stack/Feature all in data | ❌ | ✅ | ✅ | ✅ | web | ◐ sampled |
| Alon Resort | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

No project has `c1`/`c2`, `device` or `cat` today. Colour candidates sampled from the real screenshots are in section 8.

### 3e. Can the Deep Dive be reused as the VibeTeams case study?

**Yes, as-is.** It is the only complete case study: Problem, a key decision with its tradeoff, Owning both ends, two supporting decisions, a 4-row fact box and a written outcome. A code comment says "the copy itself is final" and "Nothing here is invented; the copy below is Julia's own." For the Work panel:
- **lede** ← `description`
- **meta** ← `study.meta` (pick 3: Role, When = Year, Stack)
- **quote** ← a verbatim sentence from the key-decision beat, e.g. "I chose to expose the intermediate steps — more states to design and build — because that legibility IS the value proposition."
- **link** "Case study" → needs a destination. There is no per-project route today; the deep dive is a homepage page (`#vibeteams`).

The one open item the code flags is the screenshot: it shows the landing page rather than a room with the agent rail.

---

## 4. Recommendations (verbatim, `src/data/recommendations.js`)

The data stores only `quote`, `name` and `role` (role is lower-case, "title · company/context"). There are **no separate relationship, date or LinkedIn URL fields**. The only stated source is the `LETTERS_DEK` "straight from LinkedIn". Order as stored:

1. **Celine Terrado**, role `wordpress developer · coreproc`
   > I had the chance to work with Julia, and she is a very good developer and a hardworking team member. She also has a strong eye for design, which adds great value to her work. She is easy to work with, listens well, and communicates effectively with the team. Julia is also a fast learner. One thing I appreciate about her is that she doesn't settle for less and always aims to deliver quality work.

2. **Justin Barnes**, role `software engineer · live stream effort` (has `pull`: "Her ability to code what she designs is incredibly rare.")
   > Her ability to code what she designs is incredibly rare. We didn't need to relay specs to a developer — she handled the entire design-to-code pipeline herself. Saved us weeks.

3. **Keith Mercado**, role `ui/ux engineer · coreproc`
   > Julia is a pleasure to work with. She’s friendly, easy to collaborate with, and communicates clearly, which makes teamwork smooth and efficient. Her positive attitude really helps create a great working environment.

4. **Adrian Ramirez**, role `web developer · new media services`
   > Working with Julia was a great experience. Her designs are clean, modern, and well thought-out, and her frontend skills back them up perfectly. She's eager to learn and quick to adapt — exactly the kind of developer you want on a project. Highly recommend!

5. **Chambelynne Malubay**, role `it project manager · new media services`
   > We had the opportunity to have Julia as an intern, and I must say, her performance during the time she spent with us was exceptional. She is incredibly dedicated and consistently delivered great results. Beyond her work, Julia was a joy to have on the team. Her cheerful, easygoing nature and open-minded approach made her a perfect fit.

6. **Quan Doan**, role `backend developer · live stream effort`
   > As the backend developer on the project, I appreciated Julia's clear communication and attention to technical details. She asked thoughtful questions, and her frontend work integrated seamlessly with our backend.

Dek (`LETTERS_DEK`): "What leaders, teammates, and mentors say about working with me — straight from LinkedIn."

**Discrepancies with the mockup:**
- Surname: code has **"Malubay"**, mockup has **"Malubayit"**.
- Title: code has "it project manager", mockup has "Project Manager".
- Justin and Quan: code says "live stream effort", mockup says "Live stream project".
- Mockup order differs (Justin first).
- The mockup's "relationship" chips ("Client & colleague", "Internship supervisor") are not in the data. "Internship supervisor" can be inferred from Chambelynne's quote. Adrian as "client" is plausible (Adrian's Portfolio) but not stated in his entry.
- All mockup quotes are paraphrases. Use the text above. For the large stacked-card quote style, the existing `pull` mechanism (exact-substring check that throws at import) is the safe way to pick a short excerpt per person. Today only Justin has one.

---

## 5. Other reusable content and assets

### Identity and copy (`src/data/site.js` unless noted)
- `SITE_NAME` / `FULL_NAME`: "Julia Almoite". `NAME_VARIANTS`: "Julia Almoite", "Julia Zyrene Almoite", "Julia Z. Almoite"
- `JOB_TITLE`: "UI/UX Engineer"
- `SITE_TITLE`: "Julia Almoite — UI/UX Engineer & Frontend Developer"
- `SITE_DESCRIPTION`: "Portfolio of Julia Zyrene Almoite (Julia Almoite) — UI/UX engineer and frontend developer. Need a design? Done. Need it built? Also me. Design systems, Vue, React, Nuxt, Tailwind."
- Hero claim (hardcoded H1 in `FrontPage.vue`): "Need a design? Done. Need it built? Also me." The mockup uses this as the hero tagline under the name, so it carries over.
- `ABOUT[0]`: "I design and I build. UI/UX engineer, working remote from the Philippines."
- `ABOUT[1]`: "At CoreProc I take products from Figma to production. I led design and frontend on VibeTeams, and on client products SynerPark and Prestige Paper. On the side I freelance on Clowder, an iOS app for a US-based client: Figma prototypes, design tokens, and checking each build against the spec."
- `AVAILABILITY`: "open · frontend · ui/ux · design systems · freelance"
- Skills / process copy (`skills.js`): three discipline descriptions and three `PROCESS` steps. The mockup has no section for these, but they are good source material for the About statement. For example, `PROCESS[2]`: "I build it myself in Vue, React or Nuxt, and tune timing and states in the running app instead of writing them up for a handoff."
- The mockup's About statement ("I’m Julia, a UI/UX engineer in the Philippines… *survive* all the way to production.") and hero aside are **new copy, not in the codebase**. "Baguio → Remote" is not in the code either (Baguio appears only as "STI College Baguio").
- `docs/copy-review.md`: **75 copy lines are still unticked `[ ]`** (none ticked). The newspaper-round copy was never formally approved. Some rows reference fields that no longer exist (`PORTRAIT_CAPTION`, and an older `ABOUT[0]` wording).

### Experience (`src/data/experience.js`, header says "This list is final copy")
| period | role | org | description |
| --- | --- | --- | --- |
| 2024 — present | Jr UI/UX Engineer | CoreProc, Inc. — Remote | "I take products from Figma to production. Led design and frontend on VibeTeams (live at vibeteams.ai), a multi-agent AI platform, and on client products — Synerpark, a smart-parking platform, Prestige Paper, an editorial e-commerce revamp, and My Shopping Box, an e-commerce storefront. Also supporting UI/dev on the CoreProc corporate site." |
| 2026 — present | UI/UX Developer — Freelance | Independent clients · US-based | "UI/UX and design QA on Clowder, an iOS app for a US-based client: Figma prototypes, design tokens, and QA of builds against design specs. Plus a personal portfolio build for a client in Makati. Design and frontend, end to end." |
| 2023 — 2024 | Front-End Developer | Florida, USA — Freelance | "Branding, landing pages, and UI design for independent clients." |
| 2023 | Web Developer Intern | NMS PH — Onsite internship | "Frontend development and hands-on industry experience." |
| 2019 — 2023 | BS Information Technology (`education: true`) | STI College Baguio | "Graduated with a focus on web development and system design." |

This matches the mockup's five `xp-row`s. Note "Synerpark" vs "SynerPark" casing in this description.

### Contact
- Email: **`juliazyrene23@gmail.com`** (`EMAIL`). The mockup has a `you@example.com` placeholder.
- LinkedIn: **https://www.linkedin.com/in/almoitejuliazyrene/** (the mockup links to the bare linkedin.com). GitHub: **https://github.com/zytanas** (`PROFILES`, also emitted as JSON-LD `sameAs`).
- **Form: Netlify Forms.** Form name `contact`. Fields `name`, `email`, `message`. **Honeypot field `bot-field`** (`netlify-honeypot="bot-field"`). A hidden detection form sits in `index.html` (`<form name="contact" netlify netlify-honeypot="bot-field" hidden>`). The live form posts `application/x-www-form-urlencoded` to `/` via fetch, with a hidden `form-name=contact`. States: `idle | invalid | sending | sent | error`. Messages: "Please fill in every line of the coupon." / "Sending…" / "Received — thank you." / "That did not go through. Please email juliazyrene23@gmail.com instead." It uses `role="status"`, `novalidate` + `checkValidity()`, and focuses the first invalid field. Without JS it is a plain POST.
- The mockup form has **no `name` attributes, no `form-name`, no honeypot, and fakes success client-side**. Netlify would receive nothing.

### Images
| File | Size | Format | Used by | Notes |
| --- | --- | --- | --- | --- |
| `src/assets/images/hero-avatar-bnw.webp` | 620×567, 24 KB | WebP, **transparent cut-out** | `PortraitFrame.vue` (front page) | Near-square and low-res for the mockup's 4:5 `.portrait` (`object-fit: cover`, ~450–500 CSS px wide → ~1000 px needed on retina) |
| `src/assets/images/hero-avatar-color.webp` | 620×567, 32 KB | WebP, transparent | **unused** | Colour version of the same cut-out |
| `src/assets/images/jzoa-logo.webp` | 390×160 | WebP | Preloader, SectionBar logo | |
| `src/assets/images/jzoa-favico.svg` | **176 KB** (121 KB gzip) | SVG wrapping an embedded raster `<pattern>` | `index.html` favicon | Very heavy for a favicon |
| `src/assets/images/julia-logo.svg` | generated | SVG | OG image generator | Rewritten by `prebuild` |
| `public/og-image.png` | 1200×630, 30 KB | PNG | OG/Twitter card | Text: "Julia Almoite / UI/UX ENGINEER / Need a design? Done. Need it built? Also me. / DESIGN SYSTEMS · VUE · REACT · NUXT · TAILWIND". Styled by `scripts/generate-og-image.mjs` in the paper palette |
| `public/favicon.ico` | 4 KB | ICO | not referenced in `index.html` | |
| `src/assets/images/work/*.webp` | see section 3a | WebP | ProjectThumb | README asks for 1440×900, but six are 2880 wide and `eme.webp` is 4146×2360 / 570 KB |

---

## 6. What to remove

### Light/dark mode (the redesign is dark only)
- `index.html`: `data-mode="light"` on `<html>`, the blocking `<script>` (theme part: `PAPER`, `localStorage['julia.theme.v2']`, `root.dataset.mode`, `theme-color` rewrite), `<meta name="theme-color" content="#efe7d6">` (→ `#08080a`), `<meta name="color-scheme" content="light dark">` (→ `dark`)
- `src/composables/useTheme.js` (whole file; key `julia.theme.v2`)
- `src/components/ThemeSwitch.vue` (whole file)
- `src/App.vue`: `import './composables/useTheme'`
- `src/components/paper/SectionBar.vue`: `<ThemeSwitch>` ×2
- `src/assets/main.css`: every `html[data-mode='light'|'dark']` block (palette, grain, `color-scheme`)
- `src/assets/paper.css`: any `[data-mode]` rules
- `src/App.vue`: `#duotone` and `#duotone-dark` SVG filters (paper print styling)
- `scripts/check-contrast.mjs` (mirrors the paper palette in both modes)
- The README section "Day / night edition: press `T`" (already stale)

### Newspaper theme
- **Masthead / nameplate**: `MASTHEAD` ("The Julia Daily"), `EDITION_TIME_ZONE` in `site.js`. `FrontPage.vue` `.fp-head` + date. `FlipBook` `title` prop in `HomeView.vue`
- **Page numbering / folios / page structure**: `components/paper/PaperPage.vue`, `SectionHead.vue`, `PaperColophon.vue`, `SectionBar.vue` (section row, phone index, page dots), `FlipBook.vue`, `composables/useFlipBook.js` (514 lines), `composables/useSwipeBook.js` (256 lines), `edition.js` (`HOME_PAGES`, `PHONE_SHEETS`, `HOMEPAGE_CUT`, `featured/lead/sideStories`, `storyLink`, `FRONT_FEATURED`, `DESK_ORDER`, `detailLine`). Router: `BOOK_OPEN`, `quietNav`, book-aware `scrollBehavior`
- **Ticker**: **no ticker exists in the code.** Only the stale root `README.md` mentions a "stack ticker"
- **Classifieds**: `sections/Classifieds.vue` (ads grid)
- **Clip coupon**: same file (`.coupon`, "✂ Clip & send", "Send a dispatch", "Received" stamp). Keep the Netlify submit logic, drop the styling. `site.js` `AVAILABLE_NOTE` ("…clip the coupon…")
- **Stats row**: `data/metrics.js` and the "By the numbers" box in `FrontPage.vue`. `Experience.vue` also reads `metrics` for its note
- **Press photos / halftone**: `components/paper/PressPhoto.vue`, `.press` styles in `paper.css`, duotone filters in `App.vue`
- **Newspaper-only sections**: `WhatIDo.vue`, `Toolbox.vue`, `LongRead.vue`, `CaseStudies.vue`, `Letters.vue`, `Experience.vue` (their data mostly carries over; see sections 3–5)
- **Supplement views** in book form: `SelectedWorkView.vue`, `RecommendationsView.vue` (decision needed, section 7)
- `views/AboutView.vue` + the `/about` route (scaffold stub)
- `src/assets/paper.css` (939 lines) and most of `src/assets/main.css` (tokens, fonts, paper grain)
- `tailwind.config.js` `fontFamily`/`colors` (paper variables)
- Google Fonts link for PT Sans + Oswald in `index.html`
- `scripts/verify-prerender.mjs`, `test-flipbook.mjs`, `audit-mobile.mjs`: they assert newspaper DOM (e.g. three CTAs between `<h1>` and `.stats`). **`verify` runs in `postbuild`, so the new site's build will fail until it is rewritten or unhooked**
- `scripts/generate-og-image.mjs`: restyle for the dark/blue palette

### Preloader
- `src/components/Preloader.vue` (394 lines), `<Preloader />` in `App.vue`, `sessionStorage['jz.preloader.v1']` + `html.jz-intro-short` in the `index.html` script, the `<noscript>` `#jz-preloader` style, and `.jz-intro-short` rules in `main.css`. The caption "printing · the colours are hiding in the case studies" echoes the mockup's Work tagline.

### "Press T to flip" ink-reveal
- **Already gone.** It was replaced by `ThemeSwitch` in commit `0dbac82` ("a light/dark switch instead of the T key"), and the ink picker was removed in `dd91da0`. Only the stale `README.md` still documents it.

### Live viewers (not in the mockup)
- `components/LiveViewers.vue`, `components/PixelAvatar.vue`, `composables/useLivePresence.js` (`sessionStorage['jz:visitor']`), `@supabase/supabase-js`, the `VITE_SUPABASE_*` env vars and `SECRETS_SCAN_OMIT_KEYS` in `netlify.toml`. Decision needed (section 7).

### Existing motion code (to replace, not port)
- Page-turn and scroll-snap engines (`useFlipBook.js`, `useSwipeBook.js`), the LongRead reading-progress bar, and "set the page as it lands" CSS animations in `paper.css` (the `prefers-reduced-motion: no-preference` blocks at lines ~212, 421, 519, 889). There is no GSAP or other animation library to uninstall.

### Unused dependencies
- Root `package.json`: `lucide-vue-next`. Possibly Tailwind (only Preflight is used).

---

## 7. Risks and open questions

### Content
1. **MeetMD has no content at all.** The mockup's "Healthcare · Watsons" naming suggests a client. Can a Watsons healthcare app be shown publicly (NDA)? You would need to supply the lede, role, year, scope, a screenshot (phone) and the link/status.
2. **Alon Resort has no content at all.** It needs a URL, screenshot, stack (mockup: Next.js) and status. Showing an "in progress / coming soon" concept as one of 10 slots is a choice to confirm.
3. **My Shopping Box and Adrian's Portfolio exist with screenshots but are dropped by the mockup's 10.** Keep them off, swap them in for MeetMD/Alon, or show them in an archive?
4. **ScanToPDF**: not in the repo. Did you mean a different project, or do you want to add it?
5. **Wrong or weak screenshots:** SynerPark shows the desktop marketing site (the mockup says device "phone" and the alt says QR screens). Clowder shows only the logo. VibeTeams shows the landing page, not the product. Do you have real product shots (SynerPark QR flow, Clowder screens, a VibeTeams room)?
6. **Prestige Paper is private, and the contract has ended.** Is showing the storefront screenshot still OK? The `status` text referenced in the code comment was never written. The mockup's "Private · contract ended" needs your sign-off.
7. **Marlboro.ph (tobacco brand).** Any client or platform restrictions on featuring it? Was it via CoreProc? The code doesn't say, but the mockup does.
8. **Mockup-only claims that aren't in the code** and need confirming before use: Clowder "social rooms app", "five seats, one-hour rooms", "Android revamp"; CoreProc "AI enablement company"; EME "OpenStreetMap"; Alon "Siargao, Next.js with plain JavaScript"; the About statement; "Baguio → Remote"; "I reply within a day". All 10 key-decision `quote`s except VibeTeams would be new copy.
9. **Missing timelines.** Only VibeTeams (Oct 2025 – Jan 2026) and Clowder (2026 – present, from experience.js) have dates. SynerPark, Marlboro, Prestige, CoreProc, EME and Halden have none, so the mockup's "When" row can't be filled from the repo.
10. **"Case study" link destinations.** Only VibeTeams has a case study. Mockup links for the others say "Case study" too. Options: link out to live sites, build per-project routes, or relabel.
11. **Recommendations:** Chambelynne's surname (Malubay vs Malubayit) and exact titles. Do you have LinkedIn URLs per person? Do you want short excerpts (verbatim `pull`s) on the stacked cards with the full text elsewhere, or the full text on the cards?
12. **Portrait:** the only photo is a 620×567 transparent cut-out. The mockup wants a 4:5 photo with a background, grayscale, roughly 1000×1250 at retina. A new photo is probably needed.
13. **Copy approval:** `docs/copy-review.md` has 75 unticked lines. Treat current data as approved or not?

### Structure and routing
14. **Keep `/selected-work` and `/recommendation`?** They are indexed (sitemap, verify script, JSON-LD) and linked from LinkedIn shares, possibly. If they are dropped, add Netlify 301s to `/#work` and `/#recs`.
15. **Old anchors**: `#skills`, `#experience`, `#stack`, `#recommendations`, `#vibeteams`, `#contact`, plus phone ids like `#work-2`. The code goes out of its way to keep shared links working. Should the new ids (`#about`, `#work`, `#recs`, `#contact`) alias the old ones?
16. **Live viewers (Supabase presence):** drop it? Dropping it removes a dependency, two env vars and a ~224 KB lazy chunk.
17. **Tailwind:** keep it (for Preflight and maybe utilities in the new build) or drop it for plain CSS? Only Preflight is in use today.

### SSR / implementation gotchas in the mockup
- **The rAF `tick()` runs every frame forever.** It reads `getBoundingClientRect` on the hero, the `.say` block, the track, every item and every rec, and writes many custom properties. Start it in `onMounted`, stop it in `onBeforeUnmount`, and ideally gate sections with IntersectionObserver.
- **The `.say` word-splitter mutates DOM text nodes.** That breaks Vue hydration. Render words with `v-for` from a string array in the template instead.
- **The projects are rendered with `innerHTML` template strings.** Port them to a Vue `v-for` so the prerendered HTML contains the real case-study text (SEO). Escape nothing manually.
- **`html.ready` and `html.rm` are set from JS.** In prerendered HTML the hero headline, cards and light start in their animation's `from` state only once `.ready` is added. Make sure no-JS / pre-hydration visitors still see content (the mockup's `.rv` reveals are visible by default, which is good).
- **Pinned Work track height** is `calc(var(--n)*95vh + 100vh)`, about 10.5 screens of scroll. On iOS, `100vh` vs `100svh` differences and address-bar resize jitter affect the `goTo` maths.
- **Heavy `backdrop-filter: blur(18px) saturate(150%)`** on the nav, 4 hero cards, 10 panels, 6 rec cards and the form, plus a full-screen animated grain layer. Check mobile GPU cost; consider limiting blur to the visible card.
- **Accessibility gaps in the mockup:** hero cards are clickable `<div>`s (not focusable). Rail buttons hide their names under 1300px, so the accessible name falls back to the number only. There is no skip link, no `<main>`, and reduced motion is only checked once at load. The current site has a skip link (`FlipBook.vue`), `:focus-visible` styles (`main.css:257`), `.sr-only`, and reduced-motion handling in both CSS and JS. Carry these forward.
- **Netlify form:** the mockup form must gain `name`/`form-name`/`bot-field` and the real fetch submit, or Netlify silently drops submissions.
- **The `verify-prerender` postbuild will fail** against the new DOM. Rewrite or unhook it in the same change.

### Quality baseline (current)
- **SEO:** per-route title/description/canonical/OG/Twitter via `usePageMeta.js`; JSON-LD `@graph` (Person, WebSite, ProfilePage) in `site.js`; `robots` meta with `max-image-preview:large`; generated `sitemap.xml` + `robots.txt`; OG image 1200×630 with a cache-busting `?v=1`. Worth preserving wholesale.
- **Analytics:** none (no GA, Plausible, Umami, etc.).
- **Performance:** CSS 71 KB (14 KB gzip); JS app 92 KB + vue-vendor 87 KB; prerendered `index.html` 55 KB. Issues: the 176 KB favicon SVG, the 570 KB `eme.webp`, 2880-wide screenshots where 1440 suffices, no responsive `srcset`, and Google Fonts loaded render-blocking from a third party.
- **Checks run:**
  - `npx vite-ssg build`: ✅ success (3 pages rendered).
  - `node scripts/generate-sitemap.mjs` + `node scripts/verify-prerender.mjs`: ✅ "All prerender and metadata checks passed."
  - `npx prettier --check src`: ❌ 14 files need formatting (`README.md` in work/, `main.css`, `FlipBook.vue`, `PixelAvatar.vue`, `Preloader.vue`, `useFlipBook.js`, `usePageMeta.js`, `edition.js`, `experience.js`, `skills.js`, `CaseStudies.vue`, `Letters.vue`, `WhatIDo.vue`, `HomeView.vue`).
  - **No linter is configured** (no ESLint/oxlint/stylelint in `node_modules/.bin`).
  - `npm run build` was not run as-is because its `prebuild` rewrites tracked files.

---

## 8. Recommended data shape for the new Work section

One plain-JS module, e.g. `src/data/work.js`, matching the mockup's `PROJECTS` keys so the component port is mechanical. Notes on the shape:
- Images resolve by slug, as `ProjectThumb.vue` already does, so `img` is derived rather than typed. A missing file falls back to the mockup's placeholder device frame.
- `link` is an object with an optional `href`. `href: null` renders the label as plain status text (this replaces the unset Prestige `status`).
- `quote: null` hides the blockquote. Never ship a mockup paraphrase as a quote.
- `c1`/`c2` are **suggestions sampled from the real screenshots** (saturated clusters, adjusted for a dark background). Mark them for your review.
- Every value marked `TODO` is not in the codebase.

```js
// src/data/work.js
// The Work section: 10 slots in scroll order. Real copy from projects.js /
// experience.js unless a line is marked TODO. Never fill a TODO with mockup copy.

/* Screenshots resolve by slug: src/assets/images/work/<slug>.webp (same
   convention as the current ProjectThumb.vue). No file → placeholder frame. */
const FILES = import.meta.glob('../assets/images/work/*.{webp,png,jpg,jpeg,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
})
const imageFor = (slug) =>
  Object.entries(FILES).find(([p]) => p.split('/').pop().replace(/\.\w+$/, '') === slug)?.[1] ?? null

/**
 * @typedef {Object} WorkItem
 * @property {string} slug
 * @property {string} name
 * @property {string} cat            short category line, e.g. 'SaaS · AI platform'
 * @property {'web'|'phone'} device  placeholder frame type when no image
 * @property {string} [url]          bare host for the placeholder browser chrome
 * @property {string} c1             accent 1 (glow + placeholder)
 * @property {string} c2             accent 2
 * @property {string} tag            chip on the frame, e.g. 'Live · vibeteams.ai'
 * @property {string} lede
 * @property {[string, string][]} meta   exactly 3 rows (2 shown ≤1100px: none)
 * @property {string|null} quote     a verbatim key-decision line, or null
 * @property {string[]} tags
 * @property {{ label: string, href: string|null }} link
 * @property {string} imageAlt
 * @property {string} [imageFocus]   object-position override, e.g. 'center'
 */

/** @type {WorkItem[]} */
const items = [
  {
    slug: 'vibeteams',
    name: 'VibeTeams',
    cat: 'SaaS · AI platform',
    device: 'web',
    url: 'vibeteams.ai',
    c1: '#2a1fa8', c2: '#8e4b91', // sampled #140d71 / #8e4b91, lifted for dark bg
    tag: 'Live · vibeteams.ai',
    lede: 'A chat platform where you consult a team of specialist agents, not a single chatbot. Led the UI/UX for the room and agent system in Figma and built the Vue 3 frontend.',
    meta: [['Role', 'Lead UI/UX + frontend'], ['When', 'Oct 2025 – Jan 2026'], ['Stack', 'Figma → Vue 3']],
    quote: 'I chose to expose the intermediate steps — more states to design and build — because that legibility IS the value proposition.',
    tags: ['UI/UX', 'SaaS', 'Vue'],
    link: { label: 'Case study', href: '/#vibeteams' }, // TODO: decide where the case study lives
    imageAlt: 'VibeTeams landing page — “Make smarter decisions now” over a dark gradient, beside a demo video card.',
    // study + outcome: reuse projects.js → vibeteams.study / .outcome verbatim
  },
  {
    slug: 'synerpark',
    name: 'SynerPark',
    cat: 'Client · via CoreProc',
    device: 'web', // TODO: the current shot is the desktop site; 'phone' if a QR-flow shot replaces it
    url: 'synerpark.com',
    c1: '#35338c', c2: '#464cae', // sampled from screenshot (not the mockup's teal)
    tag: 'Live · production',
    lede: 'Smart parking payment platform. Designed the mobile-first UX down to a 3-step QR flow and built the Nuxt frontend, tuned for low-end Android devices.',
    meta: [['Role', 'Lead UI/UX + frontend'], ['Client', 'Through CoreProc, Inc.'], ['Status', 'Live in production']],
    quote: null, // TODO: key decision not in repo
    tags: ['Landing Page', 'UX', 'Nuxt'],
    link: { label: 'Visit site', href: 'https://synerpark.com/' },
    imageAlt: 'TODO: current alt describes QR screens; the file shows the marketing homepage.',
  },
  {
    slug: 'clowder',
    name: 'Clowder',
    cat: 'Freelance · US client',
    device: 'phone',
    c1: '#0b9054', c2: '#2fd06d', // sampled (not the mockup's orange)
    tag: 'iOS · in progress', // TODO: confirm status wording
    lede: 'UI/UX and design QA on Clowder, an iOS app for a US-based client: Figma prototypes, design tokens, and QA of builds against design specs.',
    meta: [['Role', 'UI/UX + design QA'], ['When', '2026 – present'], ['Platform', 'iOS']], // TODO: confirm Android revamp
    quote: null, // TODO
    tags: ['Mobile', 'Figma'],
    link: { label: 'Open the prototype', href: 'https://www.figma.com/proto/c57h2VKgCZVVJzEPejFn1c/clowder?node-id=4-3138' },
    imageAlt: 'TODO: the file is the Clowder logo/mascot, not app screens.',
  },
  {
    slug: 'marlboro',
    name: 'Marlboro.ph',
    cat: 'Campaign page', // TODO: add '· via CoreProc' if true
    device: 'phone',
    url: 'marlboro.ph',
    c1: '#8e302d', c2: '#ac2f2d', // sampled
    tag: 'Live · campaign', // TODO: confirm still live
    lede: 'Campaign page for Marlboro.ph pairing store-code entry with an environmental pledge. Designed mobile-first in Figma, with every module mapped across its states — the layout became the template for the brand’s 2027 promo pages.',
    meta: [['Role', 'TODO'], ['Tool', 'Figma'], ['Outcome', 'Template for the 2027 promo pages']],
    quote: null, // TODO
    tags: ['Consumer', 'Rewards', 'Campaign', 'Figma'],
    link: { label: 'Visit site', href: 'https://marlboro.ph/' },
    imageAlt: 'Three mobile screens from the Marlboro.ph sustainability page: pledge confirmation, impact stats, and store-code entry',
    imageFocus: 'center',
  },
  {
    slug: 'prestige-paper-products',
    name: 'Prestige Paper',
    cat: 'E-commerce · via CoreProc',
    device: 'web',
    c1: '#af2f1b', c2: '#fcf4b8', // sampled
    tag: 'Private · contract ended', // TODO: confirm wording / OK to show
    lede: 'Full frontend revamp of an outdated storefront into an editorial-style site for a paper goods brand, including a responsive product gallery and a reusable layout system.',
    meta: [['Role', 'TODO'], ['Type', 'Editorial e-commerce'], ['Status', 'Private']],
    quote: null, // TODO
    tags: ['Revamp', 'E-commerce', 'Vue'],
    link: { label: 'No longer public', href: null },
    imageAlt: 'Prestige Paper Products storefront after the revamp — responsive product gallery.',
  },
  {
    slug: 'meetmd', // TODO: entire entry; no data or image in repo
    name: 'MeetMD',
    cat: 'TODO',
    device: 'phone',
    c1: '#047857', c2: '#0ea5e9', // placeholder from mockup
    tag: 'TODO',
    lede: 'TODO',
    meta: [['Role', 'TODO'], ['When', 'TODO'], ['Scope', 'TODO']],
    quote: null,
    tags: [],
    link: { label: 'TODO', href: null },
    imageAlt: 'TODO',
  },
  {
    slug: 'coreproc-website',
    name: 'CoreProc',
    cat: 'Company website',
    device: 'web',
    url: 'coreproc.com',
    c1: '#51691d', c2: '#9fe234', // sampled
    tag: 'Live · coreproc.com',
    lede: 'Corporate site for a B2B SaaS company. Supporting UI and frontend development — contributed design work in Figma and helped build the site against a cohesive visual language and dev-ready specs.',
    meta: [['Role', 'Supporting UI + dev'], ['Type', 'Corporate site'], ['Tool', 'Figma']],
    quote: null, // TODO
    tags: ['Web', 'Corporate'],
    link: { label: 'Visit site', href: 'https://coreproc.com/' },
    imageAlt: 'CoreProc corporate site homepage — full-width hero over a product feature grid.',
  },
  {
    slug: 'eme',
    name: 'Eeny Meeny Eats',
    cat: 'Personal · web app',
    device: 'web',
    url: 'emechos.netlify.app',
    c1: '#ca8e95', c2: '#895455', // sampled; TODO: the brand pink may read better
    tag: 'Personal · live',
    lede: 'Self-initiated food discovery app for “kahit saan” eaters — browse nearby restaurants and cafes, then let the randomizer pick.',
    meta: [['Role', 'Design + build'], ['Type', 'Self-initiated web app'], ['Stack', 'Vue']],
    quote: null, // candidate (verbatim from description): 'Fast food is left out on purpose; the neo-brutalist UI uses my own retro food illustrations.'
    tags: ['Web App', 'Self-initiated', 'Vue'],
    link: { label: 'Try it', href: 'https://emechos.netlify.app/' },
    imageAlt: 'Eeny Meeny Eats homepage — “Kahit saan.” “Ikaw bahala.” in bold type on pink, ringed by retro food illustrations above a “Bahala na!” button.',
  },
  {
    slug: 'halden',
    name: 'Halden',
    cat: 'Concept · Astro',
    device: 'web',
    url: 'halden-mobile-detailing.vercel.app',
    c1: '#d6263d', c2: '#d75768', // sampled
    tag: 'Concept',
    lede: 'Self-initiated concept site for a mobile car-detailing service — a premium, photo-led landing page built in Astro, with a quote builder that prices a job live from postcode, car size, package and add-ons.',
    meta: [['Role', 'Design + build'], ['Stack', 'Astro'], ['Feature', 'Live quote builder']],
    quote: null, // TODO
    tags: ['Concept', 'Landing Page', 'Astro'],
    link: { label: 'View concept', href: 'https://halden-mobile-detailing.vercel.app/' },
    imageAlt: 'Halden Mobile Detailing homepage — “Showroom finish. On your driveway.” beside a glossy red convertible.',
  },
  {
    slug: 'alon-resort', // TODO: entire entry; no data or image in repo
    name: 'Alon Resort',
    cat: 'TODO',
    device: 'web',
    c1: '#0e7490', c2: '#f2c48d', // placeholder from mockup
    tag: 'TODO',
    lede: 'TODO',
    meta: [['Role', 'TODO'], ['Stack', 'TODO'], ['Status', 'TODO']],
    quote: null,
    tags: [],
    link: { label: 'Coming soon', href: null },
    imageAlt: 'TODO',
  },
]

/* Same guard style as recommendations.js / skills.js: fail the build, not the page. */
for (const p of items) {
  if (p.meta.length !== 3) throw new Error(`work.js: ${p.slug} needs exactly 3 meta rows`)
}

export const work = items.map((p) => ({ ...p, img: imageFor(p.slug) }))
export default work
```

The hero's 4 pinned cards (`data-go` indexes 0, 1, 2, 7 in the mockup) should reference slugs rather than array positions, e.g. `HERO_CARDS = [{ slug: 'vibeteams', line: … }, …]`. Their one-liners can come from each project's existing `blurb`.
