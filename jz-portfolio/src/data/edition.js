import { projects } from './projects'

/* How the homepage is set as a newspaper: which projects make the front
   section, and the order of the pages.

   THE CUT
   The homepage carries the first four projects; everything after is in the
   /selected-work archive. Of those four, the one with a `study` leads the
   Case Studies page and gets the Long Read page to itself; the other three
   are side stories. Reordering projects.js reweights the homepage — nothing
   here needs to change. */
export const HOMEPAGE_CUT = 4
export const featured = projects.slice(0, HOMEPAGE_CUT)
export const lead = featured.find((p) => p.study) ?? featured[0]
export const sideStories = featured.filter((p) => p !== lead)

/* The pages, in order. `id` is the page's anchor — the old section anchors
   (#skills, #work, #experience, #stack, #recommendations, #contact) are kept
   as ids so links shared before the redesign still open the right page. The
   long read is addressed by the lead project's slug (#vibeteams).

   `label` is what the section bar prints, in plain words: nobody should have
   to decode a folio to find their way round the paper. The page number a
   page prints in its folio is its position here, counted from 1.

   @type {{ id: string, label: string }[]} */
export const HOME_PAGES = [
  { id: 'top', label: 'Front Page' },
  { id: 'skills', label: 'What I Do' },
  { id: 'work', label: 'Case Studies' },
  ...(lead?.study ? [{ id: lead.slug, label: 'The Long Read' }] : []),
  { id: 'experience', label: 'Experience' },
  { id: 'stack', label: 'Toolbox' },
  { id: 'recommendations', label: 'Letters' },
  { id: 'contact', label: 'Contact' },
]

export const pageById = (id) => HOME_PAGES.find((p) => p.id === id)

/* Cuts prose to a word boundary for a teaser, taking trailing punctuation
   with it so it never reads "work,…". Same rule as `teaser` in
   recommendations.js, with the length as a parameter. */
export function excerpt(text, max) {
  if (!text || text.length <= max) return text || ''
  const cut = text.slice(0, max)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.—–-]+$/, '')}…`
}
