<template>
  <!-- The light/dark switch. A toggle button: its name is always "Dark mode"
       and aria-pressed says whether it is on, so the name and the state never
       contradict each other. The knob's position is drawn from
       html[data-mode], which the blocking script in index.html sets before
       first paint, so the switch is right before the app mounts.
       aria-pressed waits for mount: the server renders light mode, and the
       blocking script may already have switched to dark. -->
  <button
    class="theme-switch"
    type="button"
    :aria-pressed="mounted ? String(mode === 'dark') : null"
    @click="toggleMode"
  >
    <span class="track" aria-hidden="true">
      <!-- The knob carries the mode that is on: a sun on the left in light
           mode, a moon on the right, in red, in dark mode. -->
      <span class="knob">
        <svg class="icon sun" viewBox="0 0 16 16" focusable="false">
          <circle cx="8" cy="8" r="2.6" />
          <path
            d="M8 1.5v1.8M8 12.7v1.8M1.5 8h1.8M12.7 8h1.8M3.4 3.4l1.3 1.3M11.3 11.3l1.3 1.3M3.4 12.6l1.3-1.3M11.3 4.7l1.3-1.3"
          />
        </svg>
        <svg class="icon moon" viewBox="0 0 16 16" focusable="false">
          <path d="M13 9.8A5.4 5.4 0 0 1 6.2 3 5.4 5.4 0 1 0 13 9.8Z" />
        </svg>
      </span>
    </span>
    <span class="label">Dark mode</span>
  </button>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useTheme } from '../composables/useTheme'

const { mode, toggleMode } = useTheme()
const mounted = ref(false)
onMounted(() => (mounted.value = true))
</script>

<style scoped>
.theme-switch {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  padding: 0;
  background: none;
  border: 0;
  color: inherit;
  font: 500 12px var(--font-mono);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
  cursor: pointer;
}
.track {
  position: relative;
  flex: none;
  width: 46px;
  height: 24px;
  border: 1.5px solid var(--border);
  border-radius: 12px;
  background: var(--bg);
  transition: background 0.2s var(--ease);
}
.knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 17px;
  height: 17px;
  border-radius: 50%;
  background: var(--text);
  color: var(--bg);
  transition:
    transform 0.22s var(--ease),
    background 0.22s var(--ease);
}
.icon {
  position: absolute;
  inset: 2.5px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
}
.sun circle,
.moon path {
  fill: currentColor;
  stroke: none;
}
.moon {
  display: none;
}
html[data-mode='dark'] .knob {
  transform: translateX(22px);
  background: var(--accent);
  color: var(--on-accent);
}
html[data-mode='dark'] .sun {
  display: none;
}
html[data-mode='dark'] .moon {
  display: block;
}
html[data-mode='dark'] .track {
  background: var(--panel);
}
.theme-switch:hover .track {
  border-color: var(--accent);
}
.theme-switch:focus-visible {
  outline: none;
}
.theme-switch:focus-visible .track {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
</style>
