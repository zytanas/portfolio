// Real project list, carried over from the previous portfolio build.
//
// ORDER IS THE HIERARCHY
// The homepage shows the first four entries only — see data/edition.js, which
// owns the cut point. Of those four, the entry carrying the deep case study
// (VibeTeams) is the lead story on the Case Studies page and gets the Long Read
// page to itself; the other three are side stories, in this order — currently
// CoreProc, the most recognisable client name, then Halden and Eeny Meeny Eats.
//
// Everything past [3] lives behind the section's "Explore more" link. So
// reordering this array reweights the homepage; nothing else to change.
// /selected-work still renders every entry at equal weight, in this same order.
//
// IMAGERY
// There is no `image` field. A project's picture is resolved by convention
// from its `slug` — drop a file at
//
//   src/assets/images/work/<slug>.webp
//
// and it appears on the project's /selected-work entry and, for the homepage
// cut, on the Case Studies page — printed as a halftone that takes colour on
// hover. Nothing else to wire up. See
// components/ProjectThumb.vue for the lookup, and the README in that folder
// for sizing.
//
// A project with no file falls back to a typographic tile, so the grid is
// never holed while artwork is outstanding. `imageAlt` describes the shot for
// screen readers — and is printed as the lead story's photo caption — so it is
// worth writing before the file exists.
//
// HEADLINES
// `hed` is optional on any entry: a headline-style title for the newspaper
// pages. Every place that prints a headline falls back to `title` without it,
// and no entry sets one yet.
export const projects = [
  {
    slug: 'coreproc-website',
    title: 'CoreProc, Inc. Website',
    description:
      'Corporate site for a B2B SaaS company. Supporting UI and frontend development — contributed design work in Figma and helped build the site against a cohesive visual language and dev-ready specs.',
    /* ============================================================
       `blurb` — THE ONE LINE A SIDE STORY SHOWS
       ============================================================
       sections/CaseStudies.vue sets the homepage cut's non-lead entries as
       narrow side stories, which have room for a headline and a line or two.
       That is a different job from `description`, the full summary on the
       /selected-work archive — so it is its own field rather than a
       truncation. Keep it under ~90 characters; without one the side story
       falls back to `description`. */
    blurb: 'Corporate site for a B2B SaaS company — supporting UI and frontend.',
    imageAlt: 'CoreProc corporate site homepage — full-width hero over a product feature grid.',
    tech: ['Web', 'Corporate'],
    links: [{ label: '↗', href: 'https://coreproc.com/' }],

    /* ============================================================
       `role` — THE CREDIT LINE ON A SUPPORTING STUDY
       ============================================================
       Side stories and archive entries state what the involvement actually
       was, as a mono credit line in the same voice as the lead story's
       `study.roleLine` byline. One string, not segments: a credit is a single
       fact, so it has nothing to wrap between.

       It matters most where the honest answer is "supporting", as here: the
       row says so up front rather than letting the tier imply ownership.

       No `outcome` on this one, deliberately. A support contribution has no
       result of its own to claim, and an empty box would only advertise the
       absence — see the `outcome` note on the VibeTeams entry below. */
    role: 'Supporting UI + dev',
  },
  {
    slug: 'halden',
    title: 'Halden Mobile Detailing',
    description:
      'Self-initiated concept site for a mobile car-detailing service — a premium, photo-led landing page built in Astro, with a quote builder that prices a job live from postcode, car size, package and add-ons.',
    // See the `blurb` note on the CoreProc entry above.
    blurb: 'Concept site for a mobile detailing service — photo-led, with a live quote builder.',
    /* `detail` (optional): the one line of `description` the Case Studies
       page prints under the blurb. Without it the page takes the sentences
       after the first; this description is a single sentence that the blurb
       already paraphrases, so the line is set apart here instead. */
    detail:
      'Built in Astro. The quote builder prices a job live from postcode, car size, package and add-ons.',
    imageAlt:
      'Halden Mobile Detailing homepage — “Showroom finish. On your driveway.” beside a glossy red convertible.',
    tech: ['Concept', 'Landing Page', 'Astro'],
    links: [{ label: '↗', href: 'https://halden-mobile-detailing.vercel.app/' }],

    /* See the `role` note on the CoreProc entry above. Self-initiated rather
       than client work, and the credit says so instead of borrowing the weight
       of an engagement. No `outcome` for the same reason as CoreProc: a concept
       build has no shipped result of its own to claim. */
    role: 'Personal concept — design + build',
  },
  {
    slug: 'vibeteams',
    title: 'VibeTeams',
    /* The one-line summary. The lead card does NOT render this — its narrative
       replaces it — but the /selected-work archive entry still does, so it
       stays. */
    description:
      'A chat platform where you consult a team of specialist agents, not a single chatbot. Led the UI/UX for the room and agent system in Figma and built the Vue 3 frontend.',
    // See the `blurb` note on the CoreProc entry above.
    blurb: 'Consult a team of specialist agents, not a chatbot. Design led, frontend built.',
    /* Describes the file that is actually in assets/images/work: the marketing
       landing page hero, not the product. ⚠️ Worth replacing the file with a
       shot of a real room — the agent rail plus a live "Consulting 2 agents"
       state — since that is what the case study below is about. Update this
       line with it. This is the only outstanding item on the lead study; the
       copy itself is final. */
    imageAlt:
      'VibeTeams landing page — “Make smarter decisions now” over a dark gradient, beside a demo video card.',
    tech: ['UI/UX', 'SaaS', 'Vue'],
    links: [{ label: '↗', href: 'https://vibeteams.ai/' }],

    /* ============================================================
       THE DEEP CASE STUDY
       ============================================================
       Only the lead project has this, and it is what makes the lead a case
       study rather than a longer story. sections/LongRead.vue sets it as the
       Long Read page: the beats as a two-column article, `meta` in a fact box
       beside it.

       Beat shapes, all optional past `label`:
         `kicker`  a clause after the label — "The key decision — make the
                   invisible work legible". Reads as part of the heading.
         `body`    prose.
         `items`   a bullet list instead of (or after) prose. Each item is
                   { lead, body }; `lead` is the decision, `body` the tradeoff.

       An empty `body` / `value` renders its `todo` in a visible draft treatment
       — dashed, dimmed, labelled TODO — so an unfinished section is impossible
       to miss rather than silently absent. Nothing here is invented; the copy
       below is Julia's own. */
    study: {
      // Rendered as the card's title + tagline, not as one long h3.
      tagline: 'a chat platform where you consult a team, not a chatbot',

      /* The credit line under the title. Segments rather than one string so the
         · separators are markup and the line can wrap between facts instead of
         mid-fact on a narrow screen.

         Deliberately the same four facts as `meta` below: it is the lead
         story's byline on the Case Studies page, where the fact box is not. */
      roleLine: ['Lead UI/UX + frontend', 'Figma → Vue 3', '~3 months', 'oct 2025 – jan 2026'],

      meta: [
        { label: 'Role', value: 'lead ui/ux + frontend' },
        { label: 'Stack', value: 'figma → vue 3' },
        { label: 'Timeframe', value: '~3 months' },
        { label: 'Year', value: 'oct 2025 – jan 2026' },
      ],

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
                'building a team could have been a setup form. I made it conversational — ' +
                'describe the team, DIVA returns a structured, editable 5-agent team. Lower ' +
                'barrier for non-technical users, at the cost of a slower path for power ' +
                'users. Right trade for the audience.',
            },
            {
              lead: 'One system, three scales',
              body:
                'the same room concept holds for a solo user, a family, and an enterprise ' +
                'sharing credits under one group plan — without bloating the interface.',
            },
          ],
        },
      ],
    },

    /* ============================================================
       `outcome` — ONE CONCRETE RESULT
       ============================================================
       The fifth beat, and the one every featured study carries. Rendered in
       sections/LongRead.vue as the boxed "The result" panel that closes the
       long read, and on the project's /selected-work entry. It is the only
       line in a study that is a claim rather than a description, which is why
       it gets its own box.

       An empty `body` renders the `todo` prompt as a visible draft, and the
       box withholds the accent until the result is real — so a placeholder can
       never read as a shipped number. Fill in `body`; do not invent a metric.
       A project with no result of its own to claim simply omits the key —
       CoreProc and Halden do, and so does most of the "More work" tier. The
       test is whether there is a result, not which tier the project is in:
       SynerPark sits below the cut and still carries one.

       This one is written, so it renders as a result rather than as a
       draft. */
    outcome: {
      body:
        'Shipped end to end in ~3 months and live in production at vibeteams.ai — ' +
        'DIVA-assisted team creation, real-time multi-agent chat with per-agent consulting ' +
        'states, and account management across personal, group, and enterprise plans. ' +
        'Led design and built the Vue 3 frontend.',
    },
  },
  {
    slug: 'eme',
    title: 'Eeny Meeny Eats',
    description:
      'Self-initiated food discovery app for “kahit saan” eaters — browse nearby restaurants and cafes, then let the randomizer pick. Fast food is left out on purpose; the neo-brutalist UI uses my own retro food illustrations.',
    // See the `blurb` note on the CoreProc entry above.
    blurb: 'Food discovery for “kahit saan” eaters — browse nearby, then let the randomizer pick.',
    imageAlt:
      'Eeny Meeny Eats homepage — “Kahit saan.” “Ikaw bahala.” in bold type on pink, ringed by retro food illustrations above a “Bahala na!” button.',
    tech: ['Web App', 'Self-initiated', 'Vue'],
    links: [{ label: '↗', href: 'https://emechos.netlify.app/' }],

    /* See the `role` note on the CoreProc entry above. Self-initiated like
       Halden, and credited the same way. No `outcome` for the same reason. */
    role: 'Personal project — design + build',
  },
  {
    /* First entry past the [3] cut, so this is the top of the "More work"
       tier — on the homepage it lives behind "Explore more", while
       /selected-work still renders it at the same weight as everything above.
       It kept its `outcome`: the tier is about homepage real estate, not about
       whether a project has a result worth stating. */
    slug: 'synerpark',
    title: 'SynerPark',
    description:
      'Smart parking payment platform. Designed the mobile-first UX down to a 3-step QR flow and built the Nuxt frontend, tuned for low-end Android devices.',
    // See the `blurb` note on the CoreProc entry above.
    blurb: 'Smart parking payments — a mobile-first UX down to a 3-step QR flow.',
    imageAlt: 'SynerPark mobile parking flow — the three-step QR payment screens.',
    tech: ['Landing Page', 'UX', 'Nuxt'],
    links: [{ label: '↗', href: 'https://synerpark.com/' }],

    // See the `role` note on the CoreProc entry above.
    role: 'Lead UI/UX + frontend',

    // See the `outcome` note on the VibeTeams entry above.
    outcome: {
      body:
        'Live in production — the payment flow I designed and built is deployed in ' +
        'real parking sites.',
    },
  },
  {
    // A Figma prototype rather than a site: `type: 'figma'` switches the archive
    // link to "Open the prototype". `embedSrc` is the embeddable prototype URL;
    // no page embeds it at the moment.
    type: 'figma',
    slug: 'clowder',
    title: 'Clowder',
    description: 'Mobile app — interactive prototype. Tap through the real flows.',
    imageAlt: 'Clowder mobile app screens — onboarding and main flow from the Figma prototype.',
    tech: ['Mobile', 'Figma'],
    embedSrc:
      'https://embed.figma.com/proto/c57h2VKgCZVVJzEPejFn1c/clowder?node-id=4-3138&embed-host=coreproc&scaling=scale-down&content-scaling=fixed&hide-ui=1',
    links: [
      {
        label: '↗',
        href: 'https://www.figma.com/proto/c57h2VKgCZVVJzEPejFn1c/clowder?node-id=4-3138',
      },
    ],
  },
  {
    slug: 'marlboro',
    title: 'Marlboro.ph — Sustainability Page',
    description:
      'Campaign page for Marlboro.ph pairing store-code entry with an environmental pledge. Designed mobile-first in Figma, with every module mapped across its states — the layout became the template for the brand’s 2027 promo pages.',
    imageAlt:
      'Three mobile screens from the Marlboro.ph sustainability page: pledge confirmation, impact stats, and store-code entry',
    /* `imageFocus`: overrides the thumbnail's default top-centre crop. The shot
       is three phones side by side rather than a full-page screenshot, so the
       crop is centred to keep the middle phone in frame. See ProjectThumb. */
    imageFocus: 'center',
    // See the `blurb` note on the CoreProc entry above. Featured on the
    // front page (data/edition.js), which is why this entry has one.
    blurb:
      'Campaign page, designed mobile-first in Figma. The layout became the template for the brand’s 2027 promo pages.',
    tech: ['Consumer', 'Rewards', 'Campaign', 'Figma'],
    links: [{ label: '↗', href: 'https://marlboro.ph/' }],
  },
  {
    slug: 'my-shopping-box',
    title: 'My Shopping Box',
    description:
      'E-commerce product showcase with an editorial layout and brand-forward identity. Blade templates, reusable product cards, and an image pipeline that keeps a growing SKU catalog fast.',
    imageAlt: 'My Shopping Box storefront — editorial product grid with brand-forward type.',
    tech: ['E-commerce', 'Blade'],
    links: [{ label: '↗', href: 'https://my-shoppingbox.com/ph' }],
  },
  {
    slug: 'prestige-paper-products',
    title: 'Prestige Paper Products',
    description:
      'Full frontend revamp of an outdated storefront into an editorial-style site for a paper goods brand, including a responsive product gallery and a reusable layout system.',
    imageAlt: 'Prestige Paper Products storefront after the revamp — responsive product gallery.',
    tech: ['Revamp', 'E-commerce', 'Vue'],
    links: [],
    /* `status`: the line a /selected-work card shows in place of
       "View project ↗" when there is nothing to link to. Same mono cue type
       as the link, but plain text: no arrow, no hover, not a target. Only
       read when `links` is empty, so it can stay on an entry that later gains
       a URL. Here the client contract ended and the live site is no longer
       public. */
  },
  {
    slug: 'adrians-portfolio',
    title: "Adrian's Portfolio",
    description:
      'A fully custom portfolio — no template — designed in Figma and shipped solo. TSX and Tailwind with scroll-based animation, deployed on Vercel.',
    imageAlt: "Adrian's portfolio homepage — custom scroll-based layout in TSX and Tailwind.",
    tech: ['Portfolio', 'TSX', 'Tailwind'],
    links: [{ label: '↗', href: 'https://lemonadezzz.vercel.app/' }],
  },
]

export default projects
