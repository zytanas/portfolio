# Copy review: newspaper revamp, rounds 2 and 3

Every sentence that is new or reworded is listed here, with the page it appears on and the data field it lives in. Paths are relative to `jz-portfolio/src/data/`. Nothing here adds a client, a number, a year, a result or a quote; the source column shows the facts each line was built from.

To change a line, edit the field. Components print the data and hold no copy of their own.

Tick each box once you're happy with the line.

## Round 5: the phone edition

No sentence was reworded or shortened for phones, so there was nothing for the humanizer to rewrite. The phone sheets *rearrange* the same data. The places where a phone sheet folds or leaves out words that the desktop page prints are listed below, so you can decide whether each one is right. Every word still exists in the data and on the desktop page. On a phone the folded text is still in the page for screen readers and search.

| ✓ | On the phone | What the desktop prints | Where |
|---|---|---|---|
| [ ] | Featured this week: each project's blurb on **one line**, cut with "…" | The whole blurb | Front Page (`edition.js` → `FRONT_FEATURED`, each project's `blurb`) |
| [ ] | Where it shows: the **first two** projects, **names only** | Three projects, each with its note | What I Build sheets (`skills.js` → `proof`) |
| [ ] | The lead story's picture caption is left out | The caption under the VibeTeams picture | Projects, sheet 1 (`projects.js` → VibeTeams `imageAlt`; the picture keeps it as alt text) |
| [ ] | The red "Current" tab is left out; the period ("2024 — present") says the same | A "Current" tab over each current role | Experience |
| [ ] | The CoreProc entry folds after four lines behind **Read more** / **Show less** | The whole entry | Experience (`experience.js` → CoreProc `description`; it folds only when the text runs past about six lines at 390px) |

New interface text on phones (none of it comes from the data files, because it describes the paper rather than the work):

| ✓ | Copy | Where |
|---|---|---|
| [ ] | Page 3 of 13 | Foot of every phone sheet (desktop keeps "Page 3") |
| [ ] | WHAT I BUILD · 2/3 | Folio strip at the top of a sheet that is one of several |
| [ ] | Read more / Show less | Experience, the folded entry |
| [ ] | Page 3 of 13, What I Build, part 2 of 3 | Screen-reader announcement after each turn |

## Round 3: developer vocabulary

The newspaper framing stays; the section names now speak a frontend developer's language. Only the labels changed. The page ids (`#skills #work #vibeteams #experience #stack #recommendations #contact`) didn't, so old links still open the right page. Each label was run through the humanizer, which flagged nothing.

| ✓ | Was | Now | Where |
|---|---|---|---|
| [ ] | What I Do | What I Build | `edition.js` → `HOME_PAGES`, section title, front-page button |
| [ ] | Case Studies | Shipped | `edition.js`, section title |
| [ ] | The Long Read | Deep Dive | `edition.js`, section title |
| [ ] | Experience (once The Record) | Changelog | `edition.js`, section title |
| [ ] | Toolbox | Stack | `edition.js`, section title |
| [ ] | Letters / Letters to the editor | Code Reviews | `edition.js`, section title, /recommendation title |
| [ ] | Contact | Open a Pull Request | `edition.js`, section title ("Classifieds" stays as its note) |
| [ ] | Every project, in the archive supplement | All projects | Shipped, link to /selected-work (now at the top of the page) |
| [ ] | The letters supplement | All code reviews | Code Reviews, link to /recommendation (now at the top of the page) |
| [ ] | The full case study is The Long Read. | Read the deep dive | Shipped, under the lead story's headline |
| [ ] | Visit vibeteams.ai | Live at vibeteams.ai | Deep Dive, under the headline (was in the sidebar) |
| [ ] | 6 letters, printed in full | 6 reviews, printed in full | Code Reviews section note |
| [ ] | Case studies *(supplement title)* | All projects | /selected-work heading, tab title and folio |
| [ ] | Recommendations *(supplement title)* | Code reviews | /recommendation heading and folio |
| [ ] | Letters 1–6 | Reviews 1–6 | /recommendation page label |
| [ ] | N reading now | N online | Live readers in the section bar |
| [ ] | The day/night edition button | A switch named "Dark mode" (on or off) | The section bar and the phone Sections menu |

**Check:** "Code Reviews" is a metaphor: the page holds LinkedIn recommendations, not reviews of code. The dek under the title ("What leaders, teammates, and mentors say…") says what they are. If the metaphor reads as misleading, "Reviews" alone is the plain fallback.

**Changelog.** Each role is set as a release entry: the period is the version line, the role is the release title, and the notes are the role's `description`, one sentence per line, then its Shipped links. Nothing is added, and there are no version numbers.

**Removed.** The T keyboard shortcut and every hint that advertised it, including the colophon line. The front-page dateline (`Est. 2023 · Philippines · Design + Frontend` and the date), the two ear boxes ("Remote · gmt+8 / PH", "Shipping since / 2023") and the italic lede under the headline ("Most teams split that into two roles…", `HERO_LEDE`, deleted from `site.js`). Each of those facts is still on the front page: in the lead paragraph and in the By the numbers box.

## Front Page

| ✓ | Copy | Field | Built from |
|---|---|---|---|
| [ ] | I design and I build. UI/UX engineer, working remote from the Philippines on GMT+8, and shipping since 2023. | `site.js` → `ABOUT[0]` | `metrics.js` (since 2023, PH, gmt+8), `JOB_TITLE`, the headline |
| [ ] | At CoreProc I take products from Figma to production. I led design and frontend on VibeTeams, and on client products SynerPark and Prestige Paper. On the side I freelance on Clowder, an iOS app for a US-based client: Figma prototypes, design tokens, and checking each build against the spec. | `site.js` → `ABOUT[1]` | `experience.js`, the two current roles |
| [ ] | Julia Almoite, UI/UX engineer, working remote from the Philippines. | `site.js` → `PORTRAIT_CAPTION` | `SITE_NAME`, `JOB_TITLE`, `metrics.js` |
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
| [ ] | Front Page · What I Build · Shipped · Deep Dive · Changelog · Stack · Code Reviews · Open a Pull Request | Section bar (`edition.js` → `HOME_PAGES[].label`), round 3 |
| [ ] | Sections / Close | Phone section bar button |
| [ ] | ← Back to the paper | Section bar on /selected-work and /recommendation |
| [ ] | All projects | Shipped, link to /selected-work (round 3; was "Every project, in the archive supplement") |
| [ ] | Read the deep dive | Shipped lead story (round 3; was "The full case study is The Long Read.") |
| [ ] | Page 1 … Page 8 | Folio at the foot of every page (replaces A1…G1) |
