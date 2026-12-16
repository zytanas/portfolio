<template>
  <section id="contact" class="contact" aria-labelledby="contact-title">
    <div class="spot" aria-hidden="true"></div>
    <div class="haze" aria-hidden="true"></div>

    <div class="grid">
      <div>
        <h2 id="contact-title" class="title rv">Open a<br />pull request.</h2>
        <p class="lead rv">Available for work.</p>
        <p class="avail rv">{{ AVAILABILITY }}</p>
        <ul class="links rv">
          <li>
            <a class="btn glass" :href="`mailto:${EMAIL}`">
              <Mail :size="17" aria-hidden="true" />Email
              <span class="sr-only">{{ EMAIL }}</span>
            </a>
          </li>
          <li v-for="p in profiles" :key="p.href">
            <a class="btn glass" :href="p.href" target="_blank" rel="me noopener noreferrer">
              <component :is="p.icon" :size="17" aria-hidden="true" />{{ p.label }}
              <ArrowUpRight :size="15" aria-hidden="true" class="out" />
              <span class="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        </ul>
      </div>

      <!-- Netlify Forms. Posts to the `contact` form registered by the hidden
           detection form in index.html: same name, same fields, same
           honeypot. Without JavaScript it is an ordinary POST that Netlify
           answers with its own confirmation page; with it, the post goes over
           fetch and the form confirms in place. -->
      <form
        class="form glass rv"
        name="contact"
        method="POST"
        action="/"
        data-netlify="true"
        netlify-honeypot="bot-field"
        novalidate
        @submit.prevent="send"
      >
        <input type="hidden" name="form-name" value="contact" />
        <p class="hp" aria-hidden="true">
          <label
            >Leave this empty <input name="bot-field" tabindex="-1" autocomplete="off"
          /></label>
        </p>
        <label for="f-name">Name</label>
        <input id="f-name" name="name" autocomplete="name" required />
        <label for="f-mail">Email</label>
        <input id="f-mail" name="email" type="email" autocomplete="email" required />
        <label for="f-msg">Message</label>
        <textarea id="f-msg" name="message" rows="4" required></textarea>
        <button class="send" type="submit" :disabled="status === 'sending' || status === 'sent'">
          <template v-if="status === 'sent'"><Check :size="18" aria-hidden="true" />Sent</template>
          <template v-else-if="status === 'sending'">Sending…</template>
          <template v-else>Send</template>
        </button>
        <p class="status" :class="status" role="status">
          <Check v-if="status === 'sent'" :size="16" aria-hidden="true" />{{ message }}
        </p>
      </form>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { ArrowUpRight, Check, Github, Linkedin, Mail } from 'lucide-vue-next'
import { AVAILABILITY, EMAIL, PROFILES } from '../data/site'

const NAMED = {
  'linkedin.com': { label: 'LinkedIn', icon: Linkedin },
  'github.com': { label: 'GitHub', icon: Github },
}
const profiles = PROFILES.map((href) => {
  const host = href.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]
  return { href, ...(NAMED[host] || { label: host, icon: ArrowUpRight }) }
})

/** @type {import('vue').Ref<'idle'|'invalid'|'sending'|'sent'|'error'>} */
const status = ref('idle')
const message = ref('')

async function send(e) {
  const form = /** @type {HTMLFormElement} */ (e.target)
  if (!form.checkValidity()) {
    status.value = 'invalid'
    message.value = 'Please fill in every field.'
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
.contact {
  position: relative;
  padding: 18vh var(--pad) 14vh;
  /* Clip sideways only (the spot is wider than the screen on phones), so
     the beam can come down from above the section instead of being cut off
     flat at its top edge. */
  overflow-x: clip;
  isolation: isolate;
}
.spot {
  position: absolute;
  left: 30%;
  top: -22vh;
  width: 60vw;
  min-width: 360px;
  /* never past the section's bottom, which no longer clips vertically */
  height: min(122vh, calc(100% + 22vh - 12vh));
  transform: translateX(-50%) rotate(12deg);
  transform-origin: 50% 0;
  filter: blur(30px);
  z-index: -1;
  opacity: 0.6;
  /* The beam's source is offstage, above: it fades in from nothing over its
     first stretch rather than starting at full strength. */
  -webkit-mask-image: linear-gradient(to bottom, transparent, #000 38%);
  mask-image: linear-gradient(to bottom, transparent, #000 38%);
}
.spot::before {
  content: '';
  position: absolute;
  inset: 0;
  clip-path: polygon(45% 0, 55% 0, 100% 100%, 0 100%);
  background: linear-gradient(
    to bottom,
    rgba(255, 255, 255, 0.5),
    rgba(255, 255, 255, 0.05) 80%,
    transparent
  );
}
.haze {
  position: absolute;
  inset: 0;
  z-index: -2;
  /* Centred above the bottom edge and faded out before it, so the blue does
     not stop in a line where the footer begins. */
  background: radial-gradient(55% 55% at 100% 74%, rgba(61, 130, 232, 0.25), transparent 70%);
  -webkit-mask-image: linear-gradient(to bottom, #000 60%, transparent 97%);
  mask-image: linear-gradient(to bottom, #000 60%, transparent 97%);
}
.grid {
  max-width: 1440px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
  gap: clamp(28px, 5vw, 80px);
  align-items: end;
}
.title {
  margin: 0 0 28px;
  font-size: clamp(48px, 9vw, 164px);
  font-weight: 900;
  letter-spacing: -0.06em;
  line-height: 0.88;
  background: radial-gradient(70% 90% at 20% 0%, #fff 0, #d8d8dd 40%, #5d5d66 90%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
}
.lead {
  margin: 0;
  font-size: clamp(17px, 1.4vw, 21px);
  color: #d3d3d9;
}
.avail {
  margin: 8px 0 0;
  font-family: var(--mono);
  font-size: 12px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--mute);
}
.links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 28px 0 0;
  padding: 0;
  list-style: none;
}
.out {
  margin-left: -3px;
  color: var(--mute);
}

/* ---------- form ---------- */
.form {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: clamp(20px, 2.6vw, 32px);
  border-radius: 24px;
}
.form label {
  position: relative;
  margin-top: 6px;
  font-family: var(--mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--mute);
}
.form label:first-of-type {
  margin-top: 0;
}
.form input,
.form textarea {
  position: relative;
  width: 100%;
  min-height: 46px;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(0, 0, 0, 0.28);
  font-family: var(--sans);
  font-size: 16px;
  outline: none;
  resize: vertical;
  transition:
    border-color 0.25s,
    background-color 0.25s;
}
.form input:focus,
.form textarea:focus {
  border-color: var(--blue-2);
  background: rgba(0, 0, 0, 0.38);
}
.form input:focus-visible,
.form textarea:focus-visible {
  outline: 2px solid var(--blue-2);
  outline-offset: 2px;
}
.send {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 50px;
  margin-top: 12px;
  border: 0;
  border-radius: 14px;
  cursor: pointer;
  font-weight: 700;
  font-size: 15px;
  color: #061024;
  background: linear-gradient(180deg, #a9cdf8, #4a8ff0);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.6),
    0 14px 30px -12px rgba(61, 130, 232, 0.8);
  transition: transform 0.3s var(--ease);
}
.send:hover:not(:disabled) {
  transform: translateY(-2px);
}
.send:disabled {
  cursor: default;
  opacity: 0.8;
}
.status {
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 1.5em;
  margin: 4px 0 0;
  font-size: 14px;
  color: var(--mute);
}
.status.sent {
  color: var(--blue-2);
}
.status.error,
.status.invalid {
  color: #ff9b8f;
}
.hp {
  position: absolute;
  left: -9999px;
}

@media (max-width: 720px) {
  .grid {
    grid-template-columns: 1fr;
  }
  .contact {
    padding-top: 14vh;
    padding-bottom: 10vh;
  }
  /* On a narrow screen the cone is thin enough that a 30px blur still leaves
     its side reading as a line. */
  .spot {
    filter: blur(48px);
  }
}
</style>
