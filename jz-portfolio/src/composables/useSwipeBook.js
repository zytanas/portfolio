import { onBeforeUnmount, ref } from 'vue'

/**
 * The phone edition's book (round 5), behind components/paper/FlipBook.vue.
 *
 * Unlike useFlipBook, this one never handles the gesture. The book element is
 * a native horizontal scroller with mandatory scroll snapping (assets/paper.css,
 * html.is-swipe), every `.sheet` child is one snap point, and each sheet
 * scrolls vertically inside itself. The browser owns the swipe: sideways turns
 * the page, up and down reads it, and a flick can never skip a page
 * (scroll-snap-stop: always). Nothing here can leave the book half-turned,
 * because nothing here turns it; it only watches and, when asked, scrolls.
 *
 *   watching   an IntersectionObserver on the sheets (root: the book,
 *              threshold 0.6) names the current sheet as it settles in.
 *   asking     go(k) from the section bar, the dots or the keyboard. One
 *              page away it smooth-scrolls; further, the book fades out,
 *              jumps instantly and fades back, rather than sliding past
 *              every page in between.
 *   resizing   a rotation or a resize re-aligns the book on the current
 *              sheet, and the observer is ignored while that settles.
 *
 * Vertical position: a sheet keeps its own scrollTop while it is off screen,
 * so swiping back returns to where the reader was. Opening a sheet from the
 * navigation starts it at the top.
 *
 * Focus moves to the sheet's heading only for a turn the reader asked for
 * through the navigation or the keyboard, never for a swipe, so a screen
 * reader is not yanked away from what it was reading.
 *
 * @param {import('vue').Ref<HTMLElement|null>} bookRef the scroller
 * @param {object} options
 * @param {(index: number, info: {source: 'start'|'nav'|'swipe'}) => void} [options.onChange]
 * @param {() => boolean} [options.isLocked] keys are ignored while true
 */
export function useSwipeBook(bookRef, { onChange, isLocked } = {}) {
  const current = ref(0)

  const THRESHOLD = 0.6
  const FADE = 140
  const RESIZE_QUIET = 250

  /** @type {HTMLElement[]} */
  let sheets = []
  let io = null
  let ro = null
  let reduceMq = null
  let focusOn = -1
  let quietUntil = 0
  let fadeTimer = 0
  const cleanups = []

  const reduced = () => Boolean(reduceMq?.matches)
  const scrollerOf = (k) => sheets[k]?.querySelector('.scroll') || null

  function mark() {
    sheets.forEach((s, k) => s.classList.toggle('is-current', k === current.value))
  }

  function focusHeading(k = current.value) {
    const s = sheets[k]
    // A sheet that continues a page may have no heading; then the sheet
    // itself, which is named ("Recommendations, 3 of 3").
    const h = s?.querySelector('[data-page-heading]') || s?.querySelector('h1, h2, h3') || s
    if (!h) return
    if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1')
    h.focus({ preventScroll: true })
  }

  function setCurrent(k, source) {
    if (k === current.value) return
    current.value = k
    mark()
    onChange?.(k, { source })
    if (focusOn === k) {
      focusOn = -1
      focusHeading(k)
    }
  }

  /* Put sheet k under the reader with no visible motion. */
  function align(k) {
    const book = bookRef.value
    const s = sheets[k]
    if (!book || !s) return
    book.scrollTo({ left: s.offsetLeft, behavior: 'instant' })
  }

  function onIntersect(entries) {
    if (performance.now() < quietUntil) return
    for (const e of entries) {
      if (!e.isIntersecting || e.intersectionRatio < THRESHOLD) continue
      const k = sheets.indexOf(/** @type {HTMLElement} */ (e.target))
      if (k > -1) setCurrent(k, 'swipe')
    }
  }

  /**
   * Open sheet k from the navigation.
   * @param {number} k
   * @param {{ focus?: boolean }} [opts]
   */
  function go(k, { focus = true } = {}) {
    const book = bookRef.value
    const n = sheets.length
    if (!book || !n) return
    k = Math.max(0, Math.min(n - 1, k))
    const from = current.value
    const sc = scrollerOf(k)
    if (k === from) {
      // Already here: the bar's "open this page" means its top.
      if (sc) sc.scrollTo({ top: 0, behavior: reduced() ? 'instant' : 'smooth' })
      if (focus) focusHeading(k)
      return
    }
    if (sc) sc.scrollTop = 0
    focusOn = focus ? k : -1
    clearTimeout(fadeTimer)
    book.classList.remove('is-fading')

    if (Math.abs(k - from) > 1 && !reduced()) {
      // A long jump: fade, jump, fade back. Bounded by its own timer, and the
      // current sheet is set now, so nothing waits on an animation.
      book.classList.add('is-fading')
      setCurrent(k, 'nav')
      fadeTimer = window.setTimeout(() => {
        quietUntil = performance.now() + 60
        align(k)
        book.classList.remove('is-fading')
      }, FADE)
    } else if (Math.abs(k - from) > 1 || reduced()) {
      quietUntil = performance.now() + 60
      align(k)
      setCurrent(k, 'nav')
    } else {
      setCurrent(k, 'nav')
      book.scrollTo({ left: sheets[k].offsetLeft, behavior: 'smooth' })
    }
  }

  /* ←/→ on an external keyboard. Up/down, Page keys and Space are left to
     the browser, which scrolls the sheet holding focus. */
  function onKeydown(e) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || isLocked?.()) return
    const target = /** @type {Element} */ (e.target)
    if (
      target.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])')
    )
      return
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      go(current.value + (e.key === 'ArrowRight' ? 1 : -1))
    }
  }

  /* A rotation or resize changes every sheet's width; keep the reader on the
     sheet they were reading, and ignore the observer until it settles. */
  function onResize() {
    quietUntil = performance.now() + RESIZE_QUIET
    align(current.value)
  }

  /**
   * Wire the book up, once its sheets are in the DOM.
   * @param {number} startIndex sheet to open on, instantly
   */
  function start(startIndex = 0) {
    const book = bookRef.value
    if (!book) return
    stop()
    reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)')
    sheets = Array.from(book.children).filter((el) => el.classList.contains('sheet'))
    const k = Math.max(0, Math.min(sheets.length - 1, startIndex))
    current.value = k
    mark()
    quietUntil = performance.now() + RESIZE_QUIET
    align(k)
    onChange?.(k, { source: 'start' })

    io = new IntersectionObserver(onIntersect, { root: book, threshold: [THRESHOLD] })
    sheets.forEach((s) => io.observe(s))
    let first = true
    ro = new ResizeObserver(() => {
      if (first) return void (first = false)
      onResize()
    })
    ro.observe(book)

    window.addEventListener('keydown', onKeydown)
    cleanups.push(() => window.removeEventListener('keydown', onKeydown))
  }

  function stop() {
    cleanups.splice(0).forEach((fn) => fn())
    io?.disconnect()
    ro?.disconnect()
    io = ro = null
    clearTimeout(fadeTimer)
    bookRef.value?.classList.remove('is-fading')
  }

  /* Swipe mode off (the screen widened past the phone query): unwire and
     hand the sheets back. */
  function detach() {
    stop()
    sheets.forEach((s) => s.classList.remove('is-current'))
    sheets = []
  }

  onBeforeUnmount(stop)

  return { current, go, start, stop, detach, focusHeading }
}
