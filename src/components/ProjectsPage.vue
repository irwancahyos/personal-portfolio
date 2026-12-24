<script setup lang="ts">
import { ExternalLink, GitBranch } from '@lucide/vue'
import { onMounted, onUnmounted, ref } from 'vue'
import { projects } from '../data/projects'
import HopText from './HopText.vue'

// Slight tilt per card so the stack reads as loose, physical cards
const tilts = [-1.6, 1.3, -1, 1.5]
// Cards take turns sitting left, centre and right so earlier ones peek out from behind
const aligns = ['left', 'center', 'right', 'left-in'] as const

const list = ref<HTMLElement | null>(null)
let slots: HTMLElement[] = []
let cards: HTMLElement[] = []
let tops: number[] = []
let fits: number[] = []
let frame = 0
let reduced = false

// Seesaw: while the pointer is over a card it leans toward that spot, then settles back
type Rock = { rx: number; ry: number; targetX: number; targetY: number }
const ROCK = 8
let rocks: Rock[] = []
let heights: number[] = []
let rockFrame = 0

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))

// A pinned card must always fit in the window, whatever its height: shrink it just enough
function measure() {
  tops = slots.map((slot) => parseFloat(getComputedStyle(slot).top) || 0)
  heights = cards.map((card) => card.offsetHeight)
  fits = cards.map((card, index) => clamp((innerHeight - (tops[index] ?? 0) - 40) / card.offsetHeight, 0.55, 1))
  update()
}

// A card also sinks back a little as the next one slides over it
function update() {
  frame = 0
  const reach = innerHeight * 0.75
  cards.forEach((card, index) => {
    const next = slots[index + 1]
    const covered = !reduced && next ? 1 - clamp((next.getBoundingClientRect().top - (tops[index + 1] ?? 0)) / reach) : 0
    const rock = rocks[index]
    // Lean around the card's own centre, not its top edge (the transform origin)
    const half = (heights[index] ?? 0) / 2
    const lean = rock && (rock.rx || rock.ry)
      ? ` translateY(${half}px) perspective(1100px) rotateX(${rock.rx.toFixed(2)}deg) rotateY(${rock.ry.toFixed(2)}deg) translateY(${-half}px)`
      : ''
    card.style.transform = `rotate(var(--tilt)) scale(${((fits[index] ?? 1) * (1 - 0.045 * covered)).toFixed(4)})${lean}`
  })
}

function rockTick() {
  rockFrame = 0
  let moving = false
  for (const rock of rocks) {
    rock.rx += (rock.targetX - rock.rx) * 0.14
    rock.ry += (rock.targetY - rock.ry) * 0.14
    if (Math.abs(rock.targetX - rock.rx) < 0.02 && Math.abs(rock.targetY - rock.ry) < 0.02) {
      rock.rx = rock.targetX
      rock.ry = rock.targetY
    } else {
      moving = true
    }
  }
  update()
  if (moving) rockFrame = requestAnimationFrame(rockTick)
}

function cardMove(event: PointerEvent, index: number) {
  const rock = rocks[index]
  const card = cards[index]
  if (reduced || event.pointerType === 'touch' || !rock || !card) return
  const box = card.getBoundingClientRect()
  // The side under the pointer dips away, like pressing one end of a seesaw
  rock.targetY = ((event.clientX - box.left) / box.width - 0.5) * 2 * ROCK
  rock.targetX = (0.5 - (event.clientY - box.top) / box.height) * 2 * ROCK
  if (!rockFrame) rockFrame = requestAnimationFrame(rockTick)
}

function cardLeave(index: number) {
  const rock = rocks[index]
  if (!rock) return
  rock.targetX = 0
  rock.targetY = 0
  if (!rockFrame) rockFrame = requestAnimationFrame(rockTick)
}

// Product shot: follows the pointer on hover, and can be dragged sideways to turn it
let drag: { id: number; x: number; yaw: number; moved: boolean } | null = null
let suppressClick = false

function aim(el: HTMLElement, yaw: number, pitch: number, live: boolean) {
  el.classList.toggle('is-live', live)
  el.style.setProperty('--yaw', `${yaw.toFixed(2)}deg`)
  el.style.setProperty('--pitch', `${pitch.toFixed(2)}deg`)
}

function shotDown(event: PointerEvent) {
  const el = event.currentTarget as HTMLElement
  if (reduced || !el.classList.contains('is-cutout')) return
  suppressClick = false
  drag = { id: event.pointerId, x: event.clientX, yaw: parseFloat(el.style.getPropertyValue('--yaw')) || 0, moved: false }
  el.setPointerCapture(event.pointerId)
}

function shotMove(event: PointerEvent) {
  const el = event.currentTarget as HTMLElement
  if (reduced || !el.classList.contains('is-cutout')) return
  if (drag && drag.id === event.pointerId) {
    const dx = event.clientX - drag.x
    if (Math.abs(dx) > 4) drag.moved = true
    aim(el, clamp(drag.yaw + dx * 0.5, -60, 60), 0, true)
    return
  }
  if (event.pointerType === 'touch') return
  const box = el.getBoundingClientRect()
  aim(el, ((event.clientX - box.left) / box.width - 0.5) * 2 * 18, (0.5 - (event.clientY - box.top) / box.height) * 2 * 12, true)
}

function shotUp(event: PointerEvent) {
  const el = event.currentTarget as HTMLElement
  if (!drag || drag.id !== event.pointerId) return
  suppressClick = drag.moved
  drag = null
  aim(el, 0, 0, false)
}

function shotLeave(event: PointerEvent) {
  if (!drag) aim(event.currentTarget as HTMLElement, 0, 0, false)
}

// A drag that turned the image must not open the project link
function shotClick(event: MouseEvent) {
  if (!suppressClick) return
  suppressClick = false
  event.preventDefault()
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(update)
}

onMounted(() => {
  const root = list.value
  if (!root) return
  slots = [...root.querySelectorAll<HTMLElement>('.stack-slot')]
  cards = [...root.querySelectorAll<HTMLElement>('.stack-card')]
  rocks = cards.map(() => ({ rx: 0, ry: 0, targetX: 0, targetY: 0 }))
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  measure()
  window.addEventListener('resize', measure)
  if (!reduced) window.addEventListener('scroll', schedule, { passive: true })
})

onUnmounted(() => {
  cancelAnimationFrame(frame)
  cancelAnimationFrame(rockFrame)
  window.removeEventListener('scroll', schedule)
  window.removeEventListener('resize', measure)
})
</script>

<template>
  <section id="projects" aria-labelledby="projects-title" class="relative scroll-mt-14 px-6 py-24 sm:px-12 lg:px-16">
    <div class="mx-auto w-full max-w-6xl">
      <h2 id="projects-title" class="section-title">Personal Project</h2>

      <ul ref="list" class="stack-list mt-12 lg:mt-16" :style="{ gridTemplateRows: `repeat(${projects.length - 1}, 130svh) 100svh 30svh` }">
        <li
          v-for="(project, index) in projects"
          :key="project.id"
          class="stack-slot"
          :style="{ gridRow: `${index + 1} / -1` }"
        >
          <article
            class="stack-card"
            :class="[`theme-${project.theme}`, `align-${aligns[index % aligns.length]}`]"
            :style="{ '--tilt': `${tilts[index % tilts.length]}deg` }"
            @pointermove="cardMove($event, index)"
            @pointerleave="cardLeave(index)"
          >
            <div class="grid gap-5 lg:gap-6">
              <a
                :href="project.projectUrl"
                target="_blank"
                rel="noopener noreferrer"
                tabindex="-1"
                aria-hidden="true"
                class="stack-shot"
                :class="project.cutout ? ['is-cutout', { 'has-glow': project.imageGlow }] : 'overflow-hidden rounded-2xl'"
                :style="{ '--zoom': project.imageZoom, '--roll-base': project.imageRoll }"
                draggable="false"
                @pointerdown="shotDown"
                @pointermove="shotMove"
                @pointerup="shotUp"
                @pointercancel="shotUp"
                @pointerleave="shotLeave"
                @click="shotClick"
              >
                <img
                  :src="project.image"
                  alt=""
                  :width="project.imageSize?.[0] ?? 640"
                  :height="project.imageSize?.[1] ?? 682"
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                  class="h-full w-full"
                  :class="project.cutout ? 'object-contain' : 'object-cover object-top'"
                />
              </a>

              <div>
                <p class="stack-eyebrow text-sm font-semibold tracking-wide">{{ project.stack }}</p>
                <h3 class="stack-title mt-2 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">{{ project.title }}</h3>
                <p class="stack-text mt-3 max-w-xl text-base leading-7 lg:mt-4 lg:text-lg lg:leading-8">{{ project.description }}</p>

                <ul class="mt-4 flex flex-wrap gap-1.5 lg:mt-5 lg:gap-2" aria-label="Technologies">
                  <li v-for="tech in project.technologies" :key="tech" class="stack-chip rounded-md px-2.5 py-0.5 text-[11px] font-medium lg:px-3 lg:py-1 lg:text-xs">{{ tech }}</li>
                </ul>

                <div class="mt-5 flex flex-wrap items-center gap-x-7 gap-y-2 lg:mt-7">
                  <a
                    :href="project.projectUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="stack-link hop-trigger group inline-flex items-center gap-2 text-base font-medium focus-visible:outline-2 focus-visible:outline-current"
                    :aria-label="`${project.title}: view live project`"
                  >
                    <ExternalLink :size="18" :stroke-width="1.8" class="link-icon" aria-hidden="true" />
                    <HopText text="Live project" />
                  </a>
                  <a
                    v-if="project.githubUrl"
                    :href="project.githubUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="stack-link hop-trigger group inline-flex items-center gap-2 text-base font-medium focus-visible:outline-2 focus-visible:outline-current"
                    :aria-label="`${project.title}: view source code`"
                  >
                    <GitBranch :size="18" :stroke-width="1.8" class="link-icon" aria-hidden="true" />
                    <HopText text="Source code" />
                  </a>
                </div>
              </div>
            </div>
          </article>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
/*
 * One grid column. Card N starts in row N and spans to the very last row, so every card
 * has the same bottom edge: they all stay pinned together and are released at the same time.
 */
.stack-list {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}

.stack-slot {
  grid-column: 1;
  position: sticky;
  top: 4.5rem;
  align-self: start;
  /* Same height for every slot, whatever the card inside, so all of them are released together */
  height: calc(100svh - 7rem);
}

.stack-card {
  --tilt: 0deg;
  position: relative;
  isolation: isolate;
  width: 90%;
  padding: 1.5rem;
  border-radius: 1.75rem;
  background: linear-gradient(var(--g-angle, 135deg), var(--card-bg) 0%, var(--g-mid) var(--g-pos, 50%), var(--card-bg) 100%);
  color: var(--card-ink);
  /* No border: depth comes from a soft inner shade and layered drop shadows */
  box-shadow:
    inset 0 -10px 18px -8px rgb(0 0 0 / 0.22),
    0 44px 70px -24px rgb(28 27 25 / 0.6),
    0 14px 28px -12px rgb(28 27 25 / 0.4);
  transform: rotate(var(--tilt));
  transform-origin: 50% 0;
  will-change: transform;
}

/* Soft light from the top-left so the card reads as a rounded, glossy slab */
.stack-card::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: inherit;
  background:
    radial-gradient(120% 70% at 12% -10%, rgb(255 255 255 / 0.26), transparent 60%),
    linear-gradient(115deg, transparent 55%, rgb(255 255 255 / 0.08) 70%, transparent 82%);
  pointer-events: none;
}

.stack-card > * { position: relative; z-index: 3; }

.align-left { margin-right: auto; }
/* Same side as the first card, nudged in so the card beneath it still peeks out */
.align-left-in { margin-right: auto; margin-left: 7%; }
.align-center { margin-inline: auto; }
.align-right { margin-left: auto; }

.stack-title { color: var(--card-ink); }
.stack-text { color: var(--card-ink-2); }
.stack-eyebrow { color: var(--card-accent); }
.stack-chip {
  /* No outline: depth comes from a light top edge, a darker underside and a soft drop shadow */
  background:
    linear-gradient(180deg, rgb(255 255 255 / 0.26) 0%, rgb(255 255 255 / 0.08) 48%, rgb(0 0 0 / 0.14) 100%),
    var(--card-chip);
  color: var(--card-ink-2);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.4),
    inset 0 -2px 3px rgb(0 0 0 / 0.16),
    0 4px 7px -2px rgb(0 0 0 / 0.4),
    0 1px 2px rgb(0 0 0 / 0.28);
}
.stack-link { color: var(--card-ink); }
.link-icon { transition: color 0.2s; }
.stack-link:hover .link-icon,
.stack-link:focus-visible .link-icon { color: var(--hop-color); }
.stack-shot {
  display: block;
  /* Shrinks with the screen height so a whole card always fits in view */
  height: clamp(8rem, 100svh - 44rem, 12rem);
  background: #fff;
  box-shadow: 0 18px 36px -20px rgb(0 0 0 / 0.5);
}

/* Cut-out product shot: no frame, and the shadow follows the artwork so it looks like it floats above the card */
.stack-shot.is-cutout {
  background: none;
  box-shadow: none;
}
/* Bigger than the other shots: the PNG has a wide transparent margin, so it is also scaled up without clipping */
.stack-shot.is-cutout {
  position: relative;
  /* Full width of the card, so max-height can never shrink the box and leave it stuck to the left */
  width: 100%;
  justify-self: center;
  height: auto;
  aspect-ratio: 4 / 3;
  max-height: clamp(11rem, 100svh - 38rem, 20rem);
  cursor: grab;
  touch-action: pan-y;
  user-select: none;
  -webkit-user-drag: none;
  --zoom: 1.35;
}
.stack-shot.is-cutout:active { cursor: grabbing; }
/* Soft pool of shadow under the plate, like it hovers above the card */
.stack-shot.is-cutout::before {
  content: '';
  position: absolute;
  left: 24%;
  right: 20%;
  bottom: 2%;
  height: 16%;
  z-index: -1;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgb(0 0 0 / 0.6), transparent);
  filter: blur(10px);
  transform: rotate(-9deg);
}
/* A pale disc behind a dark product shot, so the dark device does not sink into the card */
.stack-shot.has-glow::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  height: 126%;
  aspect-ratio: 1;
  z-index: -1;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  /* Many small steps along an ease-out curve, so the light fades with no visible ring */
  background: radial-gradient(
    closest-side,
    rgb(110 140 255 / 0.725) 0%,
    rgb(110 140 255 / 0.681) 12%,
    rgb(110 140 255 / 0.594) 24%,
    rgb(110 140 255 / 0.478) 36%,
    rgb(110 140 255 / 0.362) 48%,
    rgb(110 140 255 / 0.246) 60%,
    rgb(110 140 255 / 0.145) 72%,
    rgb(110 140 255 / 0.065) 84%,
    rgb(110 140 255 / 0.017) 94%,
    transparent 100%
  );
  filter: blur(8px);
  pointer-events: none;
}
.is-cutout img {
  transform: perspective(900px) rotateX(var(--pitch, 0deg)) rotateY(var(--yaw, 0deg)) rotate(calc(var(--roll-base, 0) * var(--roll-k, 0.3) * 1deg)) scale(var(--zoom, 1));
  transition: transform 0.7s cubic-bezier(0.2, 0.9, 0.25, 1.1);
  will-change: transform;
  pointer-events: none;
  filter:
    drop-shadow(0 2px 3px rgb(0 0 0 / 0.3))
    drop-shadow(0 14px 14px rgb(0 0 0 / 0.35))
    drop-shadow(0 30px 28px rgb(0 0 0 / 0.4));
}

.theme-indigo {
  --card-bg: #1d1f57;
  --g-angle: 100deg; --g-pos: 42%; --g-mid: color-mix(in srgb, #1d1f57 88%, white);
  --card-ink: #f3f2ff; --card-ink-2: #c9cbf0;
  --card-chip: rgb(255 255 255 / 0.1); --card-accent: #ffb84d; --hop-color: #ffb84d;
}
.theme-amber {
  --card-bg: #cf5b14;
  --g-angle: 160deg; --g-pos: 36%; --g-mid: #e28041;
  --card-ink: #ffffff; --card-ink-2: #fff4ea;
  --card-chip: rgb(255 255 255 / 0.18); --card-accent: #fff0dc; --hop-color: #4a1800;
}
/* White on orange needs a little help: a faint warm shadow keeps thin text crisp on the lighter band */
.theme-amber .stack-title,
.theme-amber .stack-text,
.theme-amber .stack-eyebrow,
.theme-amber .stack-link { text-shadow: 0 1px 2px rgb(90 30 0 / 0.35); }
.theme-graphite {
  --card-bg: #474645;
  --g-angle: 90deg; --g-pos: 62%; --g-mid: color-mix(in srgb, #474645 90%, white);
  --card-ink: #ffffff; --card-ink-2: #e6e2dd;
  --card-chip: rgb(255 255 255 / 0.1); --card-accent: #ffc48a; --hop-color: #ffc48a;
}
.theme-orchid {
  --card-bg: #0e1d73;
  --g-angle: 128deg; --g-pos: 50%; --g-mid: color-mix(in srgb, #0e1d73 86%, white);
  --card-ink: #f1f3ff; --card-ink-2: #c3caf2;
  --card-chip: rgb(255 255 255 / 0.12); --card-accent: #ffcc4d; --hop-color: #ffcc4d;
}

/* While the pointer is on it the image follows immediately; letting go eases it back */
.stack-shot.is-cutout.is-live img { transition: transform 0.12s linear; }

@media (prefers-reduced-motion: reduce) {
  .is-cutout img { transition: none; }
}

@media (min-width: 640px) {
  .stack-card { width: 76%; padding: 2rem; }
  .stack-shot { height: clamp(9rem, 100svh - 42rem, 18rem); }
}

@media (min-width: 1024px) {
  .stack-slot { top: 5.5rem; height: calc(100svh - 8rem); }
  .stack-card { width: 58%; padding: 2rem; }
  .stack-shot { height: clamp(10rem, 100svh - 36rem, 22rem); }
  .stack-shot.is-cutout { height: clamp(12rem, 100svh - 32rem, 25rem); aspect-ratio: auto; max-height: none; --zoom: 1.45; --roll-k: 1; }
}

/* Short screens (phones with browser bars, small laptops): tighten the card so it fits in one view */
@media (max-height: 780px) {
  .stack-card { padding: 1.1rem; }
  .stack-card > div { gap: 0.8rem; }
  .stack-title { font-size: 1.55rem; margin-top: 0.25rem; }
  .stack-text { font-size: 0.9rem; line-height: 1.5; margin-top: 0.5rem; }
  .stack-chip { font-size: 10.5px; padding-block: 0.1rem; }
}
</style>
