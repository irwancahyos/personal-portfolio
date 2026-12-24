<script setup lang="ts">
import { Download } from '@lucide/vue'
import { ref } from 'vue'
import { links, socials } from '../data/links'
import HopText from './HopText.vue'

const photo = ref<HTMLImageElement | null>(null)
const canTilt = typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches

function pressPhoto(event: PointerEvent) {
  const el = photo.value
  if (!el || !canTilt) return
  const rect = el.getBoundingClientRect()
  const x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2))
  const y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2))
  el.style.transition = 'transform 180ms ease-out'
  el.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translate(${(-x * 6).toFixed(1)}px, ${(-y * 6).toFixed(1)}px) scale(1.015)`
}

function releasePhoto() {
  const el = photo.value
  if (!el) return
  el.style.transition = 'transform 700ms cubic-bezier(0.22, 1.4, 0.36, 1)'
  el.style.transform = ''
}
</script>

<template>
  <section id="home" aria-label="Profile" class="px-6 sm:px-12 lg:px-16">
    <div class="mx-auto flex min-h-svh max-w-6xl items-center pt-24 pb-16">
      <div class="w-full lg:basis-3/5">
        <p class="text-3xl font-bold tracking-[0.12em] text-accent-ink sm:text-4xl">I'm</p>
        <h1 class="mt-1 text-5xl font-semibold tracking-[-0.055em] text-ink sm:text-6xl lg:text-8xl">Irwan Cahyo Saputro</h1>
        <p class="mt-8 max-w-xl text-lg leading-8 text-ink-2 sm:text-xl sm:leading-9">I'm a front-end developer who creates smooth, visually engaging web experiences. I turn ideas into responsive interfaces that are clear, fast, and easy to use while continually learning and solving real problems.</p>
        <ul class="mt-10 flex items-center gap-5" aria-label="Social links">
          <li v-for="social in socials" :key="social.label">
            <a :href="social.href" target="_blank" rel="noopener noreferrer" :aria-label="social.label" class="block text-ink transition-colors hover:text-accent-ink focus-visible:outline-2 focus-visible:outline-accent">
              <svg viewBox="0 0 24 24" class="h-7 w-7" fill="currentColor" aria-hidden="true"><path :d="social.path" /></svg>
            </a>
          </li>
          <li>
            <a :href="links.cv" :download="links.cvFileName" class="hop-trigger group inline-flex items-center gap-2 text-base font-medium text-ink focus-visible:outline-2 focus-visible:outline-accent">
              <Download :size="18" :stroke-width="1.8" class="transition-colors group-hover:text-accent-ink group-focus-visible:text-accent-ink" aria-hidden="true" />
              <HopText text="Download CV" />
            </a>
          </li>
        </ul>
      </div>
      <div class="hidden lg:flex lg:basis-2/5 lg:items-center lg:justify-center">
        <img
          ref="photo"
          src="/profile/profile-new.webp"
          alt="Portrait of Irwan Cahyo Saputro"
          width="1024"
          height="1024"
          class="w-full max-w-[30rem] object-contain mix-blend-multiply will-change-transform"
          decoding="async"
          @pointermove="pressPhoto"
          @pointerleave="releasePhoto"
        />
      </div>
    </div>
  </section>
</template>
