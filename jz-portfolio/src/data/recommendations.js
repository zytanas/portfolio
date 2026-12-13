// Real recommendations, carried over from the previous ClientStory section.
//
// `quote` is the complete text as written. Both the homepage Letters page and
// /recommendation print every recommendation in full — nothing is cut to a
// teaser, so a reader never sees an edited sentence. Add a recommendation by
// adding its quote.
//
// Order matters: it is the order the letters are set in.

export const recommendations = [
  {
    quote:
      "I had the chance to work with Julia, and she is a very good developer and a hardworking team member. She also has a strong eye for design, which adds great value to her work. She is easy to work with, listens well, and communicates effectively with the team. Julia is also a fast learner. One thing I appreciate about her is that she doesn't settle for less and always aims to deliver quality work.",
    name: 'Celine Terrado',
    role: 'wordpress developer · coreproc',
  },
  {
    quote:
      "Her ability to code what she designs is incredibly rare. We didn't need to relay specs to a developer — she handled the entire design-to-code pipeline herself. Saved us weeks.",
    /* `pull` (optional): a sentence lifted verbatim from the quote, set as
       a pull quote on the Experience page. Must be an exact substring —
       checked below — so it can never misquote. */
    pull: 'Her ability to code what she designs is incredibly rare.',
    name: 'Justin Barnes',
    role: 'software engineer · live stream effort',
  },
  {
    quote:
      'Julia is a pleasure to work with. She’s friendly, easy to collaborate with, and communicates clearly, which makes teamwork smooth and efficient. Her positive attitude really helps create a great working environment.',
    name: 'Keith Mercado',
    role: 'ui/ux engineer · coreproc',
  },
  {
    quote:
      "Working with Julia was a great experience. Her designs are clean, modern, and well thought-out, and her frontend skills back them up perfectly. She's eager to learn and quick to adapt — exactly the kind of developer you want on a project. Highly recommend!",
    name: 'Adrian Ramirez',
    role: 'web developer · new media services',
  },
  {
    quote:
      'We had the opportunity to have Julia as an intern, and I must say, her performance during the time she spent with us was exceptional. She is incredibly dedicated and consistently delivered great results. Beyond her work, Julia was a joy to have on the team. Her cheerful, easygoing nature and open-minded approach made her a perfect fit.',
    name: 'Chambelynne Malubay',
    role: 'it project manager · new media services',
  },
  {
    quote:
      "As the backend developer on the project, I appreciated Julia's clear communication and attention to technical details. She asked thoughtful questions, and her frontend work integrated seamlessly with our backend.",
    name: 'Quan Doan',
    role: 'backend developer · live stream effort',
  },
]

for (const r of recommendations) {
  if (r.pull && !r.quote.includes(r.pull))
    throw new Error(`recommendations.js: the pull quote for ${r.name} is not in the quote`)
}

/* The Letters dek, shared by the homepage page and /recommendation. */
export const LETTERS_DEK =
  'What leaders, teammates, and mentors say about working with me — straight from LinkedIn.'

export default recommendations
