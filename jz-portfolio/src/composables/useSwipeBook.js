import { onBeforeUnmount, ref } from 'vue'

/**
 * The phone edition's book (round 5), behind components/paper/FlipBook.vue.
 *
 * Unlike useFlipBook, this one never handles the gesture. The book element is
 * a native vertical scroller with mandatory scroll snapping (assets/paper.css,
 * html.is-swipe), and every `.sheet` child is one snap point at its top, at
 * least a screen tall. The browser owns the swipe: up reads down the page and,
 * at its foot, brings the next one in; a flick can never skip a page
 * (scroll-snap-stop: always). Nothing here can leave the book half-turned,
 * because nothing here turns it; it only watches and, when asked, scrolls.
 *
 *   watching   an IntersectionObserver on the sheets (root: the book, shrunk
 *              to its middle line) names the sheet that line crosses. A
 *              ratio would not do: a sheet two screens tall never shows
 *              more than half of itself.
 *   asking     go(k) from the section bar, the dots or the keyboard. One
 *              page away it smooth-scrolls; further, the book fades out,
 *              jumps instantly and fades back, rather than sliding past
 *              every page in between.
 *   resizing   a rotation or a resize keeps the reader at the same point of
 *              the sheet they were on, and the observer is ignored while that
 *              settles.
 *
 * Opening a sheet from the navigation starts it at its top.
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
  let within = 0
  let scrollRaf = 0
  const cleanups = []

  const reduced = () => Boolean(reduceMq?.matches)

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

  /* Put sheet k under the reader with no visible motion, `at` of the way
     down it (0, its top). */
  function align(k, at = 0) {
    const book = bookRef.value
    const s = sheets[k]
    if (!book || !s) return
    book.scrollTo({ top: s.offsetTop + at * s.offsetHeight, behavior: 'instant' })
  }

  /* How far down the current sheet the reader is, for a rotation. */
  function track() {
    scrollRaf = 0
    const book = bookRef.value
    const s = sheets[current.value]
    if (!book || !s || performance.now() < quietUntil) return
    within = Math.max(0, (book.scrollTop - s.offsetTop) / (s.offsetHeight || 1))
  }
  const onScroll = () => (scrollRaf ||= requestAnimationFrame(track))

  function onIntersect(entries) {
    if (performance.now() < quietUntil) return
    for (const e of entries) {
      if (!e.isIntersecting) continue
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
    within = 0
    if (k === from) {
      // Already here: the bar's "open this page" means its top.
      book.scrollTo({ top: sheets[k].offsetTop, behavior: reduced() ? 'instant' : 'smooth' })
      if (focus) focusHeading(k)
      return
    }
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
      book.scrollTo({ top: sheets[k].offsetTop, behavior: 'smooth' })
    }
  }

  /* ←/→ on an external keyboard turn a whole page. Up/down, Page keys and
     Space are left to the browser, which scrolls the book. */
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

  /* A rotation or resize reflows every sheet, and a sheet above the reader
     can still grow or shrink after a jump (pictures and fonts arriving, a
     fold closing). Either way keep the reader at the same point of the sheet
     they were reading, and ignore the observer until it settles. Never while
     a finger is down or a fling is still coasting: that scroll is theirs. */
  let touching = false
  let lastTouch = 0
  const COAST = 700
  function onResize() {
    if (touching || performance.now() - lastTouch < COAST) return
    quietUntil = performance.now() + RESIZE_QUIET
    align(current.value, within)
  }
  const onTouchStart = () => (touching = true)
  const onTouchEnd = () => {
    touching = false
    lastTouch = performance.now()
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

    within = 0
    io = new IntersectionObserver(onIntersect, {
      root: book,
      rootMargin: '-50% 0px -50% 0px',
      threshold: [0],
    })
    sheets.forEach((s) => io.observe(s))
    let first = true
    ro = new ResizeObserver(() => {
      if (first) return void (first = false)
      onResize()
    })
    ro.observe(book)
    sheets.forEach((s) => ro.observe(s))
    book.addEventListener('touchstart', onTouchStart, { passive: true })
    book.addEventListener('touchend', onTouchEnd, { passive: true })
    book.addEventListener('touchcancel', onTouchEnd, { passive: true })
    cleanups.push(() => {
      book.removeEventListener('touchstart', onTouchStart)
      book.removeEventListener('touchend', onTouchEnd)
      book.removeEventListener('touchcancel', onTouchEnd)
    })

    window.addEventListener('keydown', onKeydown)
    book.addEventListener('scroll', onScroll, { passive: true })
    cleanups.push(() => {
      window.removeEventListener('keydown', onKeydown)
      book.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(scrollRaf)
      scrollRaf = 0
    })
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
