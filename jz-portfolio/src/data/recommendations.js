/* Recommendations, verbatim from LinkedIn. Order is the order the cards stack.

   `title` and `company` are the two halves of the old `role` string
   ("wordpress developer · coreproc"), unchanged. The card sets them in
   uppercase mono, so they are stored exactly as they were written.

   `excerpt` (optional) is what a long card shows before "Read full
   recommendation". It must be the opening of `quote`, character for
   character, which is checked below, so a card can never misquote. */
export const recommendations = [
  {
    quote:
      "I had the chance to work with Julia, and she is a very good developer and a hardworking team member. She also has a strong eye for design, which adds great value to her work. She is easy to work with, listens well, and communicates effectively with the team. Julia is also a fast learner. One thing I appreciate about her is that she doesn't settle for less and always aims to deliver quality work.",
    excerpt:
      'I had the chance to work with Julia, and she is a very good developer and a hardworking team member. She also has a strong eye for design, which adds great value to her work.',
    name: 'Celine Terrado',
    title: 'wordpress developer',
    company: 'coreproc',
  },
  {
    quote:
      "Her ability to code what she designs is incredibly rare. We didn't need to relay specs to a developer — she handled the entire design-to-code pipeline herself. Saved us weeks.",
    name: 'Justin Barnes',
    title: 'software engineer',
    company: 'live stream effort',
  },
  {
    quote:
      'Julia is a pleasure to work with. She’s friendly, easy to collaborate with, and communicates clearly, which makes teamwork smooth and efficient. Her positive attitude really helps create a great working environment.',
    name: 'Keith Mercado',
    title: 'ui/ux engineer',
    company: 'coreproc',
  },
  {
    quote:
      "Working with Julia was a great experience. Her designs are clean, modern, and well thought-out, and her frontend skills back them up perfectly. She's eager to learn and quick to adapt — exactly the kind of developer you want on a project. Highly recommend!",
    excerpt:
      'Working with Julia was a great experience. Her designs are clean, modern, and well thought-out, and her frontend skills back them up perfectly.',
    name: 'Adrian Ramirez',
    title: 'web developer',
    company: 'new media services',
  },
  {
    quote:
      'We had the opportunity to have Julia as an intern, and I must say, her performance during the time she spent with us was exceptional. She is incredibly dedicated and consistently delivered great results. Beyond her work, Julia was a joy to have on the team. Her cheerful, easygoing nature and open-minded approach made her a perfect fit.',
    excerpt:
      'We had the opportunity to have Julia as an intern, and I must say, her performance during the time she spent with us was exceptional.',
    name: 'Chambelynne Malubay',
    title: 'it project manager',
    company: 'new media services',
  },
  {
    quote:
      "As the backend developer on the project, I appreciated Julia's clear communication and attention to technical details. She asked thoughtful questions, and her frontend work integrated seamlessly with our backend.",
    name: 'Quan Doan',
    title: 'backend developer',
    company: 'live stream effort',
  },
]

for (const r of recommendations) {
  if (r.excerpt && !r.quote.startsWith(r.excerpt))
    throw new Error(`recommendations.js: the excerpt for ${r.name} is not the start of the quote`)
}

/* The section's one line under the heading. */
export const RECS_DEK =
  'What leaders, teammates, and mentors say about working with me — straight from LinkedIn.'

export const initials = (name) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

export default recommendations
