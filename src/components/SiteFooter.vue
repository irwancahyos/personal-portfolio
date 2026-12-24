<script setup lang="ts">
import { ArrowUp } from '@lucide/vue'
import { socials } from '../data/links'
import HopText from './HopText.vue'
</script>

<template>
  <footer class="px-6 sm:px-12 lg:px-16">
    <div class="mx-auto flex max-w-6xl items-center justify-between gap-6 border-t border-line py-8">
      <ul class="flex items-center gap-5" aria-label="Social links">
        <li v-for="social in socials" :key="social.label">
          <a :href="social.href" target="_blank" rel="noopener noreferrer" :aria-label="social.label" class="block text-ink transition-colors hover:text-accent-ink focus-visible:outline-2 focus-visible:outline-accent">
            <svg viewBox="0 0 24 24" class="h-7 w-7" fill="currentColor" aria-hidden="true"><path :d="social.path" /></svg>
          </a>
        </li>
      </ul>

      <a href="#home" class="hop-trigger group inline-flex items-center gap-2 text-base font-medium text-ink focus-visible:outline-2 focus-visible:outline-accent">
        <HopText text="Back to top" />
        <ArrowUp :size="18" :stroke-width="1.8" class="transition-[color,translate] group-hover:-translate-y-0.5 group-hover:text-accent-ink group-focus-visible:text-accent-ink" aria-hidden="true" />
      </a>
    </div>
  </footer>
</template>
