<script setup lang="ts">
import { Award, BadgeCheck, Code2, Gauge, Palette } from '@lucide/vue'
import { onMounted } from 'vue'

const certifications = [
  {
    id: 'zettachamp',
    title: 'ZettaChamp',
    issuer: 'Zettabyte',
    year: 'Credential',
    url: 'https://drive.google.com/file/d/11RFfwFTvj4PO9Dbv3LWYbeWXU2gjAgo7/view?usp=sharing',
    icon: Award,
    tone: 'violet',
  },
  {
    id: 'javascript-algorithms',
    title: 'JavaScript Algorithms',
    issuer: 'FreeCodeCamp',
    year: 'Credential',
    url: 'https://freecodecamp.org/certification/irwancahyos/javascript-algorithms-and-data-structures',
    icon: Code2,
    tone: 'teal',
  },
  {
    id: 'react-frontend',
    title: 'React Js Web Front End',
    issuer: 'Bootcamp',
    year: 'Credential',
    url: 'https://drive.google.com/file/d/1hkPxL9DTn73CXPDtzQ0Hg7Aw_tZjVvzz/view',
    icon: BadgeCheck,
    tone: 'amber',
  },
  {
    id: 'responsive-web-design',
    title: 'Responsive Web Design',
    issuer: 'FreeCodeCamp',
    year: 'Credential',
    url: 'https://www.freecodecamp.org/certification/irwancahyos/responsive-web-design',
    icon: Palette,
    tone: 'magenta',
  },
  {
    id: 'web-design-programming',
    title: 'Web Design & Programming',
    issuer: 'Bootcamp',
    year: 'Credential',
    url: 'https://drive.google.com/file/d/1OhnRiDCy0ZQGqWI0_702YxNalDc4w0xU/view',
    icon: Gauge,
    tone: 'blue',
  },
]

// Smoke over each icon on hover: horizontal position (%), sideways drift (px), size scale and delay (ms)
const smoke = [
  { x: 30, dx: -16, s: 1, d: 0 },
  { x: 62, dx: 12, s: 1.15, d: 260 },
  { x: 46, dx: -6, s: 0.9, d: 520 },
  { x: 72, dx: 18, s: 1, d: 780 },
  { x: 38, dx: -20, s: 1.2, d: 1040 },
  { x: 54, dx: 6, s: 0.95, d: 1300 },
]

// Cards lean toward the pointer a little, like a thick slab being pressed at one corner
let reduced = false
onMounted(() => {
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
})

function lean(event: PointerEvent) {
  if (reduced || event.pointerType === 'touch') return
  const card = event.currentTarget as HTMLElement
  const box = card.getBoundingClientRect()
  card.style.setProperty('--ry', `${(((event.clientX - box.left) / box.width - 0.5) * 2 * 9).toFixed(2)}deg`)
  card.style.setProperty('--rx', `${((0.5 - (event.clientY - box.top) / box.height) * 2 * 9).toFixed(2)}deg`)
}

function settle(event: PointerEvent) {
  const card = event.currentTarget as HTMLElement
  card.style.removeProperty('--rx')
  card.style.removeProperty('--ry')
}
</script>

<template>
  <section id="certification" aria-labelledby="certification-title" class="scroll-mt-14 overflow-hidden px-6 pt-24 pb-24 sm:px-12 lg:px-16">
    <div class="mx-auto w-full max-w-6xl">
      <h2 id="certification-title" class="section-title">Certification</h2>

      <div class="mt-12 lg:mt-16">
        <div class="cert-grid grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:relative lg:mx-auto lg:block lg:h-[570px] lg:w-[880px]">
          <a
            v-for="certificate in certifications"
            :key="certificate.id"
            :href="certificate.url"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="`Open ${certificate.title} credential`"
            class="cert-card group"
            :class="`tone-${certificate.tone}`"
            @pointermove="lean"
            @pointerleave="settle"
          >
            <span class="cert-icon">
              <component :is="certificate.icon" :size="34" :stroke-width="1.6" aria-hidden="true" />
              <span class="cert-smoke" aria-hidden="true">
                <i v-for="(puff, n) in smoke" :key="n" :style="{ '--x': `${puff.x}%`, '--dx': `${puff.dx}px`, '--s': puff.s, '--d': `${puff.d}ms` }" />
              </span>
            </span>
            <h3 class="cert-title">{{ certificate.title }}</h3>
            <p class="cert-issuer">{{ certificate.issuer }}</p>
            <p class="cert-year">{{ certificate.year }}</p>
          </a>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.tone-violet { --c1: #ece8fb; --c2: #ddd5f6; --edge: #b4a8e2; }
.tone-teal { --c1: #e0f0ee; --c2: #cfe6e3; --edge: #9fc7c2; }
.tone-amber { --c1: #fbe9d6; --c2: #f6d9bb; --edge: #dcb182; }
.tone-magenta { --c1: #f8e4ee; --c2: #f0d0e1; --edge: #d9a3c0; }
.tone-blue { --c1: #e1eaf8; --c2: #cfdcf2; --edge: #a3b9e2; }

.cert-card {
  --r: 0deg;
  position: relative;
  isolation: isolate;
  display: flex;
  min-height: 12rem;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1.25rem 1rem;
  border-radius: 1.75rem;
  text-align: center;
  outline: none;
  background: linear-gradient(145deg, var(--c1), var(--c2));
  /* A thick slab: a light top edge, a shaded underside, a solid edge stacked below, then a soft cast shadow */
  box-shadow:
    inset 0 2px 0 rgb(255 255 255 / 0.85),
    inset 0 -10px 16px -8px rgb(0 0 0 / 0.14),
    0 1px 0 var(--edge),
    0 2px 0 var(--edge),
    0 3px 0 var(--edge),
    0 4px 0 var(--edge),
    0 5px 0 var(--edge),
    0 6px 0 color-mix(in srgb, var(--edge) 80%, black),
    0 7px 0 color-mix(in srgb, var(--edge) 80%, black),
    0 26px 30px -12px rgb(28 27 25 / 0.42),
    0 10px 16px -8px rgb(28 27 25 / 0.3);
  transform: translateY(var(--lift, 0px)) rotate(var(--r)) perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
  transition: transform 0.22s ease-out, box-shadow 0.3s ease;
  will-change: transform;
}
/* Glossy light from the top-left, like the cards above */
.cert-card::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background:
    radial-gradient(120% 70% at 12% -10%, rgb(255 255 255 / 0.7), transparent 60%),
    linear-gradient(115deg, transparent 55%, rgb(255 255 255 / 0.3) 70%, transparent 82%);
  pointer-events: none;
}
.cert-card:focus-visible { outline: 3px solid var(--color-accent); outline-offset: 6px; }

.cert-icon {
  position: relative;
  display: grid;
  width: 3.5rem;
  height: 3.5rem;
  place-items: center;
  border-radius: 1.1rem;
  color: var(--color-ink);
  background: linear-gradient(160deg, rgb(255 255 255 / 0.95), rgb(255 255 255 / 0.6));
  box-shadow:
    inset 0 1px 0 #fff,
    inset 0 -3px 5px rgb(0 0 0 / 0.1),
    0 4px 8px -2px rgb(28 27 25 / 0.3);
  transition: color 0.4s ease, box-shadow 0.4s ease;
}
.cert-title { margin-top: 0.9rem; font-size: 1.05rem; font-weight: 600; line-height: 1.2; letter-spacing: -0.02em; color: var(--color-ink); }
.cert-issuer { margin-top: 0.4rem; font-size: 0.875rem; color: rgb(28 27 25 / 0.75); }
.cert-year { margin-top: 0.7rem; font-size: 0.7rem; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: rgb(28 27 25 / 0.65); }

/* Smoke rising off the icon, as if it were smouldering */
.cert-smoke {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.cert-smoke i {
  position: absolute;
  left: var(--x);
  top: 6%;
  width: 34px;
  height: 34px;
  margin-left: -17px;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgb(58 53 49 / 0.85), rgb(58 53 49 / 0.35) 55%, rgb(58 53 49 / 0));
  filter: blur(3px);
  opacity: 0;
  scale: var(--s);
}
@media (hover: hover) {
  .cert-card:hover .cert-icon { color: var(--color-accent-ink); box-shadow: inset 0 1px 0 #fff, inset 0 -3px 5px rgb(0 0 0 / 0.1), 0 4px 8px -2px rgb(28 27 25 / 0.3), 0 0 22px 2px rgb(255 90 31 / 0.4); }
  .cert-card:hover .cert-smoke i { animation: cert-smoke 1700ms ease-out var(--d) infinite; }
}
.cert-card:focus-visible .cert-icon { color: var(--color-accent-ink); }
.cert-card:focus-visible .cert-smoke i { animation: cert-smoke 1700ms ease-out var(--d) infinite; }
@keyframes cert-smoke {
  0% { opacity: 0; transform: translate(0, 0) scale(0.5); }
  15% { opacity: 1; }
  100% { opacity: 0; transform: translate(var(--dx), -120px) scale(2.4); }
}

@media (hover: hover) {
  .cert-card:hover {
    --lift: -12px;
    z-index: 10;
    box-shadow:
      inset 0 2px 0 rgb(255 255 255 / 0.85),
      inset 0 -10px 16px -8px rgb(0 0 0 / 0.14),
      0 1px 0 var(--edge),
      0 2px 0 var(--edge),
      0 3px 0 var(--edge),
      0 4px 0 var(--edge),
      0 5px 0 var(--edge),
      0 6px 0 color-mix(in srgb, var(--edge) 80%, black),
      0 7px 0 color-mix(in srgb, var(--edge) 80%, black),
      0 40px 40px -14px rgb(28 27 25 / 0.45),
      0 14px 20px -8px rgb(28 27 25 / 0.3);
  }
}

@media (min-width: 640px) {
  .cert-title { font-size: 1.2rem; }
}

@media (min-width: 1024px) {
  .cert-card { position: absolute; width: 264px; height: 264px; min-height: 0; padding: 1.5rem; }
  .cert-icon { width: 4.5rem; height: 4.5rem; border-radius: 1.4rem; }
  .cert-icon :deep(svg) { width: 38px; height: 38px; }
  .cert-title { margin-top: 1.1rem; font-size: 1.4rem; }
  .cert-issuer { margin-top: 0.45rem; font-size: 1rem; }
  .cert-year { margin-top: 0.9rem; font-size: 0.75rem; }
  .cert-card:nth-child(1) { top: 0; left: 154px; --r: -3deg; z-index: 3; }
  .cert-card:nth-child(2) { top: 11px; left: 484px; --r: 3deg; z-index: 2; }
  .cert-card:nth-child(3) { top: 267px; left: 0; --r: -2deg; z-index: 4; }
  .cert-card:nth-child(4) { top: 278px; left: 297px; --r: 1deg; z-index: 5; }
  .cert-card:nth-child(5) { top: 272px; left: 594px; --r: 4deg; z-index: 1; }
  .cert-card:hover { --r: 0deg; }
}

@media (prefers-reduced-motion: reduce) {
  .cert-card { transition: none; transform: none !important; }
  .cert-smoke { display: none; }
}
</style>
