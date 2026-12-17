/* The Work section: ten projects, in scroll order.

   Every value is real copy from the codebase (the previous projects.js and
   experience.js). Nothing is filled in from the redesign mockup. An optional
   field (`role`, `client`, `year`, `stack`, `status`, `quote`, `link`) is left
   out when the codebase has no value for it, and the UI drops that element for
   that project instead of showing a placeholder.

   Shape:
     slug         id. The Work item renders as #work-<slug>.
     name         display name.
     category     short line above the name.
     tags         chips under the panel.
     role, client, year, stack, status
                  optional meta rows, shown in this order where present.
     description  the panel's paragraph.
     blurb        optional. The one-liner on a hero card.
     quote        optional. A verbatim key-decision line. Only VibeTeams has one.
     link         optional. { label, href }. An href starting with `/` is an
                  internal route; anything else opens the live site.
     image        { file, width, height, alt, fit?, focus? }. `file` resolves
                  against src/assets/images/work/. `fit: 'contain'` centres a
                  logo on an accent-tinted panel instead of cropping it.
     accent       [c1, c2]. Glow and tint colours, sampled from the real
                  screenshot (docs/redesign-audit.md, section 8).
     study, outcome
                  VibeTeams only. The full case study at /work/vibeteams.

   Scripts in scripts/ import this file under plain Node, so it must not use
   import.meta.glob or any other Vite-only API. Image files are resolved in
   components/ProjectShot.vue. */

export const projects = [
  {
    slug: 'vibeteams',
    name: 'VibeTeams',
    category: 'SaaS · AI platform',
    tags: ['UI/UX', 'SaaS', 'Vue'],
    role: 'Lead UI/UX & frontend',
    client: 'CoreProc, Inc. (internal)',
    year: 'Oct 2025 – Jan 2026',
    stack: 'Figma → Vue 3',
    status: 'Live in production',
    description:
      'A chat platform where you consult a team of specialist agents, not a single chatbot. Led the UI/UX for the room and agent system in Figma and built the Vue 3 frontend.',
    blurb: 'Consult a team of specialist agents, not a chatbot. Design led, frontend built.',
    // Verbatim from the case study's "The key decision" beat below.
    quote:
      'I chose to expose the intermediate steps — more states to design and build — because that legibility IS the value proposition.',
    link: { label: 'Read the case study', href: '/work/vibeteams' },
    image: {
      // A real room. The Work frame crops it to 16:10 from the top, which keeps
      // the thinking and consulting states and drops the message box.
      file: 'vibeteams-teamchat.webp',
      width: 1440,
      height: 1024,
      alt: 'A VibeTeams room for the “Innovative Thinkers Team” (5 agents): DIVA shows “Thinking…” under the user’s question while a Creative Catalyst card reads “We are consulting Creative Catalyst for expert advice.”',
    },
    accent: ['#2a1fa8', '#8e4b91'],

    /* The case study, verbatim. Rendered by views/CaseStudyView.vue.
       Beat shapes: `label`, optional `kicker` (a clause after the label),
       `body` prose, and/or `items` of { lead, body }. */
    study: {
      tagline: 'a chat platform where you consult a team, not a chatbot',
      meta: [
        { label: 'Role', value: 'Lead UI/UX & frontend' },
        { label: 'Stack', value: 'Figma → Vue 3' },
        { label: 'Timeline', value: '~3 months' },
        { label: 'Year', value: 'Oct 2025 – Jan 2026' },
        { label: 'Status', value: 'Live in production' },
      ],
      /* Screenshots, each placed beside the part of the story it shows.
         Sizes are the files' real pixel dimensions. `crop` on the zoom is
         [x, y, width, height] in those pixels: a CSS crop of the same file. */
      shots: {
        room: {
          file: 'vibeteams-teamchat.webp',
          width: 1440,
          height: 1024,
          alt: 'A VibeTeams room for the “Innovative Thinkers Team” (5 agents). DIVA greets the user, then shows “Thinking…” under their question, while a Creative Catalyst card reads “We are consulting Creative Catalyst for expert advice.” A VERA Review toggle, set to Active, sits above the message box, and a sidebar on the left lists navigation and past chats.',
        },
        roomZoom: {
          file: 'vibeteams-teamchat.webp',
          width: 1440,
          height: 1024,
          crop: [318, 494, 1104, 262],
          alt: 'Close-up of the same room: DIVA’s “Thinking…” state above Creative Catalyst’s green avatar and the line “We are consulting Creative Catalyst for expert advice. Please hold on while they analyze your request.”',
        },
        creator: {
          file: 'vibeteams-team-creator.webp',
          width: 1440,
          height: 921,
          alt: 'The VibeTeams Create Team screen: “Build an AI team to solve your problem.” above a single prompt box asking “What are you trying to solve?”, with three example teams below (AI Boardroom, Content & Marketing, Business Strategy), each with a “Use this example” button.',
        },
        dashboard: {
          file: 'vibeteams-dashboard.webp',
          width: 1440,
          height: 1273,
          alt: 'The VibeTeams dashboard: a banner reading “Describe your perfect AI team, and we’ll build it for you” with Create Your Team and View All Teams buttons, three example teams (Philosophy Pages Club, Comfort Food Circle, Office Plant Care Committee), two recently accessed 5-agent teams, and a Plan Overview card showing the Plus plan at $9/month.',
        },
      },
      beats: [
        {
          label: 'Problem',
          body:
            'General AI assistants give you one generalist you re-brief on every question. ' +
            'VibeTeams is built on a different idea: real work gets done by teams of ' +
            'specialists. The product is organized into rooms — a room is a focused team of ~5 ' +
            'agents (a frontend dev team, a content team) that share context, orchestrated by ' +
            'DIVA, the assistant that assembles the team from a plain-language request. The ' +
            'design problem: make a room of five agents feel like a team collaborating, not ' +
            'five chatbots in a list — for a “no tech skills” audience, at scales from one ' +
            'person to an enterprise.',
        },
        {
          label: 'The key decision',
          kicker: 'make the invisible work legible',
          body:
            'The hardest moment in a multi-agent chat is the wait. Several agents work in ' +
            'parallel behind the scenes, and a generic spinner throws away the one thing that ' +
            'makes VibeTeams different: that a team is on it. So I designed the thinking state ' +
            'to narrate the collaboration — DIVA responds first, then the UI surfaces which ' +
            'specific agents are being consulted (“Consulting Creative Catalyst…”, a ' +
            '“Consulting 2 agents” indicator with each agent’s color) before their answers ' +
            'resolve. The tradeoff: speed-of-perception vs. honesty-of-process. The faster path ' +
            'was to buffer everything and show one clean answer. I chose to expose the ' +
            'intermediate steps — more states to design and build — because that legibility IS ' +
            'the value proposition.',
        },
        {
          label: 'Owning both ends',
          body:
            'As lead UI/UX, I owned the design direction and built the Vue 3 frontend myself — ' +
            'which is why the hardest parts came out right. Consulting states, streaming order, ' +
            'thinking transitions — none of that is real in a static Figma frame; it only tells ' +
            'the truth in the running app. Building it myself meant I could tune timing and ' +
            'sequencing live instead of specifying a feeling and hoping it survived handoff. ' +
            'The persistent agent rail came from the same instinct — keep the five agents ' +
            'visible so the team stays present even when only DIVA is talking.',
        },
        {
          label: 'Supporting decisions',
          items: [
            {
              lead: 'DIVA over a config form',
              body:
                'Building a team could have been a setup form. I made it conversational — ' +
                'describe the team, DIVA returns a structured, editable 5-agent team. Lower ' +
                'barrier for non-technical users, at the cost of a slower path for power ' +
                'users. Right trade for the audience.',
            },
            {
              lead: 'One system, three scales',
              body:
                'The same room concept holds for a solo user, a family, and an enterprise ' +
                'sharing credits under one group plan — without bloating the interface.',
            },
          ],
        },
      ],
    },
    outcome: {
      body:
        'Shipped end to end in ~3 months and live in production at vibeteams.ai — ' +
        'DIVA-assisted team creation, real-time multi-agent chat with per-agent consulting ' +
        'states, and account management across personal, group, and enterprise plans. ' +
        'Led design and built the Vue 3 frontend.',
    },
    site: 'https://vibeteams.ai/',
  },
  {
    slug: 'clowder',
    name: 'Clowder Chat',
    category: 'iOS app · freelance',
    tags: ['Mobile', 'iOS', 'Figma'],
    role: 'Frontend developer & QA',
    client: 'US-based client',
    year: '2026 – present',
    status: 'Live on the App Store',
    description:
      'Live chat rooms that open for an hour, built around topics, voice and illustrated cat avatars. Frontend development and QA for a US-based client, from building screens to testing each release, through to the App Store launch.',
    blurb: 'Live chat rooms that open for an hour. Now on the App Store.',
    link: {
      label: 'View on the App Store',
      href: 'https://apps.apple.com/ph/app/clowder-chat/id6792443677',
    },
    image: {
      file: 'clowder.webp',
      width: 1440,
      height: 900,
      alt: 'Three iPhones on pale green showing Clowder Chat — the home feed of trending and active rooms, a live “Sunday Gouache Club” room chat, and the room search screen.',
      focus: 'center',
    },
    accent: ['#0b9054', '#2fd06d'],
  },
  {
    slug: 'coreproc-website',
    name: 'CoreProc website',
    category: 'Company website',
    tags: ['Web', 'Corporate'],
    role: 'Supporting UI & dev',
    client: 'CoreProc, Inc. (internal)',
    description:
      'Corporate site for a B2B SaaS company. Supporting UI and frontend development — contributed design work in Figma and helped build the site against a cohesive visual language and dev-ready specs.',
    link: { label: 'Visit site', href: 'https://coreproc.com/' },
    image: {
      file: 'coreproc-website.webp',
      width: 2880,
      height: 1800,
      alt: 'CoreProc homepage — “Anyone can build software. We stay to run it.” in white and lime on black, over a red and teal particle field.',
    },
    accent: ['#51691d', '#9fe234'],
  },
  {
    slug: 'marlboro',
    name: 'Marlboro.ph',
    category: 'Campaign page',
    tags: ['Consumer', 'Rewards', 'Campaign', 'Figma'],
    role: 'Lead UI (Figma)',
    client: 'via CoreProc, Inc.',
    description:
      'Campaign page for Marlboro.ph pairing store-code entry with an environmental pledge. Designed mobile-first in Figma, with every module mapped across its states — the layout became the template for the brand’s 2027 promo pages.',
    link: { label: 'Visit site', href: 'https://marlboro.ph/' },
    image: {
      file: 'marlboro.webp',
      width: 1440,
      height: 900,
      alt: 'Three mobile screens from the Marlboro.ph sustainability page: pledge confirmation, impact stats, and store-code entry.',
      // Three phones side by side: crop from the centre, not the top.
      focus: 'center',
    },
    accent: ['#8e302d', '#ac2f2d'],
  },
  {
    slug: 'prestige-paper-products',
    name: 'Prestige Paper',
    category: 'Editorial e-commerce',
    tags: ['Revamp', 'E-commerce', 'Vue'],
    role: 'Lead UI/UX & dev',
    client: 'via CoreProc, Inc.',
    description:
      'Full frontend revamp of an outdated storefront into an editorial-style site for a paper goods brand, including a responsive product gallery and a reusable layout system.',
    // No link: the client contract ended and the site is no longer public.
    image: {
      file: 'prestige-paper-products.webp',
      width: 1440,
      height: 900,
      alt: 'Prestige Paper Products homepage — a paper-craft sun, balloons and pinwheel on red behind the headline “Explore a different view, worthy to pursue”.',
    },
    accent: ['#af2f1b', '#fcf4b8'],
  },
  {
    slug: 'synerpark',
    name: 'SynerPark',
    category: 'Smart-parking platform',
    tags: ['Landing Page', 'UX', 'Nuxt'],
    role: 'Lead UI/UX & frontend',
    client: 'via CoreProc, Inc.',
    status: 'Live in production',
    description:
      'Smart parking payment platform. Designed the mobile-first UX down to a 3-step QR flow and built the Nuxt frontend, tuned for low-end Android devices.',
    blurb: 'Smart parking payments — a mobile-first UX down to a 3-step QR flow.',
    link: { label: 'Visit site', href: 'https://synerpark.com/' },
    image: {
      // SWAP: shows the desktop marketing homepage, not the 3-step QR flow the
      // description is about. A phone shot of the payment flow would fit better.
      file: 'synerpark.webp',
      width: 2880,
      height: 1800,
      alt: 'SynerPark marketing homepage — “The future of parking is here” in white on deep indigo beside parking illustrations, above a “Why choose SynerPark?” feature grid.',
    },
    accent: ['#35338c', '#464cae'],
  },
  {
    slug: 'eme',
    name: 'Eeny Meeny Eats',
    category: 'Self-initiated web app',
    tags: ['Web App', 'Self-initiated', 'Vue'],
    role: 'Design & build',
    client: 'Personal project',
    description:
      'Self-initiated food discovery app for “kahit saan” eaters — browse nearby restaurants and cafes, then let the randomizer pick. Fast food is left out on purpose; the neo-brutalist UI uses my own retro food illustrations.',
    blurb: 'Food discovery for “kahit saan” eaters — browse nearby, then let the randomizer pick.',
    link: { label: 'Try it', href: 'https://emechos.netlify.app/' },
    image: {
      // 4146×2360 and 570 KB: worth re-exporting at 1440×900.
      file: 'eme.webp',
      width: 4146,
      height: 2360,
      alt: 'Eeny Meeny Eats homepage — “Kahit saan.” “Ikaw bahala.” in bold type on pink, ringed by retro food illustrations above a “Bahala na!” button.',
    },
    accent: ['#ca8e95', '#895455'],
  },
  {
    slug: 'halden',
    name: 'Halden',
    category: 'Concept site · Astro',
    tags: ['Concept', 'Landing Page', 'Astro'],
    role: 'Design & build',
    client: 'Personal concept',
    stack: 'Astro',
    description:
      'Self-initiated concept site for a mobile car-detailing service — a premium, photo-led landing page built in Astro, with a quote builder that prices a job live from postcode, car size, package and add-ons.',
    link: { label: 'View concept', href: 'https://halden-mobile-detailing.vercel.app/' },
    image: {
      file: 'halden.webp',
      width: 2880,
      height: 1828,
      alt: 'Halden Mobile Detailing homepage — “Showroom finish. On your driveway.” beside a glossy red convertible.',
    },
    accent: ['#d6263d', '#d75768'],
  },
  {
    slug: 'my-shopping-box',
    name: 'My Shopping Box',
    category: 'E-commerce storefront',
    tags: ['E-commerce', 'Blade'],
    role: 'Lead UI/UX & dev',
    client: 'via CoreProc, Inc.',
    description:
      'E-commerce product showcase with an editorial layout and brand-forward identity. Blade templates, reusable product cards, and an image pipeline that keeps a growing SKU catalog fast.',
    link: { label: 'Visit site', href: 'https://my-shoppingbox.com/ph' },
    image: {
      // SWAP: shows the sign-up hero, not the product cards the description
      // talks about.
      file: 'my-shopping-box.webp',
      width: 2880,
      height: 1800,
      alt: 'My Shopping Box homepage — “Shop at US & EU online stores & ship to the PH” above a woman holding gift-wrapped parcels on an orange wave.',
    },
    // Not in the audit; sampled from the screenshot the same way.
    accent: ['#c2410c', '#f6931c'],
  },
  {
    slug: 'adrians-portfolio',
    name: "Adrian's Portfolio",
    category: 'Client portfolio',
    tags: ['Portfolio', 'TSX', 'Tailwind'],
    stack: 'TSX & Tailwind',
    description:
      'A fully custom portfolio — no template — designed in Figma and shipped solo. TSX and Tailwind with scroll-based animation, deployed on Vercel.',
    link: { label: 'Visit site', href: 'https://lemonadezzz.vercel.app/' },
    image: {
      file: 'adrians-portfolio.webp',
      width: 2880,
      height: 1800,
      alt: 'Adrian Ramirez’s portfolio homepage — “Hi, I’m Adrian Ramirez” in white and red on black, beside a terminal-style card.',
    },
    // Not in the audit; sampled from the screenshot the same way.
    accent: ['#722329', '#dc3544'],
  },
]

/* Meta rows for the Work panel, in a fixed order, only where a value exists. */
const META = [
  ['role', 'Role'],
  ['client', 'Client'],
  ['year', 'When'],
  ['stack', 'Stack'],
  ['status', 'Status'],
]
export const metaRows = (p) => META.filter(([k]) => p[k]).map(([k, label]) => [label, p[k]])

/* The four projects pinned to the hero, by slug. */
export const HERO_PICKS = ['vibeteams', 'synerpark', 'clowder', 'eme']

for (const p of projects) {
  if (!p.image?.file || !p.image.alt)
    throw new Error(`projects.js: ${p.slug} needs an image and alt`)
  if (p.quote && p.study && !p.study.beats.some((b) => b.body?.includes(p.quote)))
    throw new Error(`projects.js: the quote for ${p.slug} is not verbatim from its case study`)
}
for (const slug of HERO_PICKS) {
  if (!projects.some((p) => p.slug === slug)) throw new Error(`projects.js: no project ${slug}`)
}

export default projects
