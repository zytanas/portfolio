import { onBeforeUnmount, ref } from 'vue'

/**
 * The page-turn engine behind components/paper/FlipBook.vue.
 *
 * Works on the DOM the book has already rendered: every direct `.sheet` child
 * of the book element is one page. The state of a sheet is carried by classes
 * the stylesheet (assets/paper.css) turns into 3D:
 *
 *   .flipped   rotated -180deg around its left edge — already read
 *   .turning   mid-turn: both faces drawn, the shade and shadow on
 *   .gone      out of rendering (visibility): a read sheet, or a sheet
 *              waiting out of sight while another turns over it
 *   .snap      transitions off for one state change, so a sheet can be
 *              moved out of sight without animating
 *   .landed    the current sheet once its turn has finished; the page's
 *              arrival motion (rules drawing, heads setting) hangs on it
 *
 * Sheets are stacked with z-index n - k, so the first unflipped sheet is the
 * one on top.
 *
 * ONE TURN PER JUMP. However far the jump, exactly one sheet animates:
 * forward, the page being left turns over and the target is already waiting
 * underneath it (every sheet in between was put away instantly); back, the
 * target turns back on top of the page being left (the sheets in between
 * stay hidden until it lands).
 *
 * EVERY LOCK IS TIME-BOUNDED. A turn ends on the turning sheet's
 * transitionend or after its duration + 100ms, whichever comes first; when it
 * ends, every sheet is snapped to the state the current page implies, so a
 * missed or interrupted transition can never leave the book half-turned.
 *
 * A REQUEST DURING A TURN RETARGETS IT. Going further forward while a sheet
 * is turning forward only changes what is waiting underneath; anything else
 * finishes the turn instantly and starts the new one.
 *
 * Classes and attributes are set on the elements directly rather than through
 * Vue bindings: the sheets are rendered by PaperPage with a static class, so
 * the renderer never patches them and nothing here is overwritten.
 *
 * Inputs: wheel and trackpad, keyboard, touch. In the book every wheel event
 * is handled here: the page scrolls by script (a short glide for mouse-wheel
 * steps), so turning never depends on the browser agreeing to scroll a
 * container inside a 3D scene. A page turns at its scroll edge only once the
 * scroll has rested there for EDGE_REST and a fresh gesture starts, so the
 * tail of a scroll never turns the page. Everything is wired in start(),
 * called from onMounted, so none of it runs during the static build.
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

  const COOLDOWN = 350
  const WHEEL_THRESHOLD = 70
  const WHEEL_IDLE = 180
  const EDGE_REST = 150
  const SWIPE_X = 60
  const SWIPE_Y = 70
  const REDUCED_DUR = 200
  const GRACE = 100

  /** @type {HTMLElement[]} */
  let sheets = []
  let flipDur = 700
  let reduceMq = null
  let cooldownUntil = 0
  let lastScrollAt = 0
  const cleanups = []

  /**
   * The turn in flight, if any.
   * @type {null | { sheet: HTMLElement, dir: 1|-1, from: number, timer: number,
   *   onEnd: (e: TransitionEvent) => void, focus: boolean }}
   */
  let turn = null

  const reduced = () => Boolean(reduceMq?.matches)
  const scroller = (k = current.value) => sheets[k]?.querySelector('.scroll') || null
  const locked = () => Boolean(isLocked?.())
  const busy = () => turn !== null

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

  /* Change a sheet's state without animating it. */
  function snap(s, fn) {
    s.classList.add('snap')
    fn(s)
    void s.offsetWidth // commit before transitions come back on
    s.classList.remove('snap')
  }

  /* Put a sheet in a resting state — read (flipped, out of sight) or unread —
     without animating, and only if it is not there already. */
  function place(s, read) {
    const ok =
      s.classList.contains('flipped') === read &&
      s.classList.contains('gone') === read &&
      !s.classList.contains('turning')
    if (ok) return
    snap(s, () => {
      s.classList.toggle('flipped', read)
      s.classList.toggle('gone', read)
      s.classList.remove('turning')
    })
  }

  /* Every sheet in the state the current page implies. */
  function settle() {
    sheets.forEach((s, k) => place(s, k < current.value))
    land()
  }

  function focusHeading() {
    const s = sheets[current.value]
    const h = s?.querySelector('[data-page-heading]') || s?.querySelector('h1, h2')
    if (!h) return
    if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1')
    h.focus({ preventScroll: true })
  }

  /* End the turn in flight: on its transitionend, its timeout, or because a
     new request interrupts it (then the next turn owns focus and cooldown).
     Idempotent. */
  function endTurn(interrupted = false) {
    const t = turn
    if (!t) return
    turn = null
    clearTimeout(t.timer)
    t.sheet.removeEventListener('transitionend', t.onEnd)
    settle()
    if (interrupted) return
    cooldownUntil = performance.now() + COOLDOWN
    if (t.focus) focusHeading()
  }

  /**
   * Animate one sheet: `sheet` ends flipped (dir 1) or unflipped (dir -1).
   * The lock it takes is released by transitionend or by a timeout.
   */
  function animate(sheet, dir, from, focus) {
    const dur = reduced() ? REDUCED_DUR : flipDur
    const onEnd = (e) => {
      if (e.target !== sheet) return
      if (e.propertyName !== 'transform' && e.propertyName !== 'opacity') return
      endTurn()
    }
    turn = { sheet, dir, from, focus, onEnd, timer: 0 }
    turn.timer = setTimeout(endTurn, dur + GRACE)
    sheet.addEventListener('transitionend', onEnd)
    sheet.classList.remove('gone')
    void sheet.offsetWidth // the start state is committed before the change
    sheet.classList.add('turning')
    sheet.classList.toggle('flipped', dir > 0)
  }

  /* Arrange everything except the turning sheet for a forward turn from
     `from` that reveals `target`: the sheets in between are put away, the
     target and everything after it wait unflipped underneath. */
  function arrangeUnder(from, target) {
    sheets.forEach((s, k) => {
      if (k === from) return
      place(s, k < target)
    })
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
    if (target === current.value) return

    // A forward turn in flight going further forward is retargeted: the same
    // sheet keeps turning, only the page waiting underneath it changes.
    // Anything else finishes the turn in flight first, instantly.
    const retarget = Boolean(turn && !instant && turn.dir > 0 && target > turn.from)
    if (!retarget) endTurn(true)

    const from = current.value
    current.value = target
    lastScrollAt = performance.now() // a turn counts as movement for the wheel

    const landing = scroller(target)
    if (landing) landing.scrollTop = edge === 'bottom' ? landing.scrollHeight : 0

    setAccess()
    onTurn?.(target, { instant })

    if (retarget) {
      arrangeUnder(turn.from, target)
      turn.focus = focus
      return
    }

    if (instant) {
      settle()
      return
    }

    if (target > from) {
      arrangeUnder(from, target)
      animate(sheets[from], 1, from, focus)
    } else {
      // Back: the target turns back on top of the page being left. The sheets
      // in between are unflipped out of sight and appear when it lands.
      sheets.forEach((s, k) => {
        if (k > target && k < from)
          snap(s, () => {
            s.classList.remove('flipped', 'turning')
            s.classList.add('gone')
          })
      })
      animate(sheets[target], -1, from, focus)
    }
  }

  const next = (opts) => go(current.value + 1, opts)
  const prev = (opts) => go(current.value - 1, opts)

  /* ---------- scrolling a page by script ----------
     Trackpad deltas are small and frequent, so they apply as they come.
     Mouse-wheel steps (100px or more) glide, so the page does not jump. */
  let glide = null
  let glideRaf = 0
  function glideBy(sc, d) {
    const max = sc.scrollHeight - sc.clientHeight
    const base = glide?.sc === sc ? glide.to : sc.scrollTop
    const to = Math.max(0, Math.min(max, base + d))
    if (reduced() || Math.abs(d) < 40) {
      stopGlide()
      sc.scrollTop = to
      return
    }
    glide = { sc, to }
    if (!glideRaf) glideRaf = requestAnimationFrame(glideStep)
  }
  function glideStep() {
    glideRaf = 0
    const g = glide
    if (!g) return
    const now = g.sc.scrollTop
    const step = (g.to - now) * 0.32
    if (Math.abs(g.to - now) < 1) {
      g.sc.scrollTop = g.to
      glide = null
      return
    }
    g.sc.scrollTop = now + step
    glideRaf = requestAnimationFrame(glideStep)
  }
  function stopGlide() {
    cancelAnimationFrame(glideRaf)
    glideRaf = 0
    glide = null
  }

  /* ---------- wheel / trackpad ---------- */
  let acc = 0
  let lastWheel = 0
  let gestureAt = 0
  function onWheel(e) {
    if (e.ctrlKey || locked()) return // ctrl+wheel is pinch-zoom
    const sc = scroller()
    if (!sc) return
    e.preventDefault()

    const now = performance.now()
    // A pause in the stream starts a new gesture.
    if (now - lastWheel > WHEEL_IDLE) {
      acc = 0
      gestureAt = now
    }
    lastWheel = now

    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? sc.clientHeight : 1
    const dx = e.deltaX * unit
    const dy = e.deltaY * unit
    const horizontal = Math.abs(dx) > Math.abs(dy)
    const d = horizontal ? dx : dy

    if (busy() || now < cooldownUntil) {
      acc = 0
      return
    }

    if (!horizontal && ((d > 0 && !atEnd(sc)) || (d < 0 && !atStart(sc)))) {
      glideBy(sc, d)
      acc = 0
      return
    }

    // At the edge (or a sideways swipe): turn only once the page has rested
    // for EDGE_REST and the gesture began after the last movement, so the
    // tail of a scroll or of the previous turn never turns another page.
    if (now - lastScrollAt < EDGE_REST || gestureAt < lastScrollAt) {
      acc = 0
      return
    }
    acc += d
    if (Math.abs(acc) > WHEEL_THRESHOLD) {
      const dir = Math.sign(acc)
      acc = 0
      go(current.value + dir, { edge: dir < 0 && !horizontal ? 'bottom' : 'top' })
    }
  }

  /* Any movement of a page — wheel glide, keys, touch, a dragged scrollbar —
     restarts the edge rest. Scroll does not bubble, so this listens in the
     capture phase. */
  function onScroll() {
    lastScrollAt = performance.now()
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
    current.value = 0
    sheets = Array.from(book.children).filter((el) => el.classList.contains('sheet'))
    sheets.forEach((s, k) => {
      s.style.zIndex = String(sheets.length - k)
    })

    const css = getComputedStyle(document.documentElement).getPropertyValue('--flip')
    flipDur = (parseFloat(css) || 0.7) * (css.trim().endsWith('ms') ? 1 : 1000)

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
    add(book, 'scroll', onScroll, { capture: true, passive: true })
    add(book, 'touchstart', onTouchStart, { passive: true })
    add(book, 'touchend', onTouchEnd, { passive: true })
  }

  function stop() {
    cleanups.splice(0).forEach((fn) => fn())
    stopGlide()
    if (turn) {
      clearTimeout(turn.timer)
      turn.sheet.removeEventListener('transitionend', turn.onEnd)
      turn = null
    }
  }

  /* Book mode off (the screen narrowed past the breakpoint): unwire the
     inputs and hand every sheet back to the document as a plain page. The
     current index is kept, so the stacked paper can scroll to it. */
  function detach() {
    stop()
    sheets.forEach((s) => {
      s.classList.remove('flipped', 'gone', 'turning', 'landed', 'is-current', 'snap')
      s.inert = false
      s.removeAttribute('aria-hidden')
      s.style.zIndex = ''
    })
    sheets = []
  }

  onBeforeUnmount(stop)

  return { current, go, next, prev, start, stop, detach, focusHeading }
}
