import { ref, watch } from 'vue'

const KEY = 'julia.theme.v2'

/* Paper colour per mode — mirrors --bg in main.css and feeds
   <meta name="theme-color">, so the browser chrome matches the page. */
const PAPER = { dark: '#282521', light: '#efe7d6' }

/* This module runs during the static build as well as in the browser, and
   there is no document there. Everything below degrades to the default that
   index.html already hardcodes on <html> (light), which is exactly what the
   prerendered HTML should contain — the blocking script in index.html then
   corrects it from localStorage before first paint, as it always did. */
const root = typeof document === 'undefined' ? null : document.documentElement

/* Module-scoped, deliberately: every component that calls useTheme() shares
   this one instance instead of getting its own disconnected refs. */
const mode = ref(root?.dataset.mode === 'dark' ? 'dark' : 'light')

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ mode: mode.value }))
  } catch (e) {
    /* private mode — the theme still works, it just will not stick */
  }
}

function apply(persist) {
  if (!root) return
  root.dataset.mode = mode.value
  const meta = document.querySelector('meta[name=theme-color]')
  if (meta) meta.setAttribute('content', PAPER[mode.value])
  if (persist) save()
}

/* Saves from before the site had one palette also carry an `ink`. The
   blocking script has already ignored it and painted the saved mode; this
   rewrites the save as the mode alone. A visitor with no save keeps none,
   so the system preference goes on deciding for them. */
function migrate() {
  if (!root) return
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (saved && 'ink' in saved && PAPER[saved.mode]) save()
  } catch (e) {
    /* unreadable or blocked storage — nothing to migrate */
  }
}

// The blocking script in index.html already put the right value on <html>,
// so the first pass only reconciles; nothing is written back on load except
// the one-off migration above.
apply(false)
migrate()
watch(mode, () => apply(true))

export function useTheme() {
  const toggleMode = () => {
    mode.value = mode.value === 'dark' ? 'light' : 'dark'
  }
  return { mode, toggleMode }
}
