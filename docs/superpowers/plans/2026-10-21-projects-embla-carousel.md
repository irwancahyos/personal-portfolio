# Projects Embla Carousel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace custom Projects carousel state/physics with Embla Carousel Vue for natural looped drag, momentum, snap, arrows, and dots.

**Architecture:** `ProjectsPage.vue` uses `embla-carousel-vue` with one track containing all project records. The selected Embla snap drives active card styling and accessibility. CSS controls responsive slide basis; Embla owns dragging/looping.

**Tech Stack:** Vue 3, TypeScript, Tailwind CSS v4, Embla Carousel Vue, Lucide Vue.

## Global Constraints
- `loop: true`, `align: center`.
- Mobile basis 82%; desktop basis one-third.
- Remove all custom drag/pointer/timer state.
- Keep pricing-card content and four dummy records.
- Arrows, dots, live region, reduced motion required.

---

### Task 1: Install and initialize Embla
**Files:** Modify `package.json`, `package-lock.json`, `src/components/ProjectsPage.vue`.
- [ ] Run `npm install embla-carousel-vue`.
- [ ] Import `emblaCarouselVue`, `onMounted`, `onUnmounted`, and create:
```ts
const [emblaRef, emblaApi] = emblaCarouselVue({ loop: true, align: 'center' })
const activeIndex = ref(0)
function syncActive() { if (emblaApi.value) activeIndex.value = emblaApi.value.selectedScrollSnap() }
onMounted(() => emblaApi.value?.on('select', syncActive).on('reInit', syncActive))
onUnmounted(() => emblaApi.value?.off('select', syncActive).off('reInit', syncActive))
```
- [ ] Remove custom previous/next computed slots and all pointer drag state/functions.

### Task 2: Render Embla pricing slides
**Files:** Modify `src/components/ProjectsPage.vue`.
- [ ] Render official Embla structure: viewport ref, flex track, one slide per project.
- [ ] Slide basis: `basis-[82%] sm:basis-[70%] lg:basis-1/3` with compact padding.
- [ ] Render pricing card anatomy inside each slide.
- [ ] Bind active class when `index === activeIndex`; add Featured badge only active.

### Task 3: Controls and styles
**Files:** Modify `src/components/ProjectsPage.vue`.
- [ ] Previous/next buttons call `emblaApi?.scrollPrev()`/`scrollNext()`.
- [ ] Dot buttons call `emblaApi?.scrollTo(index)` and use `aria-current`.
- [ ] Add live region for active project title.
- [ ] Remove obsolete connected-base/mobile-stage CSS.
- [ ] Add subtle active-card lift/brightness, disabled under reduced motion.

### Task 4: Verification
- [ ] Run `npm run build`; expect exit 0.
- [ ] Desktop: 3 slides visible; drag, arrows, dots work.
- [ ] Mobile: 82% active card and side peek; momentum/snap natural.
- [ ] Loop through all four projects in both directions.
