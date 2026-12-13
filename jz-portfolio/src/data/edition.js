import { projects } from './projects'
import { skills } from './skills'
import { recommendations } from './recommendations'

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
   On a phone each page is one or more full-screen sheets, turned by swiping
   sideways. A page that would run long is split into several sheets; the
   first keeps the page's id, so every old link still opens it, and the rest
   get their own (#skills-systems). Desktop and tablet read HOME_PAGES and
   never see these.

   `page` is the page a sheet belongs to (the section bar marks it), `part`
   and `parts` say which of its sheets this is.

   @type {{ id: string, label: string, page: string, part: number, parts: number }[]} */
const pairs = (list) =>
  list.reduce((out, x, i) => (i % 2 ? out[out.length - 1].push(x) : out.push([x]), out), [])

/* Projects, two stories a sheet: the lead and the first side story, then
   the rest. Letters, two a sheet, each printed in full. */
export const WORK_PARTS = pairs([lead, ...sideStories].filter(Boolean))
export const LETTER_PARTS = pairs(recommendations)

/* A page's sheets, by id. What I Build is a sheet per discipline, named by
   its `key` in skills.js (#skills, #skills-systems, #skills-frontend). */
const ids = (pageId, n, name = (i) => `${pageId}-${i + 1}`) =>
  Array.from({ length: n }, (_, i) => (i ? name(i) : pageId))
const SPLITS = {
  skills: ids('skills', DESK_ORDER.length, (i) => `skills-${DESK_ORDER[i].key}`),
  work: ids('work', WORK_PARTS.length),
  recommendations: ids('recommendations', LETTER_PARTS.length),
}

export const PHONE_SHEETS = HOME_PAGES.flatMap((p) => {
  const ids = SPLITS[p.id] || [p.id]
  return ids.map((id, part) => ({ id, label: p.label, page: p.id, part, parts: ids.length }))
})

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
