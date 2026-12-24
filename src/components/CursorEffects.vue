<script setup lang="ts">
import { onMounted, onUnmounted, reactive, ref } from 'vue'

const particles = reactive<{ id: number; x: number; y: number }[]>([])
const gloss = reactive({ x: 50, y: 50 })
const glossAngle = ref('125deg')
const enabled =
  typeof matchMedia === 'function' &&
  matchMedia('(pointer: fine)').matches &&
  !matchMedia('(prefers-reduced-motion: reduce)').matches
let lastSpawn = 0
let nextParticleId = 0

function onMove(event: PointerEvent) {
  const now = performance.now()
  if (now - lastSpawn < 25) return
  lastSpawn = now
  const width = window.innerWidth
  const height = window.innerHeight
  gloss.x = 100 - (event.clientX / width) * 100
  gloss.y = 100 - (event.clientY / height) * 100
  glossAngle.value = `${Math.round(Math.atan2(event.clientY - height / 2, event.clientX - width / 2) * (180 / Math.PI) + 90)}deg`
  particles.push({ id: nextParticleId++, x: event.clientX, y: event.clientY })
  if (particles.length > 40) particles.shift()
}

function removeParticle(id: number) {
  const index = particles.findIndex((particle) => particle.id === id)
  if (index !== -1) particles.splice(index, 1)
}

onMounted(() => { if (enabled) window.addEventListener('pointermove', onMove, { passive: true }) })
onUnmounted(() => window.removeEventListener('pointermove', onMove))
</script>

<template>
  <template v-if="enabled">
    <div
      class="surface-gloss pointer-events-none fixed inset-0 -z-10"
      :style="{ '--gloss-x': `${gloss.x}%`, '--gloss-y': `${gloss.y}%`, '--gloss-angle': glossAngle }"
      aria-hidden="true"
    ></div>
    <div class="pointer-events-none fixed inset-0 z-50" aria-hidden="true">
      <span
        v-for="particle in particles"
        :key="particle.id"
        class="trail-bubble absolute"
        :style="{ left: `${particle.x}px`, top: `${particle.y}px` }"
        @animationend="removeParticle(particle.id)"
      ></span>
    </div>
  </template>
</template>

<style scoped>
@property --gloss-angle { syntax: '<angle>'; inherits: false; initial-value: 125deg; }
.surface-gloss {
  background-image:
    radial-gradient(60% 60% at var(--gloss-x) var(--gloss-y), rgb(255 255 255 / 55%), rgb(255 255 255 / 18%) 40%, transparent 70%),
    linear-gradient(var(--gloss-angle), transparent 30%, rgb(255 255 255 / 70%) 44%, rgb(255 90 31 / 6%) 52%, rgb(28 27 25 / 3%) 58%, transparent 66%);
  background-size: 140% 140%, 260% 260%;
  background-position: 0 0, var(--gloss-x) var(--gloss-y);
  transition: background-position 500ms ease-out, --gloss-angle 500ms ease-out;
}
.trail-bubble {
  width: 8px;
  height: 8px;
  margin: -4px 0 0 -4px;
  border-radius: 9999px;
  background: radial-gradient(circle at 30% 30%, #ffb08a, #ff5a1f 70%);
  animation: bubble-trail 650ms ease-out forwards;
  will-change: transform, opacity;
}
@keyframes bubble-trail {
  from { transform: translateY(0) scale(1); opacity: 0.8; }
  to { transform: translateY(-28px) scale(0.3); opacity: 0; }
}
</style>
