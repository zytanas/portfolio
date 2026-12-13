<template>
  <SectionHead title="Open a pull request" note="Classifieds" />

  <div class="cl-grid">
    <div class="cl-ads">
      <!-- The largest item on the page. -->
      <div class="ad big">
        <h3 class="ad-big-head">Available for work</h3>
        <p class="avail"><span class="dot" aria-hidden="true"></span>{{ AVAILABILITY }}</p>
        <a class="ad-big-mail" :href="`mailto:${EMAIL}`">{{ EMAIL }}</a>
      </div>
      <div v-for="p in profiles" :key="p.href" class="ad">
        <h3 class="ad-head">{{ p.label }}</h3>
        <a class="ad-link" :href="p.href" target="_blank" rel="me noopener noreferrer"
          >{{ p.text }} ↗</a
        >
      </div>
    </div>

    <!-- The coupon posts to the Netlify Forms `contact` form registered by the
         hidden detection form in index.html — same name, same fields, same
         honeypot. Without JavaScript it is an ordinary POST that Netlify
         answers with its own confirmation page; with it, the post goes over
         fetch and the coupon is stamped in place. -->
    <form
      class="coupon"
      :class="{ sent: status === 'sent' }"
      name="contact"
      method="POST"
      action="/"
      novalidate
      @submit.prevent="send"
      @focusin="keepInView"
    >
      <span class="scissors" aria-hidden="true">✂ Clip &amp; send</span>
      <h3 class="coupon-head">Send a dispatch</h3>
      <input type="hidden" name="form-name" value="contact" />
      <p class="hp" aria-hidden="true">
        <label>Leave this empty <input name="bot-field" tabindex="-1" autocomplete="off" /></label>
      </p>
      <label for="f-name">Name</label>
      <input id="f-name" name="name" autocomplete="name" required />
      <label for="f-mail">Email</label>
      <input id="f-mail" name="email" type="email" autocomplete="email" required />
      <label for="f-msg">Message</label>
      <textarea id="f-msg" name="message" rows="3" required></textarea>
      <button
        class="btn solid send"
        type="submit"
        :disabled="status === 'sending' || status === 'sent'"
      >
        {{ status === 'sending' ? 'Sending…' : 'Send dispatch' }}
      </button>
      <div class="stamp" aria-hidden="true">Received</div>
      <p
        class="coupon-status"
        :class="{ error: status === 'error' || status === 'invalid' }"
        role="status"
      >
        {{ message }}
      </p>
    </form>
  </div>

  <PaperColophon />
</template>

<script setup>
import { ref } from 'vue'
import SectionHead from '../components/paper/SectionHead.vue'
import PaperColophon from '../components/paper/PaperColophon.vue'
import { AVAILABILITY, EMAIL, FULL_NAME, JOB_TITLE, PROFILES } from '../data/site'

const LABELS = { 'github.com': 'GitHub', 'linkedin.com': 'LinkedIn' }
const profiles = PROFILES.map((href) => {
  const text = href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
  const host = text.split('/')[0]
  return { href, text, label: LABELS[host] || host }
})

/* On a phone the on-screen keyboard covers the lower half of the sheet;
   once it is up, bring the field being typed into to the middle of what is
   left. Only in the swipe book, whose sheets scroll on their own. */
function keepInView(e) {
  const field = /** @type {HTMLElement} */ (e.target)
  if (!field.matches('input, textarea')) return
  if (!document.documentElement.classList.contains('is-swipe')) return
  setTimeout(() => field.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300)
}

/** @type {import('vue').Ref<'idle'|'invalid'|'sending'|'sent'|'error'>} */
const status = ref('idle')
const message = ref('')

async function send(e) {
  const form = /** @type {HTMLFormElement} */ (e.target)
  if (!form.checkValidity()) {
    status.value = 'invalid'
    message.value = 'Please fill in every line of the coupon.'
    form.querySelector(':invalid')?.focus()
    return
  }
  status.value = 'sending'
  message.value = ''
  try {
    const res = await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(new FormData(form)).toString(),
    })
    if (!res.ok) throw new Error(String(res.status))
    status.value = 'sent'
    message.value = 'Received — thank you.'
  } catch {
    status.value = 'error'
    message.value = `That did not go through. Please email ${EMAIL} instead.`
  }
}
</script>

<style scoped>
/* Two halves: the ads on the left in their own two-column grid, the coupon
   on the right. Separate grids, so the coupon's height never stretches the
   rows of small ads beside it. */
.cl-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: var(--gutter);
  row-gap: 24px;
  align-items: start;
}
.cl-ads {
  grid-column: 1 / 8;
  display: grid;
  /* the two profile ads side by side; the big ad and the email span both */
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  align-items: stretch;
}
.coupon {
  grid-column: 8 / -1;
}
.ad {
  border: 1px solid var(--rule);
  padding: 12px 14px;
  font-size: 15px;
  line-height: 1.4;
  min-width: 0;
}
.ad-head {
  font: 700 13px var(--font-mono);
  letter-spacing: 0.08em;
  margin-bottom: 4px;
}
.ad-link {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font: 400 14px var(--font-mono);
  overflow-wrap: anywhere;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.ad-link:hover {
  color: var(--accent-text);
}
/* The largest item on the page, as a solid charcoal panel. */
.ad.big {
  grid-column: 1 / -1;
  background: var(--panel);
  color: var(--on-panel);
  border: 0;
  padding: clamp(18px, 2.4vw, 36px);
  text-align: center;
}
.ad-big-head {
  font: 700 clamp(48px, 7.2vw, 128px) / 0.86 var(--font-display);
  text-align: center;
  color: var(--accent);
  border-bottom: 2px solid color-mix(in srgb, var(--on-panel) 45%, transparent);
  padding-bottom: clamp(10px, 1.4vw, 18px);
  margin-bottom: clamp(12px, 1.6vw, 20px);
  overflow-wrap: break-word;
}
.avail {
  font: 500 clamp(13px, 1.1vw, 16px) / 1.5 var(--font-mono);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  text-align: center;
}
.ad-big-mail {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  margin-top: 10px;
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 6px;
  overflow-wrap: anywhere;
}
.ad-big-mail:hover {
  color: var(--on-panel);
  text-decoration-color: var(--accent);
}
.dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 8px;
  background: var(--accent);
  vertical-align: 1px;
}
/* The email ad, in the tinted panel (paper.css): an address someone has to
   read and copy, so it is never set on red. It spans the row so the address
   prints large on one line, in normal ink, and stays selectable; hover and
   focus turn its underline red. */
.ad.mail {
  grid-column: 1 / -1;
  /* .ad's box border would win over the panel's rule here, so restate it */
  border: 0;
  border-left: 4px solid var(--accent);
}
.ad-mail {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font: 600 clamp(20px, 1.8vw, 28px) / 1.2 var(--font-serif);
  color: var(--text);
  overflow-wrap: anywhere;
  user-select: text;
  text-decoration: underline;
  text-decoration-color: color-mix(in srgb, var(--text) 35%, transparent);
  text-decoration-thickness: 2px;
  text-underline-offset: 5px;
  transition: text-decoration-color 0.15s var(--ease);
}
.ad-mail:hover,
.ad-mail:focus-visible {
  text-decoration-color: var(--accent);
  text-decoration-thickness: 3px;
}

/* ---- coupon ---- */
.coupon {
  position: relative;
  /* the site's second (and last) stripe block: a red diagonal band along
     the coupon's top edge, like the printed edge of a clip-out */
  background: var(--stripes) top / 100% 14px no-repeat;
  /* the stamp waits at 1.6x scale before it lands; clip it sideways so the
     page never scrolls horizontally, while the scissors tab still pokes out
     above the dashed edge */
  overflow-x: clip;
  border: 2px dashed var(--rule);
  padding: 32px 18px 14px;
}
.scissors {
  position: absolute;
  top: -10px;
  left: 18px;
  background: var(--bg);
  padding: 0 6px;
  font: 500 11px var(--font-mono);
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
.coupon-head {
  font: 700 clamp(30px, 2.6vw, 44px) / 1 var(--font-display);
  margin-bottom: 4px;
}
.coupon label {
  display: block;
  font: 500 12px var(--font-mono);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  margin-top: 12px;
}
.coupon input,
.coupon textarea {
  width: 100%;
  font: 17px var(--font-serif);
  color: var(--text);
  background: transparent;
  border: 0;
  border-bottom: 1px solid var(--border);
  border-radius: 0;
  padding: 4px 0;
  outline: none;
  resize: none;
}
.coupon textarea {
  height: 84px;
  line-height: 28px;
  padding: 0;
  border-bottom: 0;
  background: repeating-linear-gradient(transparent 0 27px, var(--border) 27px 28px);
}
.coupon input:focus,
.coupon textarea:focus {
  border-color: var(--accent);
}
.coupon input:focus-visible,
.coupon textarea:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
.coupon input {
  min-height: 44px;
}
.send {
  min-height: 44px;
  margin-top: 14px;
}
.send:disabled {
  cursor: default;
  opacity: 0.7;
}
.hp {
  position: absolute;
  left: -9999px;
}
.stamp {
  position: absolute;
  right: 22px;
  bottom: 40px;
  border: 3px solid var(--accent);
  color: var(--accent);
  padding: 6px 12px;
  font: 700 22px var(--font-mono);
  letter-spacing: 0.2em;
  text-transform: uppercase;
  pointer-events: none;
  z-index: 2;
  opacity: 0;
  transform: rotate(-9deg) scale(1.6);
  transition:
    transform 0.25s cubic-bezier(0.2, 1.6, 0.4, 1),
    opacity 0.2s;
}
.coupon.sent .stamp {
  opacity: 0.92;
  transform: rotate(-9deg) scale(1);
}
.coupon-status {
  margin-top: 8px;
  min-height: 1.4em;
  font: italic 14px var(--font-serif);
  color: var(--text-dim);
}
.coupon-status.error {
  color: var(--accent-text);
  font-style: normal;
}

/* tablet: the ads across the page, the coupon under them */
@media (max-width: 1199.98px) {
  .cl-ads,
  .coupon {
    grid-column: 1 / -1;
  }
}
/* phone: the email panel first, then GitHub and LinkedIn (side by side on
   its side, stacked upright),
   each whole box a link, then the coupon */
@media (max-width: 767.98px), (max-height: 500px) and (pointer: coarse) {
  .ad {
    position: relative;
    font-size: 16px;
  }
  .ad:not(.big) .ad-link::after {
    content: '';
    position: absolute;
    inset: 0;
  }
  .ad:not(.big) {
    padding: 12px 12px 4px;
  }
  .ad:not(.big):active,
  .ad:not(.big):focus-within {
    border-color: var(--accent);
  }
  .ad-head {
    font-size: 15px;
  }
  .ad-link {
    font-size: 13px;
  }
  .ad-big-head {
    font-size: clamp(42px, 13vw, 60px);
  }
}
/* upright phone: side by side the profile URLs break mid-word, so the two
   ads stack, one full-width box each */
@media (max-width: 767.98px) {
  .cl-ads {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
