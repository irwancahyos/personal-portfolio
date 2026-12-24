<script setup lang="ts">
import { ArrowRight } from '@lucide/vue'

const universityUrl = 'https://www.uny.ac.id/'
</script>

<template>
  <section id="education" aria-labelledby="education-title" class="relative scroll-mt-14 overflow-hidden px-6 py-24 sm:px-12 lg:px-16">
    <img
      src="/education/graduation-new.png"
      alt=""
      aria-hidden="true"
      class="education-backdrop pointer-events-none absolute inset-x-0 bottom-0 h-auto w-full opacity-10"
    />

    <div class="relative z-10 mx-auto w-full max-w-6xl lg:min-h-[560px] lg:pr-[44%]">
      <div>
        <h2 id="education-title" class="section-title">Education</h2>
        <h3 class="mt-8 text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">Yogyakarta State University</h3>
        <p class="mt-2 text-lg text-ink-2">Bachelor of Sport Science</p>
        <p class="mt-1 flex items-center gap-2 text-sm font-semibold tracking-[0.14em] text-ink-3 uppercase">
          <span>2016</span>
          <ArrowRight :size="16" :stroke-width="2.2" aria-hidden="true" />
          <span class="sr-only">to</span>
          <span>2020</span>
          <span aria-hidden="true">·</span>
          <span>GPA 3.49</span>
        </p>
        <ul class="mt-8 max-w-xl space-y-3 text-base leading-7 text-ink-2">
          <li>Studied professional football coaching science, athlete anatomy, and performance-focused training methods.</li>
          <li>Assisted national coaching license events by analyzing training programs and serving as a demonstration model.</li>
          <li>Completed a thesis on portable wheels for easy transfer of football goals.</li>
        </ul>
      </div>

      <!-- The campus floats gently; clicking it opens the university website -->
      <a
        :href="universityUrl"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Yogyakarta State University website (opens in a new tab)"
        class="uny-link mx-auto mt-12 block w-full max-w-md focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-accent lg:absolute lg:top-1/2 lg:right-0 lg:z-20 lg:mt-0 lg:w-[42vw] lg:max-w-[680px] lg:-translate-y-1/2"
      >
        <img
          src="/education/uny.png"
          alt=""
          width="531"
          height="398"
          draggable="false"
          class="uny-image h-auto w-full"
        />
      </a>
    </div>
  </section>
</template>

<style scoped>
.uny-image {
  transform-origin: 50% 80%;
  filter: drop-shadow(0 26px 22px rgb(28 27 25 / 0.28)) drop-shadow(0 6px 6px rgb(28 27 25 / 0.18));
  animation: uny-float 6s ease-in-out infinite;
  transition: scale 0.45s cubic-bezier(0.2, 0.9, 0.25, 1.15), rotate 0.45s cubic-bezier(0.2, 0.9, 0.25, 1.15), filter 0.45s ease;
}
@media (hover: hover) {
  .uny-link:hover .uny-image {
    scale: 1.05;
    rotate: -1.5deg;
    filter: drop-shadow(0 36px 28px rgb(28 27 25 / 0.32)) drop-shadow(0 8px 8px rgb(28 27 25 / 0.2));
  }
}
.uny-link:active .uny-image { scale: 0.98; }
@keyframes uny-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-14px); }
}
@media (prefers-reduced-motion: reduce) {
  .uny-image { animation: none; transition: none; }
}

.education-backdrop {
  -webkit-mask-image: linear-gradient(to bottom, transparent, #000 35%, #000 70%, transparent);
  mask-image: linear-gradient(to bottom, transparent, #000 35%, #000 70%, transparent);
}
</style>
