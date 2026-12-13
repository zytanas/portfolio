import { projects } from './projects'
import { skills } from './skills'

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

/* The What I Build disciplines in the order the page sets them: design,
   the system that joins them (the bridge, in the middle), build. */
const bridge = skills.find((s) => s.bridge)
const others = skills.filter((s) => !s.bridge)
export const DESK_ORDER = bridge ? [others[0], bridge, ...others.slice(1)].filter(Boolean) : skills

/* The pages, in order. `id` is the page's anchor — the old section anchors
   (#skills, #work, #experience, #stack, #recommendations, #contact) are kept
   as ids so links shared before the redesign still open the right page. The
   long read is addressed by the lead project's slug (#vibeteams).

   `label` is what the section bar prints: the paper's sections named in a
   frontend developer's words (round 3). The ids never change, so links
   shared before a rename still open the right page. The page number a
   page prints in its folio is its position here, counted from 1.

   @type {{ id: string, label: string }[]} */
export const HOME_PAGES = [
  { id: 'top', label: 'Front Page' },
  { id: 'skills', label: 'What I Build' },
  { id: 'work', label: 'Projects' },
  ...(lead?.study ? [{ id: lead.slug, label: 'Deep Dive' }] : []),
  { id: 'experience', label: 'Experience' },
  { id: 'stack', label: 'Stack' },
  { id: 'recommendations', label: 'Recommendations' },
  { id: 'contact', label: 'Open a Pull Request' },
]

export const pageById = (id) => HOME_PAGES.find((p) => p.id === id)

/* THE PHONE EDITION (round 5)
   On a phone each page is one full-screen sheet, turned by swiping up: the
   same eight pages as the desktop, in the same order, under the same ids. A
   long page scrolls within its sheet and the next one snaps in at its foot.
   (For a while the long pages were split across several sheets, thirteen in
   all; the ids of those extra sheets, such as #skills-systems or #work-2,
   still open their page: components/paper/FlipBook.vue → resolve.)

   `page` is the page a sheet belongs to (the section bar marks it), `part`
   and `parts` say which of its sheets this is: always one of one.

   @type {{ id: string, label: string, page: string, part: number, parts: number }[]} */
export const PHONE_SHEETS = HOME_PAGES.map((p) => ({
  id: p.id,
  label: p.label,
  page: p.id,
  part: 0,
  parts: 1,
}))

/* Projects by slug. A slug named anywhere in the data (featured list, proof
   notes, shipped mentions) that projects.js does not have fails the build
   instead of printing a dead link. */
export function projectBySlug(slug) {
  const p = projects.find((x) => x.slug === slug)
  if (!p) throw new Error(`No project with slug "${slug}" in projects.js`)
  return p
}

/* Where a mention of a project should take the reader: the Long Read for the
   lead, the Case Studies page for the rest of the homepage cut, and the
   project's own entry in the /selected-work supplement for everything else. */
export function storyLink(slug) {
  const p = projectBySlug(slug)
  if (lead?.study && p === lead) return { path: '/', hash: `#${p.slug}` }
  if (featured.includes(p)) return { path: '/', hash: '#work' }
  return { path: '/selected-work', hash: `#${p.slug}` }
}

/* "Featured this week" on the front page: three or four projects, in the
   order given, each printed with its `blurb` and a link from storyLink.
   The lead is one item among them, not the main story. */
export const FRONT_FEATURED = ['vibeteams', 'synerpark', 'marlboro', 'eme']

/* The line of a project's `description` that a story prints under its blurb.
   The blurb usually paraphrases the first sentence, so this is what comes
   after it; an entry can set `detail` to choose the line itself. */
export function detailLine(p) {
  if (p.detail) return p.detail
  const sentences = (p.description || '').match(/[^.!?]+[.!?]+(\s|$)/g) || []
  return sentences.length > 1 ? sentences.slice(1).join('').trim() : p.description || ''
}
