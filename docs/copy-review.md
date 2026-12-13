# Copy review: newspaper revamp, round 2

Every sentence that is new or reworded in this round is listed here, with the page it appears on and the data field it lives in. Paths are relative to `jz-portfolio/src/data/`. Nothing here adds a client, a number, a year, a result or a quote; the source column shows the facts each line was built from.

To change a line, edit the field. Components print the data and hold no copy of their own.

Tick each box once you're happy with the line.

## Front Page

| ✓ | Copy | Field | Built from |
|---|---|---|---|
| [ ] | I design and I build. UI/UX engineer, working remote from the Philippines on GMT+8, and shipping since 2023. | `site.js` → `ABOUT[0]` | `metrics.js` (since 2023, PH, gmt+8), `JOB_TITLE`, the headline |
| [ ] | At CoreProc I take products from Figma to production. I led design and frontend on VibeTeams, and on client products SynerPark and Prestige Paper. On the side I freelance on Clowder, an iOS app for a US-based client: Figma prototypes, design tokens, and checking each build against the spec. | `site.js` → `ABOUT[1]` | `experience.js`, the two current roles |
| [ ] | Julia Almoite, UI/UX engineer, working remote from the Philippines. | `site.js` → `PORTRAIT_CAPTION` | `SITE_NAME`, `JOB_TITLE`, `metrics.js` |
| [ ] | Hover or tap the print for colour. | `site.js` → `PRINT_HINT` | Round 1's portrait caption, moved into data |
| [ ] | Available for work *(box heading)* | `sections/FrontPage.vue` heading; items from `site.js` → `AVAILABILITY` | Round 1's Classifieds ad |
| [ ] | Email me, or clip the coupon on the Contact page. | `site.js` → `AVAILABLE_NOTE` | The email and the coupon on the Contact page |
| [ ] | Featured this week: VibeTeams, SynerPark, Marlboro.ph, Eeny Meeny Eats *(choice and order)* | `edition.js` → `FRONT_FEATURED` | Each item prints its existing `blurb` |

## Projects

| ✓ | Copy | Field | Built from |
|---|---|---|---|
| [ ] | Campaign page, designed mobile-first in Figma. The layout became the template for the brand's 2027 promo pages. | `projects.js` → Marlboro `blurb` | Marlboro `description` |
| [ ] | Built in Astro. The quote builder prices a job live from postcode, car size, package and add-ons. | `projects.js` → Halden `detail` | Halden `description` |

On Case Studies, the side stories now also print the sentences of `description` after the first (`detailLine` in `edition.js`), plus `outcome` where one exists. These are your words, unchanged.

## What I Do

**What you get** (`skills.js` → `deliverables`)

| ✓ | Discipline | Copy | Built from |
|---|---|---|---|
| [ ] | UI/UX Design | Wireframes to high-fidelity screens in Figma | UI/UX `description` |
| [ ] | UI/UX Design | Prototypes you can tap through | Clowder `description` |
| [ ] | UI/UX Design | Mobile-first flows with as few steps as the job allows | SynerPark `description` (3-step QR flow) |
| [ ] | UI/UX Design | Design QA: each build checked against the spec | `experience.js`, freelance role |
| [ ] | Design Systems | Design tokens that Figma and the code both use | Design Systems `description`; Clowder (tokens) |
| [ ] | Design Systems | Every module mapped across its states | Marlboro `description` |
| [ ] | Design Systems | Reusable components and layout systems | Prestige, My Shopping Box `description` |
| [ ] | Design Systems | One system for a solo user and an enterprise alike | VibeTeams study, "One system, three scales" |
| [ ] | Frontend | Vue, React and Nuxt components, built from my own designs | Frontend `description` |
| [ ] | Frontend | The states a static frame can't show: streaming, loading, thinking | VibeTeams study, "Owning both ends" |
| [ ] | Frontend | Frontends tuned for low-end Android devices | SynerPark `description` |
| [ ] | Frontend | Responsive layouts in Tailwind | Frontend `description`; Prestige (responsive gallery) |

**Tools** (`skills.js` → `tools`). The names come from `stack.js`, and the build fails if one isn't there. UI/UX: Figma, Photoshop, Canva. Design Systems: Figma, Tailwind, Reka UI. Frontend: Vue, React, Nuxt, Tailwind, HTML/CSS/JS. **Check:** are these the right tools for each discipline?

**Where it shows** (`skills.js` → `proof[].note`)

| ✓ | Discipline / project | Copy | Built from |
|---|---|---|---|
| [ ] | UI/UX · SynerPark | Mobile-first UX, down to a 3-step QR flow. | SynerPark `description` |
| [ ] | UI/UX · Clowder | A Figma prototype of the app's real flows. | Clowder `description` |
| [ ] | UI/UX · VibeTeams | Designed the room and agent system in Figma. | VibeTeams `description` |
| [ ] | Systems · Marlboro.ph | Every module mapped across its states. The layout became the template for the brand's 2027 promo pages. | Marlboro `description` |
| [ ] | Systems · VibeTeams | The same room concept works for a solo user, a family and an enterprise. | VibeTeams study |
| [ ] | Systems · Prestige Paper | A reusable layout system under the revamped storefront. | Prestige `description` |
| [ ] | Frontend · VibeTeams | Built the Vue 3 frontend. Live at vibeteams.ai. | VibeTeams `outcome` |
| [ ] | Frontend · SynerPark | Built the Nuxt frontend. It runs at real parking sites. | SynerPark `description`, `outcome` |
| [ ] | Frontend · Halden | Built in Astro, with a quote builder that prices the job as you go. | Halden `description` |

**How I work** (`skills.js` → `PROCESS`)

| ✓ | Step | Copy | Built from |
|---|---|---|---|
| [ ] | Design | I start in Figma, wireframes first, then high fidelity. I already know what each screen will cost to build. | UI/UX `description` |
| [ ] | System | Tokens and components are defined once and live in Figma and in the code at the same time, so the two can't drift apart. | Design Systems `description` |
| [ ] | Build | I build it myself in Vue, React or Nuxt, and tune timing and states in the running app instead of writing them up for a handoff. | Frontend `description`; VibeTeams "Owning both ends" |

## Experience

| ✓ | Copy | Field | Built from |
|---|---|---|---|
| [ ] | Section name "Experience" (was "The Record") | `edition.js` → `HOME_PAGES` | — |
| [ ] | Shipping since 2023. *(section note)* | Derived from `metrics.js` → `since` | — |
| [ ] | Shipped: VibeTeams · SynerPark · Prestige Paper Products · CoreProc, Inc. Website | `experience.js` → CoreProc `shipped` | The CoreProc `description` names each one |
| [ ] | Shipped: Clowder | `experience.js` → freelance `shipped` | The freelance `description`. The Makati portfolio isn't linked, because nothing says which project it is |
| [ ] | Pull quote: "Her ability to code what she designs is incredibly rare." (Justin Barnes) | `recommendations.js` → `pull` | Verbatim from his recommendation. The build fails if it stops being an exact substring |

## Toolbox

| ✓ | Group | Copy (`stack.js` → `use`) | Built from |
|---|---|---|---|
| [ ] | Design | Wireframes, prototypes and tokens in Figma, plus branding and landing pages. | Skills copy; `experience.js` (branding, landing pages) |
| [ ] | Development | Components and production frontends in Vue, React and Nuxt, styled with Tailwind. | Frontend `description` |
| [ ] | AI Tools | The assistants I keep open while I design and build. | **Weakest line.** Nothing in the repo says how you use these tools, so it says as little as possible. Please rewrite it in your own words. |

## Letters

| ✓ | Copy | Field | Note |
|---|---|---|---|
| [ ] | What leaders, teammates, and mentors say about working with me — straight from LinkedIn. | `recommendations.js` → `LETTERS_DEK` | Round 1's /recommendation dek, now shared with the homepage |
| [ ] | 6 letters, printed in full *(section note)* | `sections/Letters.vue`, count from the data | — |
| [ ] | The letters supplement *(link to /recommendation)* | `sections/Letters.vue` | — |

All six recommendations now appear in full on the homepage. The teaser cut (`teaser()`) is gone.

## Contact

| ✓ | Copy | Note |
|---|---|---|
| [ ] | Section name "Contact", with "Classifieds" as its note | The ads and coupon copy are unchanged |

## Navigation and links

| ✓ | Copy | Where |
|---|---|---|
| [ ] | Front Page · What I Do · Case Studies · The Long Read · Experience · Toolbox · Letters · Contact | Section bar (`edition.js` → `HOME_PAGES[].label`) |
| [ ] | Sections / Close | Phone section bar button |
| [ ] | ← Back to the paper | Section bar on /selected-work and /recommendation |
| [ ] | Every project, in the archive supplement | Case Studies, link to /selected-work (was "Full archive → /selected-work") |
| [ ] | The full case study is The Long Read. | Case Studies lead story (was "The full case study: C2, The Long Read.") |
| [ ] | Page 1 … Page 8 | Folio at the foot of every page (replaces A1…G1) |
