import { stack } from './stack'

// Ordered as a continuum: design → the system that joins them → build.
// Design Systems sits in the middle on purpose; it is the bridge card.
//
// The copy argues the *advantage*, not the inventory. Each card names the thing
// that stops being a problem because one person holds all three — no handoff to
// lose the intent, no spec to go stale, no design decision that dies on contact
// with the code. Three disciplines listed side by side is a CV; three
// disciplines in one pair of hands is the reason to hire.
//
// Round 2 adds three optional fields per discipline, all from facts already
// in projects.js and experience.js (see docs/copy-review.md):
//   `deliverables`  "What you get": concrete things a client receives
//   `tools`         names from stack.js — checked at import, so a tool
//                   renamed there cannot leave a stale name here
//   `proof`         "Where it shows": { slug, note } pointing at projects.js
export const skills = [
  {
    // `key`: a short name for the discipline (once the id of its own phone
    // sheet, #skills-<key>; old links of that form open What I Build).
    key: 'design',
    icon: 'palette',
    eyebrow: 'start · design',
    title: 'UI/UX Design',
    description:
      'I design knowing exactly what it costs to build, so nothing gets specced that has to be walked back later. Wireframe to high-fidelity in Figma, already shaped for the code it becomes.',
    deliverables: [
      'Wireframes to high-fidelity screens in Figma',
      'Prototypes you can tap through',
      'Mobile-first flows with as few steps as the job allows',
      'Design QA: each build checked against the spec',
    ],
    tools: ['Figma', 'Photoshop', 'Canva'],
    proof: [
      { slug: 'synerpark', note: 'Mobile-first UX, down to a 3-step QR flow.' },
      { slug: 'clowder', note: 'A Figma prototype of the app’s real flows.' },
      { slug: 'vibeteams', note: 'Designed the room and agent system in Figma.' },
    ],
  },
  {
    key: 'systems',
    icon: 'layers',
    eyebrow: 'connective tissue',
    title: 'Design Systems',
    bridge: true,
    description:
      'One system, defined once, living in Figma and in the components at the same time. There is no translation step to drift out of sync — because there is no translation step.',
    deliverables: [
      'Design tokens that Figma and the code both use',
      'Every module mapped across its states',
      'Reusable components and layout systems',
      'One system for a solo user and an enterprise alike',
    ],
    tools: ['Figma', 'Tailwind', 'Reka UI'],
    proof: [
      {
        slug: 'marlboro',
        note: 'Every module mapped across its states. The layout became the template for the brand’s 2027 promo pages.',
      },
      {
        slug: 'vibeteams',
        note: 'The same room concept works for a solo user, a family and an enterprise.',
      },
      {
        slug: 'prestige-paper-products',
        note: 'A reusable layout system under the revamped storefront.',
      },
    ],
  },
  {
    key: 'frontend',
    icon: 'code-xml',
    eyebrow: 'end · build',
    title: 'Frontend Development',
    description:
      'I build what I designed, in Vue, React, Nuxt and Tailwind. The intent survives to production intact — the person defending the details in the code is the one who chose them.',
    deliverables: [
      'Vue, React and Nuxt components, built from my own designs',
      'The states a static frame can’t show: streaming, loading, thinking',
      'Frontends tuned for low-end Android devices',
      'Responsive layouts in Tailwind',
    ],
    tools: ['Vue', 'React', 'Nuxt', 'Tailwind', 'HTML/CSS/JS'],
    proof: [
      { slug: 'vibeteams', note: 'Built the Vue 3 frontend. Live at vibeteams.ai.' },
      { slug: 'synerpark', note: 'Built the Nuxt frontend. It runs at real parking sites.' },
      {
        slug: 'halden',
        note: 'Built in Astro, with a quote builder that prices the job as you go.',
      },
    ],
  },
]

/* "How I work": the same continuum as the three cards, as steps. It is a
   real sequence (design, then the system, then the build), which is why the
   page numbers it. */
export const PROCESS = [
  {
    step: 'Design',
    body: 'I start in Figma, wireframes first, then high fidelity. I already know what each screen will cost to build.',
  },
  {
    step: 'System',
    body: 'Tokens and components are defined once and live in Figma and in the code at the same time, so the two can’t drift apart.',
  },
  {
    step: 'Build',
    body: 'I build it myself in Vue, React or Nuxt, and tune timing and states in the running app instead of writing them up for a handoff.',
  },
]

/* A tool named here that stack.js does not list fails the build, rather than
   printing a tool the Toolbox page has never heard of. */
const KNOWN_TOOLS = new Set(stack.flatMap((g) => g.items))
for (const skill of skills) {
  for (const tool of skill.tools || []) {
    if (!KNOWN_TOOLS.has(tool)) throw new Error(`skills.js: "${tool}" is not in stack.js`)
  }
}

export default skills
