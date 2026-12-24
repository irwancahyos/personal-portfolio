<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

// A rope tied across the full width. Either knot can be pulled with the pointer; the rope stretches like rubber
// and, once let go, springs back with a few wobbles until it rests again.
type V = { x: number; y: number }
type End = { off: V; vel: V; rest: V }

const SAG = 10 // how far the rope hangs at rest (px)
const PULL_LIMIT = 150 // the knot never follows the pointer further than this, however far it goes (rubber resistance)
const HIT = 18 // radius of the invisible grab area around a knot

const svg = ref<SVGSVGElement | null>(null)
const strand = ref<SVGPathElement | null>(null)
const twist = ref<SVGPathElement | null>(null)
const knots = ref<SVGGElement[]>([])
const width = ref(1000)

const ends: End[] = [
  { off: { x: 0, y: 0 }, vel: { x: 0, y: 0 }, rest: { x: 4, y: 5 } },
  { off: { x: 0, y: 0 }, vel: { x: 0, y: 0 }, rest: { x: 996, y: 5 } },
]
// The middle of the rope trails behind its ends on its own spring, so a yank makes the whole rope whip
const mid = { x: 500, y: 5 + SAG * 2, vx: 0, vy: 0 }

let dragging = -1
let raf = 0
let last = 0
let reduced = false
let observer: ResizeObserver | undefined

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

function goal(): V {
  const [a, b] = ends
  if (!a || !b) return { x: 0, y: 0 }
  const ax = a.rest.x + a.off.x
  const ay = a.rest.y + a.off.y
  const bx = b.rest.x + b.off.x
  const by = b.rest.y + b.off.y
  const len = Math.hypot(bx - ax, by - ay)
  const restLen = b.rest.x - a.rest.x
  // Pulled tight, the rope straightens
  const slack = clamp(1 - (len - restLen) / 160, 0.12, 1)
  return { x: (ax + bx) / 2, y: (ay + by) / 2 + SAG * 2 * slack }
}

function draw() {
  const [a, b] = ends
  if (!a || !b) return
  const d = `M${(a.rest.x + a.off.x).toFixed(1)} ${(a.rest.y + a.off.y).toFixed(1)} Q${mid.x.toFixed(1)} ${mid.y.toFixed(1)} ${(b.rest.x + b.off.x).toFixed(1)} ${(b.rest.y + b.off.y).toFixed(1)}`
  strand.value?.setAttribute('d', d)
  twist.value?.setAttribute('d', d)
  ends.forEach((end, i) => {
    knots.value[i]?.setAttribute('transform', `translate(${(end.rest.x + end.off.x).toFixed(1)} ${(end.rest.y + end.off.y).toFixed(1)})`)
  })
}

function tick(now: number) {
  const dt = clamp((now - last) / 16.667 || 1, 0.2, 2.5)
  last = now
  let moving = dragging >= 0

  ends.forEach((end, i) => {
    if (i === dragging) return
    // Damped spring back to rest: low damping, so it overshoots and wobbles
    end.vel.x += (-end.off.x * 0.14 - end.vel.x * 0.1) * dt
    end.vel.y += (-end.off.y * 0.14 - end.vel.y * 0.1) * dt
    end.off.x += end.vel.x * dt
    end.off.y += end.vel.y * dt
    if (Math.hypot(end.off.x, end.off.y) > 0.05 || Math.hypot(end.vel.x, end.vel.y) > 0.05) {
      moving = true
    } else {
      end.off.x = end.off.y = end.vel.x = end.vel.y = 0
    }
  })

  const g = goal()
  mid.vx += ((g.x - mid.x) * 0.12 - mid.vx * 0.12) * dt
  mid.vy += ((g.y - mid.y) * 0.12 - mid.vy * 0.12) * dt
  mid.x += mid.vx * dt
  mid.y += mid.vy * dt
  if (Math.abs(g.x - mid.x) + Math.abs(g.y - mid.y) > 0.05 || Math.abs(mid.vx) + Math.abs(mid.vy) > 0.05) moving = true

  draw()
  raf = moving ? requestAnimationFrame(tick) : 0
  if (!moving) {
    mid.x = g.x
    mid.y = g.y
    mid.vx = mid.vy = 0
    draw()
  }
}

function wake() {
  if (raf) return
  last = performance.now()
  raf = requestAnimationFrame(tick)
}

function measure() {
  const w = svg.value?.getBoundingClientRect().width
  if (!w) return
  width.value = w
  ends[1]!.rest.x = w - 4
  const g = goal()
  if (!raf) {
    mid.x = g.x
    mid.y = g.y
  }
  draw()
}

function down(event: PointerEvent, i: number) {
  event.preventDefault()
  ;(event.currentTarget as Element).setPointerCapture(event.pointerId)
  dragging = i
  const end = ends[i]
  if (end) end.vel.x = end.vel.y = 0
  wake()
}

function move(event: PointerEvent, i: number) {
  const end = ends[i]
  const box = svg.value?.getBoundingClientRect()
  if (dragging !== i || !end || !box) return
  const dx = event.clientX - box.left - end.rest.x
  const dy = event.clientY - box.top - end.rest.y
  const length = Math.hypot(dx, dy)
  if (!length) {
    end.off.x = end.off.y = 0
    return
  }
  // Rubber: follows the pointer closely at first, then resists more and more
  const eased = PULL_LIMIT * (1 - Math.exp(-length / PULL_LIMIT))
  end.off.x = (dx / length) * eased
  end.off.y = (dy / length) * eased
}

function up(i: number) {
  if (dragging !== i) return
  dragging = -1
  if (reduced) {
    ends.forEach((end) => {
      end.off.x = end.off.y = end.vel.x = end.vel.y = 0
    })
    const g = goal()
    mid.x = g.x
    mid.y = g.y
    draw()
    return
  }
  wake()
}

onMounted(() => {
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  measure()
  if (svg.value) {
    observer = new ResizeObserver(measure)
    observer.observe(svg.value)
  }
})

onUnmounted(() => {
  cancelAnimationFrame(raf)
  observer?.disconnect()
})
</script>

<template>
  <li class="rope" role="presentation" aria-hidden="true">
    <svg ref="svg" :viewBox="`0 0 ${width} 26`">
      <path ref="strand" class="rope-strand" d="M4 5 Q500 25 996 5" />
      <path ref="twist" class="rope-twist" d="M4 5 Q500 25 996 5" />
      <g
        v-for="i in 2"
        :key="i"
        :ref="(el) => { if (el) knots[i - 1] = el as SVGGElement }"
        class="rope-knot"
        @pointerdown="down($event, i - 1)"
        @pointermove="move($event, i - 1)"
        @pointerup="up(i - 1)"
        @pointercancel="up(i - 1)"
      >
        <circle :r="HIT" fill="transparent" />
        <circle r="6.5" class="rope-knot-body" />
        <circle cx="-2" cy="-2.2" r="2.2" fill="rgb(255 255 255 / 0.4)" />
      </g>
    </svg>
  </li>
</template>

<style scoped>
.rope {
  position: relative;
  z-index: 2;
  height: 26px;
  list-style: none;
  filter: drop-shadow(0 3px 2px rgb(28 27 25 / 0.25));
}
.rope svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.rope path { fill: none; stroke-linecap: round; pointer-events: none; }
.rope-strand { stroke: var(--color-ink-2); stroke-width: 3.5; }
/* Short light dashes across the strand read as the twist of a rope */
.rope-twist { stroke: rgb(255 255 255 / 0.4); stroke-width: 3.5; stroke-dasharray: 1.5 4.5; stroke-linecap: butt; }

.rope-knot { cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.rope-knot:active { cursor: grabbing; }
.rope-knot-body { fill: var(--color-ink-2); }
</style>
