<script setup lang="ts">
import { ArrowRight, X } from '@lucide/vue'
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'

const experiences = [
  {
    id: 'dealls',
    title: 'Front End Developer',
    company: 'Dealls',
    from: 'Feb 2026',
    to: 'Nov 2026',
    technologies: ['Jira', 'Next.js', 'React.js', 'Astro', 'TanStack Query', 'Postman'],
    responsibilities: [
      'Architected and optimized high-traffic Dealls.com modules with React.js and Next.js for thousands of concurrent users.',
      'Worked with FE/BE leads, managers, PMs, and UI/UX designers to turn complex requirements into scalable frontend features.',
      'Aligned Backend, QA, and Mobile teams for consistent API integration and high-fidelity experiences across platforms.',
      'Implemented real-time features and high-performance components while maintaining code quality and architectural consistency.',
    ],
  },
  {
    id: 'awbs-network',
    title: 'Front End Developer',
    company: 'AWBS Network',
    from: 'Nov 2025',
    to: 'Feb 2026',
    technologies: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Bootstrap', 'WebSockets'],
    responsibilities: [
      'Architected a high-performance internal AI platform with Next.js, TypeScript, Tailwind CSS, and Bootstrap.',
      'Engineered end-to-end features with WebSockets for real-time processing and AI-driven feedback loops.',
      'Collaborated with Backend, QA, System Analysts, and AI teams to integrate proprietary AI models into the frontend.',
      'Managed delivery through Jira while maintaining performance and code quality for confidential enterprise solutions.',
    ],
  },
  {
    id: 'sellerpintar',
    title: 'Front End Developer',
    company: 'PT Sellerpintar Digital Asia',
    from: 'Apr 2025',
    to: 'Oct 2025',
    technologies: ['Next.js', 'JavaScript', 'TypeScript', 'Tailwind CSS', 'SWR', 'Zustand', 'Zod'],
    responsibilities: [
      'Developed a customizable online-store platform with a real-time editor for colors, text, layout, and visual elements.',
      'Built frontend applications with Next.js, JavaScript, TypeScript, and Tailwind CSS.',
      'Integrated REST APIs with SWR for efficient data fetching and caching.',
      'Implemented state management with React Context and Zustand, plus forms with React Hook Form and Zod.',
      'Focused on scalable, reusable, and maintainable UI components.',
    ],
  },
  {
    id: 'zettabyte',
    title: 'Front End Developer',
    company: 'PT Zettabyte Pte Ltd',
    from: 'Jul 2023',
    to: 'Jan 2025',
    technologies: ['Jira', 'Playwright', 'Cypress', 'Angular', 'Angular Material', 'SCSS', 'Bootstrap', 'RxJS', 'GraphQL'],
    responsibilities: [
      'Developed responsive Angular UI following internal design guidelines to improve user experience.',
      'Proposed and implemented UI/UX improvements adopted into the production platform.',
      'Integrated GraphQL APIs to deliver real-time data based on user needs.',
    ],
  },
]

// Cards hang from threads: each card sways on its own, and every thread is a spring that lags behind its two cards
const root = ref<HTMLElement | null>(null)

type Rope = { x: number; y: number; vx: number; vy: number; ready: boolean }
type Lean = { rx: number; ry: number; tx: number; ty: number }

const RESTING_TILT = [-1, 1.2, 0.8, -1.1]
let cards: HTMLElement[] = []
let threads: SVGPathElement[] = []
let ropes: Rope[] = []
let leans: Lean[] = []
let reduced = false
let running = false
let raf = 0
let last = 0
let resizeObserver: ResizeObserver | undefined
let viewObserver: IntersectionObserver | undefined

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

type Box = { l: number; t: number; r: number; b: number }

// The card's true box right now (sway, tilt and hover lean included), relative to the thread layer
function boxOf(card: HTMLElement, origin: DOMRect): Box {
  const q = card.getBoundingClientRect()
  return { l: q.left - origin.left, t: q.top - origin.top, r: q.right - origin.left, b: q.bottom - origin.top }
}

function drawThreads(t: number, dt: number) {
  const layer = root.value
  if (!layer) return
  const origin = layer.getBoundingClientRect()
  // Ends sit this far inside the cards: the thread is drawn under them, so it always comes out of the edge,
  // whatever the outline or the current sway
  const TUCK = 36

  threads.forEach((path, index) => {
    const cardA = cards[index]
    const cardB = cards[index + 1]
    const rope = ropes[index]
    if (!cardA || !cardB || !rope) return
    const a = boxOf(cardA, origin)
    const b = boxOf(cardB, origin)

    // Next card wholly below: hang from the bottom edge to the top edge. Otherwise side to side.
    let from: Pt
    let to: Pt
    if (b.t > a.b - 8) {
      from = [(a.l + a.r) / 2, a.b - TUCK]
      to = [(b.l + b.r) / 2, b.t + TUCK]
    } else {
      const dir = b.l + b.r > a.l + a.r ? 1 : -1
      from = [dir > 0 ? a.r - TUCK : a.l + TUCK, a.t + (a.b - a.t) * 0.6]
      to = [dir > 0 ? b.l + TUCK : b.r - TUCK, b.t + (b.b - b.t) * 0.4]
    }

    const length = Math.hypot(to[0] - from[0], to[1] - from[1])
    const wind = reduced ? 0 : Math.sin(t * 0.9 + index * 1.9) * 7
    const goalX = (from[0] + to[0]) / 2 + wind
    const goalY = (from[1] + to[1]) / 2 + clamp(length * 0.22, 28, 110)

    if (!rope.ready || reduced) {
      rope.x = goalX
      rope.y = goalY
      rope.vx = 0
      rope.vy = 0
      rope.ready = true
    } else {
      // Damped spring: a card moving drags the middle of the thread, which then swings back
      rope.vx += ((goalX - rope.x) * 0.05 - rope.vx * 0.11) * dt
      rope.vy += ((goalY - rope.y) * 0.05 - rope.vy * 0.11) * dt
      rope.x += rope.vx * dt
      rope.y += rope.vy * dt
    }
    path.setAttribute('d', `M${fix(from[0])} ${fix(from[1])} Q${fix(rope.x)} ${fix(rope.y)} ${fix(to[0])} ${fix(to[1])}`)
  })
}

function frame(now: number) {
  const dt = clamp((now - last) / 16.667 || 1, 0.2, 2.5)
  last = now
  const t = now / 1000
  const sway = reduced ? 0 : 1

  cards.forEach((card, index) => {
    const pose = {
      dx: Math.sin(t * 0.55 + index * 2.1) * 6 * sway,
      dy: Math.sin(t * 0.75 + index * 1.3) * 7 * sway,
      rot: (RESTING_TILT[index % RESTING_TILT.length] ?? 0) + Math.sin(t * 0.62 + index * 1.7) * 1.3 * sway,
    }
    const lean = leans[index]
    if (lean) {
      lean.rx += (lean.tx - lean.rx) * 0.12 * dt
      lean.ry += (lean.ty - lean.ry) * 0.12 * dt
      card.style.transform = `translate(${pose.dx.toFixed(2)}px, ${pose.dy.toFixed(2)}px) rotate(${pose.rot.toFixed(2)}deg) perspective(900px) rotateX(${lean.rx.toFixed(2)}deg) rotateY(${lean.ry.toFixed(2)}deg)`
    }
  })

  drawThreads(t, dt)
  raf = running ? requestAnimationFrame(frame) : 0
}

function start() {
  if (running || reduced) return
  running = true
  last = performance.now()
  raf = requestAnimationFrame(frame)
}

function stop() {
  running = false
  cancelAnimationFrame(raf)
  raf = 0
}

function onMove(event: PointerEvent, index: number) {
  trackHammer(event)
  const lean = leans[index]
  const card = cards[index]
  if (reduced || event.pointerType === 'touch' || !lean || !card) return
  const box = card.getBoundingClientRect()
  lean.ty = ((event.clientX - box.left) / box.width - 0.5) * 2 * 7
  lean.tx = (0.5 - (event.clientY - box.top) / box.height) * 2 * 7
}

function onLeave(index: number) {
  if (!striking) hammerOn.value = false
  const lean = leans[index]
  if (!lean) return
  lean.tx = 0
  lean.ty = 0
}

// Card outline: a rectangle with straight edges, a round top-right and bottom-left corner, and two small
// points that stick out at the top-left and bottom-right. border-radius cannot draw that, so it is a path.
type Pt = [number, number]
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const at = (a: Pt, c: Pt, b: Pt, t: number): Pt => lerp(lerp(a, c, t), lerp(c, b, t), t)
const fix = (n: number) => n.toFixed(1)
const pt = (p: Pt) => `${fix(p[0])} ${fix(p[1])}`
// How far a point sticks out past the body. The CSS adds the same amount to the horizontal padding.
const TIP = 14

function outline(w: number, h: number, round: number) {
  const r = Math.min(round, h / 2.4, w / 4)
  const out = Math.min(TIP, w / 12)
  const drop = Math.min(30, h * 0.28) // how far down the slanted edge runs before the side goes straight
  const rounded = 0.1 // share of the point that is softened

  // Top-left point; the bottom-right one is the same shape turned half a turn
  const tip: Pt = [0, 0]
  const sideEnd: Pt = [out, drop]
  const sideCtl: Pt = [out, drop * 0.4]
  const slantStart = at(tip, sideCtl, sideEnd, rounded)
  const slantCtl = lerp(sideCtl, sideEnd, rounded)
  const top: Pt = [5, 0]
  const turn = (q: Pt): Pt => [w - q[0], h - q[1]]

  return [
    `M${pt(top)}`,
    `L${fix(w - out - r)} 0`,
    `A${fix(r)} ${fix(r)} 0 0 1 ${fix(w - out)} ${fix(r)}`,
    `L${pt(turn(sideEnd))}`,
    `Q${pt(turn(slantCtl))} ${pt(turn(slantStart))}`,
    `Q${pt(turn(tip))} ${pt(turn(top))}`,
    `L${fix(out + r)} ${fix(h)}`,
    `A${fix(r)} ${fix(r)} 0 0 1 ${fix(out)} ${fix(h - r)}`,
    `L${pt(sideEnd)}`,
    `Q${pt(slantCtl)} ${pt(slantStart)}`,
    `Q${pt(tip)} ${pt(top)}`,
    'Z',
  ].join(' ')
}

function shape(el: HTMLElement, round: number) {
  if (!el.offsetWidth || !el.offsetHeight) return
  el.style.clipPath = `path('${outline(el.offsetWidth, el.offsetHeight, round)}')`
}

function shapeCards() {
  cards.forEach((card) => shape(card, 26))
}

let panelObserver: ResizeObserver | undefined

// Hammer: hovering a card shows it, clicking swings it at the card, and the detail opens once the smoke has shown.
// The hit lands at 58% of the 700ms xp-swing keyframes (about 406ms); the smoke and the card's thump start then.
const OPEN_MS = 820
const STRIKE_MS = 1500
// Dust along the bottom edge: horizontal position (%), size, sideways drift (px) and extra delay (ms)
const puffs = [
  { x: 6, s: 0.8, dx: -34, d: 30 },
  { x: 20, s: 1.05, dx: -20, d: 0 },
  { x: 36, s: 0.9, dx: -8, d: 60 },
  { x: 52, s: 1.1, dx: 6, d: 15 },
  { x: 67, s: 0.85, dx: 14, d: 70 },
  { x: 81, s: 1.05, dx: 24, d: 10 },
  { x: 94, s: 0.8, dx: 36, d: 45 },
]
let striking = false
let strikeTimer = 0
let openTimer = 0

// The hammer replaces the mouse pointer over a card. Its head (about 35% / 32% of the image) sits on the pointer.
const hammer = ref<HTMLElement | null>(null)
const hammerOn = ref(false)
const swinging = ref(false)
const hoverPointer = typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches

function placeHammer(x: number, y: number) {
  hammer.value?.style.setProperty('--hx', `${x}px`)
  hammer.value?.style.setProperty('--hy', `${y}px`)
}

function trackHammer(event: PointerEvent) {
  if (reduced || !hoverPointer || event.pointerType === 'touch' || striking || shown.value) return
  placeHammer(event.clientX, event.clientY)
  hammerOn.value = true
}

// Scrolling moves the card away from a pointer that has not moved: put the hammer down until it does
function onScroll() {
  if (!striking) hammerOn.value = false
}

function strike(event: MouseEvent, index: number) {
  if (striking || shown.value) return
  if (reduced) {
    openDetail(index)
    return
  }
  const card = event.currentTarget as HTMLElement
  const item = card.closest<HTMLElement>('.xp-item')
  if (!item) return
  striking = true
  // Mouse: the hammer is already under the pointer. Touch and keyboard: bring it in at the tap, or at the card's middle.
  if (event.detail === 0) {
    const box = card.getBoundingClientRect()
    placeHammer(box.left + box.width / 2, box.top + box.height * 0.45)
  } else if (!hammerOn.value) {
    placeHammer(event.clientX, event.clientY)
  }
  hammerOn.value = true
  swinging.value = true
  item.classList.add('is-striking')
  openTimer = window.setTimeout(() => openDetail(index), OPEN_MS)
  strikeTimer = window.setTimeout(() => {
    item.classList.remove('is-striking')
    swinging.value = false
    hammerOn.value = false
    striking = false
  }, STRIKE_MS)
}

// Detail card: a native <dialog> gives focus trapping, Escape and an inert page behind it.
// It is opened first and faded in a moment later, and faded out before it is really closed, so both directions animate.
const EXIT_MS = 280
const dialog = ref<HTMLDialogElement | null>(null)
const panel = ref<HTMLElement | null>(null)
const selected = ref(-1)
const shown = ref(false)
const detail = computed(() => experiences[selected.value])
let opener: HTMLElement | null = null
let closeTimer = 0
let downOnBackdrop = false

function lockScroll(on: boolean) {
  const html = document.documentElement
  html.style.overflow = on ? 'hidden' : ''
  // Keep the layout from jumping sideways when the scrollbar disappears
  document.body.style.paddingRight = on ? `${innerWidth - html.clientWidth}px` : ''
}

async function openDetail(index: number) {
  const dlg = dialog.value
  if (!dlg || shown.value) return
  window.clearTimeout(closeTimer)
  hammerOn.value = false
  opener = cards[index] ?? null
  selected.value = index
  await nextTick()
  const box = panel.value
  if (!box) return
  lockScroll(true)
  if (!dlg.open) dlg.showModal()
  // The card grows out of the one that was clicked: aim the scale origin at its centre
  const from = opener?.getBoundingClientRect()
  const wrap = box.parentElement
  if (from && wrap) {
    const at = wrap.getBoundingClientRect()
    box.style.transformOrigin = `${from.left + from.width / 2 - at.left}px ${from.top + from.height / 2 - at.top}px`
  }
  shape(box, 30)
  panelObserver?.disconnect()
  panelObserver = new ResizeObserver(() => shape(box, 30))
  panelObserver.observe(box)
  // Flush the hidden state first, otherwise there is nothing to animate from
  void box.offsetWidth
  shown.value = true
}

function closeDetail() {
  const dlg = dialog.value
  if (!dlg?.open || !shown.value) return
  shown.value = false
  window.clearTimeout(closeTimer)
  closeTimer = window.setTimeout(() => dlg.close(), reduced ? 0 : EXIT_MS)
}

function onDialogClose() {
  lockScroll(false)
  shown.value = false
  opener?.focus({ preventScroll: true })
}

// Only a press that started on the dim area closes it, so dragging a text selection out of the card does not
function onDialogDown(event: PointerEvent) {
  downOnBackdrop = event.target === dialog.value
}
function onDialogClick(event: MouseEvent) {
  if (downOnBackdrop && event.target === dialog.value) closeDetail()
  downOnBackdrop = false
}

onMounted(() => {
  const el = root.value
  if (!el) return
  cards = [...el.querySelectorAll<HTMLElement>('.xp-card')]
  threads = [...el.querySelectorAll<SVGPathElement>('.xp-thread')]
  ropes = threads.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, ready: false }))
  leans = cards.map(() => ({ rx: 0, ry: 0, tx: 0, ty: 0 }))
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

  shapeCards()
  frame(performance.now())
  // Layout changes (resize, opening a card) must move the threads even when nothing is animating
  resizeObserver = new ResizeObserver(() => {
    shapeCards()
    if (!running) frame(performance.now())
  })
  resizeObserver.observe(el)
  viewObserver = new IntersectionObserver(([entry]) => (entry?.isIntersecting ? start() : stop()), { rootMargin: '120px' })
  viewObserver.observe(el)
  window.addEventListener('scroll', onScroll, { passive: true })
})

onUnmounted(() => {
  stop()
  window.clearTimeout(openTimer)
  window.clearTimeout(strikeTimer)
  window.clearTimeout(closeTimer)
  window.removeEventListener('scroll', onScroll)
  lockScroll(false)
  resizeObserver?.disconnect()
  panelObserver?.disconnect()
  viewObserver?.disconnect()
})
</script>

<template>
  <section id="experience" aria-labelledby="experience-title" class="scroll-mt-14 px-6 py-24 sm:px-12 lg:px-16">
    <div class="mx-auto max-w-6xl">
      <h2 id="experience-title" class="section-title">Experience</h2>

      <div ref="root" class="xp-wrap mt-12 lg:mt-16" :class="{ 'hammer-on': hammerOn }">
        <svg class="xp-threads" aria-hidden="true">
          <path v-for="n in experiences.length - 1" :key="n" class="xp-thread" />
        </svg>

        <ol class="xp-list">
          <li v-for="(experience, index) in experiences" :key="experience.id" class="xp-item">
            <div class="xp-body">
            <button
              type="button"
              class="xp-card"
              :class="`xp-theme-${index % 4}`"
              aria-haspopup="dialog"
              :aria-label="`${experience.company}, ${experience.title}, ${experience.from} to ${experience.to}. Show details`"
              @click="strike($event, index)"
              @pointermove="onMove($event, index)"
              @pointerleave="onLeave(index)"
            >
              <span class="xp-company">{{ experience.company }}</span>
              <span class="xp-role">{{ experience.title }}</span>
              <span class="xp-period">
                <span>{{ experience.from }}</span>
                <ArrowRight :size="15" :stroke-width="2" aria-hidden="true" />
                <span class="sr-only">to</span>
                <span>{{ experience.to }}</span>
              </span>
            </button>
            </div>
            <span class="xp-dust" aria-hidden="true">
              <i
                v-for="(puff, n) in puffs"
                :key="n"
                :style="{ '--x': `${puff.x}%`, '--s': puff.s, '--dx': `${puff.dx}px`, '--d': `${puff.d}ms` }"
              />
            </span>
          </li>
        </ol>
      </div>
    </div>

    <dialog
      ref="dialog"
      class="xp-dialog"
      :class="{ 'is-shown': shown }"
      aria-labelledby="xp-detail-title"
      @keydown.esc.prevent="closeDetail"
      @cancel.prevent="closeDetail"
      @close="onDialogClose"
      @pointerdown="onDialogDown"
      @click="onDialogClick"
    >
      <div v-if="detail" class="xp-panel-wrap">
      <div ref="panel" class="xp-panel" :class="`xp-theme-${selected % 4}`">
        <button type="button" class="xp-close" aria-label="Close details" @click="closeDetail">
          <X :size="18" :stroke-width="2" aria-hidden="true" />
        </button>

        <h3 id="xp-detail-title" class="xp-panel-company">{{ detail.company }}</h3>
        <p class="xp-role">{{ detail.title }}</p>
        <p class="xp-panel-period">
          <span>{{ detail.from }}</span>
          <ArrowRight :size="16" :stroke-width="2" aria-hidden="true" />
          <span class="sr-only">to</span>
          <span>{{ detail.to }}</span>
        </p>

        <h4 class="xp-panel-heading">What I did</h4>
        <ul class="xp-panel-list">
          <li v-for="responsibility in detail.responsibilities" :key="responsibility">{{ responsibility }}</li>
        </ul>

        <h4 class="xp-panel-heading">Tech stack</h4>
        <ul class="xp-panel-list xp-panel-stack" aria-label="Technologies">
          <li v-for="tech in detail.technologies" :key="tech">{{ tech }}</li>
        </ul>
      </div>
      </div>
    </dialog>

    <!-- The hammer is the pointer while it is over a card; it is fixed to the window and follows the mouse -->
    <div ref="hammer" class="xp-hammer" :class="{ 'is-on': hammerOn, 'is-swinging': swinging }" aria-hidden="true">
      <img src="/experience/palu.png" alt="" width="715" height="715" draggable="false" />
    </div>
  </section>
</template>

<style scoped>
.xp-wrap {
  position: relative;
  isolation: isolate;
}

/* Sits under the cards: a thread appears to come out from behind the card it hangs from */
.xp-threads {
  position: absolute;
  inset: 0;
  z-index: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}
.xp-thread {
  fill: none;
  stroke: var(--color-ink-2);
  stroke-width: 2;
  stroke-linecap: round;
  filter: drop-shadow(0 4px 3px rgb(28 27 25 / 0.28));
}

.xp-list {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  row-gap: 3.75rem;
}
.xp-item {
  position: relative;
  width: 92%;
}
.xp-body {
  /* The outline clips box-shadow, so the shadow is applied to what is left. Tight, not a long smear. */
  filter: drop-shadow(0 10px 8px rgb(28 27 25 / 0.26)) drop-shadow(0 2px 3px rgb(28 27 25 / 0.2));
}
/* clip-path also hides an outline, so keyboard focus is drawn as a ring around the shape */
.xp-body:has(.xp-card:focus-visible) {
  filter:
    drop-shadow(2px 0 0 var(--color-accent)) drop-shadow(-2px 0 0 var(--color-accent))
    drop-shadow(0 2px 0 var(--color-accent)) drop-shadow(0 -2px 0 var(--color-accent))
    drop-shadow(0 10px 8px rgb(28 27 25 / 0.26));
}
.xp-item:nth-child(even) { margin-left: auto; }

@media (min-width: 1024px) {
  .xp-list { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 6rem; row-gap: 4rem; }
  .xp-item { width: auto; }
  /* Right-hand cards sit lower, so the threads run diagonally from card to card */
  .xp-item:nth-child(even) { margin-left: 0; margin-top: 7rem; }
}

/* Hammer cursor: fixed to the window, its head on the pointer. The image swings around the end of its handle. */
.xp-hammer {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 60;
  width: 72px;
  height: 72px;
  opacity: 0;
  pointer-events: none;
  user-select: none;
  transform: translate(calc(var(--hx, 0px) - 35%), calc(var(--hy, 0px) - 32%));
  will-change: transform;
  transition: opacity 0.12s ease;
}
.xp-hammer.is-on { opacity: 1; }
.xp-hammer img {
  display: block;
  width: 100%;
  height: 100%;
  transform-origin: 82.5% 82.5%;
  transform: rotate(12deg);
  filter: drop-shadow(0 6px 4px rgb(28 27 25 / 0.3));
}
/* The real pointer is hidden while the hammer stands in for it */
.xp-wrap.hammer-on .xp-card { cursor: none; }

/* Wind up, hit at 57% (about 400ms: the thump and the smoke start then), bounce, settle */
.xp-hammer.is-swinging img { animation: xp-swing 700ms linear forwards; }
@keyframes xp-swing {
  0% { transform: rotate(12deg); animation-timing-function: ease-out; }
  38% { transform: rotate(54deg); animation-timing-function: cubic-bezier(0.6, 0, 1, 0.6); }
  57% { transform: rotate(-16deg); animation-timing-function: ease-out; }
  68% { transform: rotate(-6deg); animation-timing-function: ease-in-out; }
  100% { transform: rotate(12deg); }
}

/* The card takes the hit */
.xp-item.is-striking .xp-card { animation: xp-thump 320ms ease-out 400ms; }
@keyframes xp-thump {
  0% { translate: 0 0; scale: 1; }
  30% { translate: 0 5px; scale: 0.99 0.97; }
  100% { translate: 0 0; scale: 1; }
}

/* Smoke kicked up when the hammer lands: it starts at the bottom edge and rolls down and outwards, under the card */
.xp-dust {
  position: absolute;
  inset: auto 0 0;
  z-index: -1;
  height: 0;
  pointer-events: none;
}
.xp-dust i {
  position: absolute;
  top: -26px;
  left: var(--x);
  width: 88px;
  height: 64px;
  margin-left: -44px;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgb(150 140 128 / 0.7), rgb(150 140 128 / 0));
  filter: blur(5px);
  opacity: 0;
  scale: var(--s);
}
.xp-item.is-striking .xp-dust i { animation: xp-puff 1000ms cubic-bezier(0.2, 0.7, 0.3, 1) calc(400ms + var(--d)) both; }
@keyframes xp-puff {
  0% { opacity: 0; transform: translate(0, 0) scale(0.4); }
  20% { opacity: 0.95; }
  100% { opacity: 0; transform: translate(var(--dx), 46px) scale(1.9); }
}

/* The surface shared by a card and its detail panel: gradient, soft light, no border */
.xp-card,
.xp-panel {
  color: var(--x-ink);
  background: linear-gradient(var(--x-angle, 135deg), var(--x-bg) 0%, var(--x-mid) var(--x-pos, 50%), var(--x-bg) 100%);
}

.xp-card {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  padding: 1.5rem calc(1.5rem + 14px);
  border: 0;
  /* Outline is drawn by script (see outline()); this is the fallback until it runs */
  border-radius: 0 1.5rem 0 1.5rem;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transform-origin: 50% 50%;
  will-change: transform;
}
.xp-card::after {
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
.xp-card > * { position: relative; z-index: 3; display: block; }
.xp-card:focus-visible { outline: none; }
@media (min-width: 640px) {
  .xp-card { padding: 1.75rem calc(2rem + 14px); }
}

.xp-company { font-size: 1.6rem; font-weight: 600; letter-spacing: -0.03em; line-height: 1.15; color: var(--x-ink); }
@media (min-width: 640px) {
  .xp-company { font-size: 1.9rem; }
}
.xp-role { margin-top: 0.35rem; font-size: 1rem; color: var(--x-ink-2); }
.xp-card > .xp-period { display: flex; align-items: center; gap: 0.45rem; margin-top: 1.1rem; font-size: 0.875rem; color: var(--x-ink-2); opacity: 0.85; }

/* Detail card */
.xp-dialog {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 1rem;
  border: 0;
  background: rgb(20 19 17 / 0);
  overflow: hidden;
  transition: background-color 0.28s ease, backdrop-filter 0.28s ease;
}
.xp-dialog[open] { display: grid; place-items: center; }
.xp-dialog::backdrop { background: transparent; }
.xp-dialog.is-shown { background: rgb(20 19 17 / 0.5); backdrop-filter: blur(6px); }

.xp-panel-wrap {
  width: min(100%, 36rem);
  filter: drop-shadow(0 30px 30px rgb(0 0 0 / 0.4)) drop-shadow(0 6px 8px rgb(0 0 0 / 0.25));
}
.xp-panel {
  position: relative;
  width: 100%;
  max-height: calc(100svh - 2rem);
  padding: 1.75rem calc(1.75rem + 14px);
  overflow-y: auto;
  overscroll-behavior: contain;
  border-radius: 0 1.75rem 0 1.75rem;
  /* Leaving: quick and plain */
  opacity: 0;
  transform: translateY(12px) scale(0.84);
  transition: opacity 0.2s ease, transform 0.28s cubic-bezier(0.4, 0, 1, 1);
}
/* Arriving: a little spring at the end */
.xp-dialog.is-shown .xp-panel {
  opacity: 1;
  transform: none;
  transition: opacity 0.24s ease, transform 0.42s cubic-bezier(0.2, 0.9, 0.25, 1.08);
}
@media (min-width: 640px) {
  .xp-panel { padding: 2.25rem calc(2.25rem + 14px); }
}

.xp-close {
  position: absolute;
  top: 1rem;
  right: calc(1rem + 14px);
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border: 0;
  border-radius: 9999px;
  color: var(--x-ink);
  background: rgb(255 255 255 / 0.14);
  cursor: pointer;
  transition: background-color 0.2s;
}
.xp-close:hover { background: rgb(255 255 255 / 0.26); }
.xp-close:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }

.xp-panel-period { display: flex; align-items: center; gap: 0.5rem; margin-top: 0.2rem; font-size: 0.9rem; color: var(--x-accent); }
.xp-panel-company { padding-right: 3rem; font-size: 2rem; font-weight: 600; letter-spacing: -0.035em; line-height: 1.1; color: var(--x-ink); }
.xp-panel-heading { margin: 1.6rem 0 0.7rem; font-size: 1rem; font-weight: 600; color: var(--x-ink); }
.xp-panel-list {
  display: grid;
  gap: 0.55rem;
  padding-left: 1.1rem;
  list-style: disc;
  font-size: 0.95rem;
  line-height: 1.6;
  color: var(--x-ink-2);
}
/* Tech stack reads as a short two-column list on wider screens */
@media (min-width: 640px) {
  .xp-panel-stack { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 1.5rem; row-gap: 0.4rem; }
}

.xp-theme-0 {
  --x-bg: #1d1f57; --x-angle: 100deg; --x-pos: 42%; --x-mid: color-mix(in srgb, #1d1f57 88%, white);
  --x-ink: #f3f2ff; --x-ink-2: #c9cbf0; --x-accent: #ffb84d;
}
.xp-theme-1 {
  --x-bg: #ad3607; --x-angle: 160deg; --x-pos: 34%; --x-mid: color-mix(in srgb, #ad3607 90%, white);
  --x-ink: #ffffff; --x-ink-2: #fff1e6; --x-accent: #fff0dc;
}
.xp-theme-2 {
  --x-bg: #474645; --x-angle: 90deg; --x-pos: 62%; --x-mid: color-mix(in srgb, #474645 90%, white);
  --x-ink: #ffffff; --x-ink-2: #e6e2dd; --x-accent: #ffc48a;
}
.xp-theme-3 {
  --x-bg: #0e1d73; --x-angle: 128deg; --x-pos: 50%; --x-mid: color-mix(in srgb, #0e1d73 86%, white);
  --x-ink: #f1f3ff; --x-ink-2: #c3caf2; --x-accent: #ffcc4d;
}

@media (prefers-reduced-motion: reduce) {
  .xp-hammer,
  .xp-dust { display: none; }
  .xp-dialog,
  .xp-panel,
  .xp-dialog.is-shown .xp-panel,
  .xp-close { transition: none; }
}
</style>
