// Grouped chip rows. Counts are derived from `items.length` wherever they are
// shown, so adding a tool here can never leave a stale number on the page.
export const stack = [
  {
    label: 'Design',
    // `cat` is the short tag the flat grid prints next to each tool. The full
    // `label` is too long to sit in a 150px cell beside the name.
    cat: 'design',
    // `use`: one line on what the group is for, printed on the Toolbox page.
    use: 'Wireframes, prototypes and tokens in Figma, plus branding and landing pages.',
    items: ['Figma', 'Elementor', 'Webflow', 'Photoshop', 'Canva'],
  },
  {
    // HTML, CSS and JavaScript are one entry, not three. Counted separately
    // they pad the total with things every frontend role assumes you have, and
    // list a language next to the frameworks written in it as if they were
    // peers.
    label: 'Development',
    cat: 'dev',
    use: 'Components and production frontends in Vue, React and Nuxt, styled with Tailwind.',
    items: ['Vue', 'React', 'Nuxt', 'Reka UI', 'Tailwind', 'HTML/CSS/JS'],
  },
  {
    label: 'AI Tools',
    cat: 'ai',
    use: 'The assistants I keep open while I design and build.',
    items: ['Claude Code', 'ChatGPT', 'Microsoft Copilot', 'Gemini', 'GitHub Copilot'],
  },
]

export const stackTotal = stack.reduce((sum, group) => sum + group.items.length, 0)

export default stack
