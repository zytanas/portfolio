/* Each `description` states what was owned and what shipped, not what the job
 * involved. A duty list ("building SaaS products, design systems and
 * client-facing interfaces") describes a seat; a shipped outcome describes the
 * person in it — which is why the two current roles name the products.
 *
 * `clarifier` is an optional sub-line under the role title, for when the title
 * alone under-describes the scope. "UI/UX Engineer" reads as one discipline;
 * the clarifier is where the entry says it is two. No entry uses one right
 * now; if one comes back, keep it to a single row, since a clarifier on every
 * row stops being a signal.
 *
 * `shipped` (optional) lists the slugs in projects.js that the role
 * produced. Nothing renders it at the moment (the About section prints the
 * description); it is kept as the link between a role and its projects.
 * Only projects that exist in projects.js and that the description already
 * names are listed.
 *
 * This list is final copy. Nothing here is a placeholder.
 */
export const experience = [
  {
    role: 'Jr UI/UX Engineer',
    org: 'CoreProc, Inc. — Remote',
    description:
      'I take products from Figma to production. Led design and frontend on VibeTeams (live at vibeteams.ai), a multi-agent AI platform, and on client products — Synerpark, a smart-parking platform, Prestige Paper, an editorial e-commerce revamp, and My Shopping Box, an e-commerce storefront. Also supporting UI/dev on the CoreProc corporate site.',
    period: '2024 — present',
    now: true,
    shipped: [
      'vibeteams',
      'synerpark',
      'prestige-paper-products',
      'my-shopping-box',
      'coreproc-website',
    ],
  },
  {
    role: 'UI/UX Developer — Freelance',
    org: 'Independent clients · US-based',
    description:
      'UI/UX and design QA on Clowder Chat, an iOS app for a US-based client, now live on the App Store: Figma prototypes, design tokens, and QA of builds against design specs. Plus a personal portfolio build for a client in Makati. Design and frontend, end to end.',
    period: '2026 — present',
    now: true,
    shipped: ['clowder'],
  },
  {
    role: 'Front-End Developer',
    org: 'Florida, USA — Freelance',
    description: 'Branding, landing pages, and UI design for independent clients.',
    period: '2023 — 2024',
  },
  {
    role: 'Web Developer Intern',
    org: 'NMS PH — Onsite internship',
    description: 'Frontend development and hands-on industry experience.',
    period: '2023',
  },
  {
    role: 'BS Information Technology',
    org: 'STI College Baguio',
    description: 'Graduated with a focus on web development and system design.',
    period: '2019 — 2023',
    education: true,
  },
]

export default experience
