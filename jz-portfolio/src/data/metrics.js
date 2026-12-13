import { stackTotal } from './stack'

// Only the entries with a `href` render as links, and only those get the arrow.
// `key` is how the front page finds an entry for its ears (`since`, `remote`)
// without matching on the label text.
export const metrics = [
  { key: 'since', value: '2023', label: 'shipping since', href: '#experience' },
  { key: 'tools', value: String(stackTotal), label: 'tools in stack', href: '#stack' },
  { key: 'disciplines', value: '2', label: 'disciplines, 1 person' },
  { key: 'remote', value: 'PH', label: 'remote · gmt+8' },
]

export default metrics
