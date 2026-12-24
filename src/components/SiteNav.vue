<script setup lang="ts">
import { Menu, X } from '@lucide/vue'
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import HopText from './HopText.vue'

const links = [
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'certification', label: 'Certification' },
  { id: 'contact', label: 'Contact' },
]

const active = ref('')
const open = ref(false)
const root = ref<HTMLElement | null>(null)
const toggle = ref<HTMLButtonElement | null>(null)
let observer: IntersectionObserver | undefined

function close(returnFocus = false) {
  if (!open.value) return
  open.value = false
  if (returnFocus) nextTick(() => toggle.value?.focus())
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close(true)
}

function onPointerdown(event: PointerEvent) {
  if (open.value && root.value && !root.value.contains(event.target as Node)) close()
}

const desktop = typeof matchMedia === 'function' ? matchMedia('(min-width: 1024px)') : undefined
function onBreakpoint() {
  if (desktop?.matches) close()
}

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) active.value = entry.target.id === 'home' ? '' : entry.target.id
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  )
  for (const id of ['home', ...links.map((link) => link.id)]) {
    const element = document.getElementById(id)
    if (element) observer.observe(element)
  }
  document.addEventListener('keydown', onKeydown)
  document.addEventListener('pointerdown', onPointerdown)
  desktop?.addEventListener('change', onBreakpoint)
})

onUnmounted(() => {
  observer?.disconnect()
  document.removeEventListener('keydown', onKeydown)
  document.removeEventListener('pointerdown', onPointerdown)
  desktop?.removeEventListener('change', onBreakpoint)
})
</script>

<template>
  <header ref="root" class="absolute inset-x-0 top-0 z-40">
    <div class="px-6 sm:px-12 lg:px-16">
      <nav aria-label="Sections" class="relative mx-auto flex h-24 max-w-6xl items-center justify-between gap-8 pt-4">
        <a href="#home" class="nav-logo shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent" aria-label="Irwan Cahyo Saputro, back to top" @click="close()">
          <img src="/logo-mark.png" alt="" width="672" height="592" class="h-11 w-auto sm:h-12" draggable="false" />
        </a>

        <ul class="hidden min-w-0 flex-1 items-center justify-end gap-4 lg:flex">
          <li v-for="link in links" :key="link.id">
            <a
              :href="`#${link.id}`"
              class="hop-trigger block rounded-full px-3 py-2 text-lg font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-accent"
              :class="active === link.id ? 'text-accent-ink' : 'text-ink'"
              :aria-current="active === link.id ? 'location' : undefined"
            ><HopText :text="link.label" /></a>
          </li>
        </ul>

        <button
          ref="toggle"
          type="button"
          class="-mr-2 grid h-11 w-11 place-items-center rounded-full text-ink transition-colors hover:text-accent-ink focus-visible:outline-2 focus-visible:outline-accent lg:hidden"
          :aria-expanded="open"
          aria-controls="mobile-menu"
          :aria-label="open ? 'Close menu' : 'Open menu'"
          @click="open = !open"
        >
          <X v-if="open" :size="26" :stroke-width="1.8" aria-hidden="true" />
          <Menu v-else :size="26" :stroke-width="1.8" aria-hidden="true" />
        </button>

        <Transition name="menu">
          <ul v-if="open" id="mobile-menu" class="absolute inset-x-0 top-[5.25rem] rounded-2xl bg-paper p-3 shadow-[0_18px_50px_-18px_rgb(28_27_25/0.35)] lg:hidden">
            <li v-for="link in links" :key="link.id">
              <a
                :href="`#${link.id}`"
                class="hop-trigger block rounded-xl px-4 py-3 text-xl font-medium focus-visible:outline-2 focus-visible:outline-accent"
                :class="active === link.id ? 'text-accent-ink' : 'text-ink'"
                :aria-current="active === link.id ? 'location' : undefined"
                @click="close()"
              ><HopText :text="link.label" /></a>
            </li>
          </ul>
        </Transition>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.nav-logo img { transition: rotate 0.35s cubic-bezier(0.2, 0.9, 0.25, 1.4), scale 0.35s cubic-bezier(0.2, 0.9, 0.25, 1.4); }
@media (hover: hover) {
  .nav-logo:hover img { rotate: -8deg; scale: 1.08; }
}
.menu-enter-active,
.menu-leave-active {
  transition: opacity 160ms ease, transform 160ms ease;
}
.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
@media (prefers-reduced-motion: reduce) {
  .nav-logo img { transition: none; }
  .menu-enter-active,
  .menu-leave-active {
    transition: none;
  }
}
</style>
