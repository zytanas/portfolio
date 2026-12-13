import { onBeforeUnmount, ref } from 'vue'

/**
 * The page-turn engine behind components/paper/FlipBook.vue.
 *
 * Works on the DOM the book has already rendered: every direct `.sheet` child
 * of the book element is one page. The state of a sheet is carried by classes
 * the stylesheet (assets/paper.css) turns into 3D:
 *
 *   .flipped   rotated -180deg around its left edge — already read
 *   .turning   mid-turn, wears the shade gradient
 *   .gone      flipped and landed, taken out of rendering (visibility)
 *   .landed    the current sheet once its turn has finished; the page's
 *              arrival motion (rules drawing, heads setting) hangs on it
 *
 * Sheets are stacked with z-index n - k, so the first unflipped sheet is the
 * one on top. Turning forward flips the current sheet; turning back unflips
 * the one before it. A jump of several pages flips each sheet in between,
 * staggered, so the reader sees the paper go by.
 *
 * Classes and attributes are set on the elements directly rather than through
 * Vue bindings: the sheets are rendered by PaperPage with a static class, so
 * the renderer never patches them and nothing here is overwritten.
 *
 * Inputs: wheel and trackpad, keyboard, touch. Tall pages scroll internally
 * first and only turn at their scroll edge. Everything is wired in start()
 * — called from onMounted — so none of it runs during the static build.
 *
 * @param {import('vue').Ref<HTMLElement|null>} bookRef the element whose
 *   `.sheet` children are the pages
 * @param {object} options
 * @param {(index: number, info: {instant: boolean}) => void} [options.onTurn]
 *   called whenever the current page changes
 * @param {() => boolean} [options.isLocked] input is ignored while true (e.g.
 *   while the section index sheet is open)
 */
export function useFlipBook(bookRef, { onTurn, isLocked } = {}) {
  const current = ref(0)

  const STAGGER = 140
  const COOLDOWN = 350
  const WHEEL_THRESHOLD = 70
  const WHEEL_IDLE = 220
  const SWIPE_X = 60
  const SWIPE_Y = 70
  const REDUCED_DUR = 200

  /** @type {HTMLElement[]} */
  let sheets = []
  let busy = false
  let cooldownUntil = 0
  let pending = null
  let flipDur = 900
  let reduceMq = null
  const timers = new Set()
  const cleanups = []

  const later = (fn, ms) => {
    const t = setTimeout(() => {
      timers.delete(t)
      fn()
    }, ms)
    timers.add(t)
  }

  const reduced = () => Boolean(reduceMq?.matches)
  const scroller = (k = current.value) => sheets[k]?.querySelector('.scroll') || null
  const locked = () => Boolean(isLocked?.())

  const atEnd = (sc) => !sc || sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2
  const atStart = (sc) => !sc || sc.scrollTop <= 2

  /* Only the current sheet is reachable: the rest are inert (no focus, no
     clicks, no find-in-page) and hidden from assistive tech. */
  function setAccess() {
    sheets.forEach((s, k) => {
      const on = k === current.value
      s.inert = !on
      s.setAttribute('aria-hidden', String(!on))
      s.classList.toggle('is-current', on)
    })
  }

  /* Only the sheet that has finished arriving carries .landed. Set after the
     turn ends rather than when it starts, so the page underneath a turning
     sheet sets its type as it comes into view, not before. */
  function land() {
    sheets.forEach((s, k) => s.classList.toggle('landed', k === current.value))
  }

  function settle() {
    const book = bookRef.value
    book.classList.add('instant')
    sheets.forEach((s, k) => {
      const read = k < current.value
      s.classList.toggle('flipped', read)
      s.classList.toggle('gone', read)
      s.classList.remove('turning')
    })
    void book.offsetWidth // commit the jump before transitions come back on
    book.classList.remove('instant')
    land()
  }

  function focusHeading() {
    const s = sheets[current.value]
    const h = s?.querySelector('[data-page-heading]') || s?.querySelector('h1, h2')
    if (!h) return
    if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1')
    h.focus({ preventScroll: true })
  }

  /**
   * Turn to a page.
   * @param {number} target page index
   * @param {object} [opts]
   * @param {boolean} [opts.instant] jump without animating (initial load)
   * @param {'top'|'bottom'} [opts.edge] where to land on the new page; a turn
   *   *back* driven by scrolling up lands at the bottom, like turning back to
   *   the end of the previous page
   * @param {boolean} [opts.focus] move focus to the new page's heading
   */
  function go(target, { instant = false, edge = 'top', focus = true } = {}) {
    const n = sheets.length
    if (!n) return
    target = Math.max(0, Math.min(n - 1, target))
    if (busy) {
      // Remember the latest request and honour it when this turn lands, so a
      // click during a turn is not silently dropped.
      pending = target
      return
    }
    if (target === current.value) return

    const from = current.value
    const dir = target > from ? 1 : -1
    current.value = target

    const landing = scroller(target)
    if (landing) landing.scrollTop = edge === 'bottom' ? landing.scrollHeight : 0

    setAccess()
    onTurn?.(target, { instant })

    if (instant) {
      settle()
      return
    }

    const dur = reduced() ? REDUCED_DUR : flipDur
    const stagger = reduced() ? 0 : STAGGER
    const steps = []
    if (dir > 0) for (let k = from; k < target; k++) steps.push(k)
    else for (let k = from - 1; k >= target; k--) steps.push(k)

    busy = true
    steps.forEach((k, i) => {
      const s = sheets[k]
      if (dir < 0) s.classList.remove('gone')
      later(() => {
        requestAnimationFrame(() => {
          s.classList.add('turning')
          s.classList.toggle('flipped', dir > 0)
        })
        later(() => {
          s.classList.remove('turning')
          if (dir > 0) s.classList.add('gone')
        }, dur)
      }, i * stagger)
    })

    later(
      () => {
        busy = false
        cooldownUntil = performance.now() + COOLDOWN
        land()
        if (focus) focusHeading()
        if (pending !== null) {
          const next = pending
          pending = null
          go(next)
        }
      },
      dur + (steps.length - 1) * stagger + 20,
    )
  }

  const next = (opts) => go(current.value + 1, opts)
  const prev = (opts) => go(current.value - 1, opts)

  /* ---------- wheel / trackpad ---------- */
  let acc = 0
  let lastWheel = 0
  function onWheel(e) {
    if (e.ctrlKey || locked()) return // ctrl+wheel is pinch-zoom
    const sc = scroller()
    if (!sc) return
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? sc.clientHeight : 1
    const dx = e.deltaX * unit
    const dy = e.deltaY * unit
    const horizontal = Math.abs(dx) > Math.abs(dy)
    const d = horizontal ? dx : dy

    if (!horizontal) {
      // Let the page scroll internally until it reaches an edge.
      const canScroll = (d > 0 && !atEnd(sc)) || (d < 0 && !atStart(sc))
      if (canScroll) {
        // Over the section bar the wheel has nothing to scroll natively, so
        // it scrolls the page on the reader's behalf.
        if (!sc.contains(/** @type {Node} */ (e.target))) {
          e.preventDefault()
          sc.scrollTop += d
        }
        return
      }
    }

    e.preventDefault()
    const now = performance.now()
    // Trackpad inertia keeps firing after a turn; the cooldown eats it so one
    // gesture is one page.
    if (busy || now < cooldownUntil) {
      acc = 0
      return
    }
    if (now - lastWheel > WHEEL_IDLE) acc = 0
    lastWheel = now
    acc += d
    if (Math.abs(acc) > WHEEL_THRESHOLD) {
      const dir = Math.sign(acc)
      acc = 0
      go(current.value + dir, { edge: dir < 0 && !horizontal ? 'bottom' : 'top' })
    }
  }

  /* ---------- touch ---------- */
  let tx = 0
  let ty = 0
  let tracking = false
  let touchTop = true
  let touchBottom = true
  function onTouchStart(e) {
    if (e.touches.length !== 1 || locked()) {
      tracking = false
      return
    }
    const target = /** @type {Element} */ (e.target)
    if (target.closest?.('input, textarea, select, [data-no-swipe]')) {
      tracking = false
      return
    }
    tracking = true
    const t = e.touches[0]
    tx = t.clientX
    ty = t.clientY
    const sc = scroller()
    touchTop = atStart(sc)
    touchBottom = atEnd(sc)
  }
  function onTouchEnd(e) {
    if (!tracking) return
    tracking = false
    const t = e.changedTouches[0]
    const dx = tx - t.clientX
    const dy = ty - t.clientY
    if (Math.abs(dx) > SWIPE_X && Math.abs(dx) > Math.abs(dy) * 1.3) {
      go(current.value + Math.sign(dx))
      return
    }
    // A vertical swipe past the page edge turns it, like the wheel does.
    // (Phones never get here: below 768px the book is off.)
    if (Math.abs(dy) > SWIPE_Y && Math.abs(dy) > Math.abs(dx)) {
      if (dy > 0 && touchBottom) next()
      else if (dy < 0 && touchTop) prev({ edge: 'bottom' })
    }
  }

  /* ---------- keyboard ---------- */
  function onKeydown(e) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || locked()) return
    const target = /** @type {Element} */ (e.target)
    if (
      target.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])')
    )
      return
    const sc = scroller()
    const focusInside = sc?.contains(document.activeElement)
    const n = sheets.length

    /* Scroll the page ourselves when focus is not inside it (e.g. right after
       load, when focus sits on <main>) — the browser only scrolls a scroll
       container for arrow keys when it holds focus. */
    const nudge = (amount) => {
      if (focusInside || !sc) return false
      e.preventDefault()
      sc.scrollBy({ top: amount, behavior: reduced() ? 'auto' : 'smooth' })
      return true
    }
    const page = sc ? sc.clientHeight * 0.9 : 0

    switch (e.key) {
      case 'ArrowRight':
        e.preventDefault()
        next()
        break
      case 'ArrowLeft':
        e.preventDefault()
        prev()
        break
      case ' ':
        // Space on a button or link activates it; leave that alone.
        if (target.closest?.('button, a, summary, [role="button"]')) return
      // falls through
      case 'PageDown':
      case 'ArrowDown':
        if (atEnd(sc)) {
          e.preventDefault()
          next()
        } else nudge(e.key === 'ArrowDown' ? 60 : page)
        break
      case 'PageUp':
      case 'ArrowUp':
        if (atStart(sc)) {
          e.preventDefault()
          prev({ edge: 'bottom' })
        } else nudge(e.key === 'ArrowUp' ? -60 : -page)
        break
      case 'Home':
        e.preventDefault()
        go(0)
        break
      case 'End':
        e.preventDefault()
        go(n - 1)
        break
    }
  }

  /**
   * Wire the book up. Call from onMounted, once the sheets are in the DOM and
   * book mode is on.
   * @param {number} startIndex page to open on, instantly
   */
  function start(startIndex = 0) {
    const book = bookRef.value
    if (!book) return
    stop()
    busy = false
    pending = null
    current.value = 0
    sheets = Array.from(book.children).filter((el) => el.classList.contains('sheet'))
    sheets.forEach((s, k) => {
      s.style.zIndex = String(sheets.length - k)
    })

    const css = getComputedStyle(document.documentElement).getPropertyValue('--flip')
    flipDur = (parseFloat(css) || 0.9) * (css.trim().endsWith('ms') ? 1 : 1000)

    reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)')

    setAccess()
    if (startIndex > 0) go(startIndex, { instant: true })
    else settle()

    const add = (target, type, fn, opts) => {
      target.addEventListener(type, fn, opts)
      cleanups.push(() => target.removeEventListener(type, fn, opts))
    }
    add(window, 'wheel', onWheel, { passive: false })
    add(window, 'keydown', onKeydown)
    add(book, 'touchstart', onTouchStart, { passive: true })
    add(book, 'touchend', onTouchEnd, { passive: true })
  }

  function stop() {
    cleanups.splice(0).forEach((fn) => fn())
    timers.forEach(clearTimeout)
    timers.clear()
  }

  /* Book mode off (the screen narrowed past the breakpoint): unwire the
     inputs and hand every sheet back to the document as a plain page. The
     current index is kept, so the stacked paper can scroll to it. */
  function detach() {
    stop()
    busy = false
    pending = null
    sheets.forEach((s) => {
      s.classList.remove('flipped', 'gone', 'turning', 'landed', 'is-current')
      s.inert = false
      s.removeAttribute('aria-hidden')
      s.style.zIndex = ''
    })
    sheets = []
  }

  onBeforeUnmount(stop)

  return { current, go, next, prev, start, stop, detach, focusHeading }
}
