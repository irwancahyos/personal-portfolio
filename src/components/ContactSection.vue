<script setup lang="ts">
import { ArrowUpRight } from '@lucide/vue'
import { onUnmounted, ref } from 'vue'

// The address is put together in the browser, so it never appears as one plain string in the page source
// that simple scrapers pick up.
const email = ['irwancahyos', 'gmail.com'].join('@')
const mailto = `mailto:${email}?subject=${encodeURIComponent('Hello Irwan')}`

// The Enter key sinks and kicks up dust; the mail app opens once the key has hit bottom
const OPEN_MS = 380
const PRESS_MS = 1100

// Dust around the base of the key: horizontal position (%), size, sideways drift (px) and extra delay (ms)
const puffs = [
  { x: 8, s: 0.8, dx: -40, d: 30 },
  { x: 24, s: 1.05, dx: -24, d: 0 },
  { x: 40, s: 0.9, dx: -10, d: 60 },
  { x: 56, s: 1.1, dx: 8, d: 15 },
  { x: 72, s: 0.9, dx: 22, d: 70 },
  { x: 90, s: 0.85, dx: 40, d: 40 },
]

const pressed = ref(false)
const key = ref<HTMLElement | null>(null)
let pressTimer = 0
let openTimer = 0
onUnmounted(() => {
  clearTimeout(pressTimer)
  clearTimeout(openTimer)
})

function pressKey(event: MouseEvent) {
  // Let modified clicks (new tab, etc.) behave like a normal link
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  // Phones have no Enter key on screen: the link opens the mail app straight away
  if (!key.value?.offsetParent || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  event.preventDefault()

  // Restart the press even when it is clicked again mid-animation
  clearTimeout(pressTimer)
  clearTimeout(openTimer)
  pressed.value = false
  requestAnimationFrame(() => {
    pressed.value = true
    pressTimer = window.setTimeout(() => (pressed.value = false), PRESS_MS)
  })
  openTimer = window.setTimeout(() => (window.location.href = mailto), OPEN_MS)
}
</script>

<template>
  <section id="contact" aria-labelledby="contact-title" class="scroll-mt-14 px-6 pt-8 pb-24 sm:px-12 lg:px-16">
    <div class="mx-auto max-w-6xl">
      <h2 id="contact-title" class="section-title">Contact</h2>

      <div class="ct-row mt-8 flex flex-col items-center gap-5 sm:flex-row sm:justify-between sm:gap-8 lg:mt-10">
        <!-- The address itself works like the button: on desktop it presses the Enter key too -->
        <a :href="mailto" class="ct-email" @click="pressKey">{{ email }}</a>

        <!-- Phones and tablets: a regular button -->
        <a :href="mailto" class="ct-send">
          Email me
          <ArrowUpRight :size="18" :stroke-width="2.2" aria-hidden="true" />
        </a>

        <!-- Desktop: the Enter key is the button; it sinks when pressed, kicks up dust, then opens the mail app -->
        <a ref="key" :href="mailto" class="ct-key" :class="{ 'is-pressed': pressed }" :aria-label="`Email ${email}`" @click="pressKey">
          <img src="/contact/enter.png" alt="" width="703" height="703" draggable="false" class="ct-key-img" />
          <span class="ct-dust" aria-hidden="true">
            <i v-for="(puff, n) in puffs" :key="n" :style="{ '--x': `${puff.x}%`, '--s': puff.s, '--dx': `${puff.dx}px`, '--d': `${puff.d}ms` }" />
          </span>
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ct-email {
  font-size: clamp(1.5rem, 6.4vw, 2.25rem);
  font-weight: 600;
  letter-spacing: -0.04em;
  color: rgb(28 27 25 / 0.55);
  overflow-wrap: anywhere;
  border-radius: 0.5rem;
  transition: color 0.25s ease;
}
.ct-email:focus-visible { outline: 3px solid var(--color-accent); outline-offset: 6px; }

/* Phone button: a chunky orange key that sinks into its base when pressed */
.ct-send {
  display: inline-flex;
  height: 3.25rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  padding: 0 1.4rem;
  border-radius: 999px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(180deg, #ff8a4c, #ff6a26 55%, #f0571a);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.45),
    0 5px 0 #c2410c,
    0 12px 16px -6px rgb(28 27 25 / 0.35);
  transition: transform 0.12s ease, box-shadow 0.12s ease, filter 0.2s ease;
}
.ct-send:active {
  transform: translateY(4px);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.45), 0 1px 0 #c2410c, 0 4px 8px -4px rgb(28 27 25 / 0.35);
}
.ct-send:focus-visible,
.ct-key:focus-visible { outline: 3px solid var(--color-accent); outline-offset: 4px; }

/* Desktop Enter key */
.ct-key {
  display: none;
  position: relative;
  flex-shrink: 0;
  width: 15rem;
  margin: -2.5rem 0; /* the image has empty space around the key */
  border-radius: 2rem;
}
.ct-key-img {
  display: block;
  width: 100%;
  height: auto;
  transform-origin: 50% 75%;
  filter: drop-shadow(0 18px 16px rgb(28 27 25 / 0.22)) drop-shadow(0 4px 4px rgb(28 27 25 / 0.15));
  transition: transform 0.25s cubic-bezier(0.2, 0.9, 0.25, 1.2);
}
/* The address and the key act as one control: hovering either one lights up both */
@media (hover: hover) {
  .ct-row:has(.ct-email:hover, .ct-key:hover) .ct-key-img { transform: translateY(-4px) rotate(-1.5deg); }
  .ct-row:has(.ct-email:hover, .ct-key:hover) .ct-email { color: var(--color-accent-ink); }
  .ct-row:has(.ct-email:hover, .ct-send:hover) .ct-send { filter: brightness(1.06); transform: translateY(-2px); }
  .ct-row:has(.ct-send:hover) .ct-email { color: var(--color-accent-ink); }
}
.ct-key.is-pressed .ct-key-img { animation: ct-press 520ms cubic-bezier(0.3, 0.7, 0.3, 1) both; }
@keyframes ct-press {
  0% { transform: translateY(0) scale(1, 1); }
  22% { transform: translateY(12px) scale(1.03, 0.92); filter: drop-shadow(0 6px 6px rgb(28 27 25 / 0.28)) drop-shadow(0 2px 2px rgb(28 27 25 / 0.2)); }
  55% { transform: translateY(-5px) scale(0.99, 1.02); }
  100% { transform: translateY(0) scale(1, 1); }
}

/* Dust puffing out from under the key the moment it hits bottom */
.ct-dust {
  position: absolute;
  inset: auto 12% 20%;
  z-index: -1;
  height: 0;
  pointer-events: none;
}
.ct-dust i {
  position: absolute;
  top: -22px;
  left: var(--x);
  width: 70px;
  height: 50px;
  margin-left: -35px;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgb(150 140 128 / 0.7), rgb(150 140 128 / 0));
  filter: blur(5px);
  opacity: 0;
  scale: var(--s);
}
.ct-key.is-pressed .ct-dust i { animation: ct-puff 900ms cubic-bezier(0.2, 0.7, 0.3, 1) calc(110ms + var(--d)) both; }
@keyframes ct-puff {
  0% { opacity: 0; transform: translate(0, 0) scale(0.4); }
  20% { opacity: 0.95; }
  100% { opacity: 0; transform: translate(var(--dx), 30px) scale(1.9); }
}

/* Desktop swaps the phone button for the Enter key */
@media (min-width: 1024px) {
  .ct-email { font-size: 3.5rem; }
  .ct-send { display: none; }
  .ct-key { display: block; }
}

@media (prefers-reduced-motion: reduce) {
  .ct-key-img { transition: none; }
  .ct-key.is-pressed .ct-key-img { animation: none; }
  .ct-dust { display: none; }
}
</style>
