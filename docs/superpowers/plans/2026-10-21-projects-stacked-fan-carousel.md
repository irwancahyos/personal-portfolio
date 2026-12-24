# Projects Stacked Fan Carousel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the equal-width Projects carousel presentation with a responsive stacked fan whose cards follow Embla's live looped scroll position.

**Architecture:** Keep all projects as full-width Embla slides so Embla retains native dragging, velocity, snapping, loop transforms, arrows, and dots. Move each slide's inner card back toward the viewport center using a live relative snap position derived from `scrollProgress()`, `scrollSnapList()`, and loop-point corrections; CSS custom properties render the fan without reactive updates on every scroll frame.

**Tech Stack:** Vue 3.5, TypeScript 6, Tailwind CSS 4, Embla Carousel Vue 8.6, Lucide Vue, scoped CSS.

## Global Constraints

- Keep `embla-carousel-vue`; do not add another dependency or custom pointer-drag state.
- Keep `loop: true`, `align: 'center'`, and `skipSnaps: false`.
- Maintain at least five project records so desktop can display five real project surfaces.
- Desktop (`lg`, 1024px and above) shows the active card plus two cards on each side.
- Below `lg`, show only the active card and its immediate left/right neighbors.
- The active card alone shows full details and the `View project` action.
- Inactive visible cards center themselves when clicked; hidden cards cannot receive pointer or keyboard input.
- Preserve arrows, dots, `aria-current`, the polite live region, vertical touch scrolling, and reduced-motion support.
- Do not commit while the repository has unrelated uncommitted work unless the user explicitly asks.

## File Structure

- Modify: `src/components/ProjectsPage.vue` — owns project demo data, Embla integration, live fan transforms, card markup, responsive styling, controls, and accessibility.
- No new runtime files or dependencies. The fan math is used only by this component, so extracting a one-use abstraction would add indirection without reuse.

---

### Task 1: Add live loop-aware fan positioning

**Files:**
- Modify: `src/components/ProjectsPage.vue:1-31`

**Interfaces:**
- Consumes: `emblaRef` and `emblaApi` returned by `emblaCarouselVue()`.
- Produces: `updateFan(api)`, `handleSelect(api)`, `handleReInit(api)`, and CSS properties `--fan-x`, `--fan-y`, `--fan-rotate`, `--fan-scale`, `--fan-opacity` on `.project-card` elements.

- [ ] **Step 1: Record the current baseline**

Run:

```bash
npm run build
```

Expected: exit code `0`; the existing Three.js chunk-size warning may remain.

- [ ] **Step 2: Expand the demo records to five projects and remove checklist-only data assumptions**

Replace the current project array with typed records containing compact stack copy and a visual tone:

```ts
type Project = {
  id: string
  label: string
  title: string
  description: string
  stack: string
  tone: 'violet' | 'cyan' | 'emerald' | 'amber' | 'rose'
}

const projects: Project[] = [
  {
    id: 'one',
    label: 'Project 01',
    title: 'Placeholder Project One',
    description: 'Replace this with your first project summary and outcome.',
    stack: 'React · TypeScript · API',
    tone: 'violet',
  },
  {
    id: 'two',
    label: 'Project 02',
    title: 'Placeholder Project Two',
    description: 'Replace this with your second project summary and outcome.',
    stack: 'Next.js · Tailwind · Data',
    tone: 'cyan',
  },
  {
    id: 'three',
    label: 'Project 03',
    title: 'Placeholder Project Three',
    description: 'Replace this with your third project summary and outcome.',
    stack: 'Vue · GraphQL · UI',
    tone: 'emerald',
  },
  {
    id: 'four',
    label: 'Project 04',
    title: 'Placeholder Project Four',
    description: 'Fourth project used to verify cyclic rotation.',
    stack: 'Node.js · Docker · Cloud',
    tone: 'amber',
  },
  {
    id: 'five',
    label: 'Project 05',
    title: 'Placeholder Project Five',
    description: 'Fifth project used to complete the wide desktop fan.',
    stack: 'Realtime · Testing · UX',
    tone: 'rose',
  },
]
```

- [ ] **Step 3: Replace mount-only event setup with watched Embla lifecycle handlers**

Use the following event structure so initialization also works when the Vue wrapper exposes the API after component mount:

```ts
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import emblaCarouselVue from 'embla-carousel-vue'
import { onUnmounted, ref, watch } from 'vue'

const [emblaRef, emblaApi] = emblaCarouselVue({
  loop: true,
  align: 'center',
  skipSnaps: false,
})

type EmblaApi = NonNullable<typeof emblaApi.value>

const activeIndex = ref(0)

function syncActive(api: EmblaApi) {
  activeIndex.value = api.selectedScrollSnap()
}

function handleSelect(api: EmblaApi) {
  syncActive(api)
  updateFan(api)
}

function handleReInit(api: EmblaApi) {
  syncActive(api)
  updateFan(api)
}

function detachEmbla(api?: EmblaApi) {
  api
    ?.off('scroll', updateFan)
    .off('select', handleSelect)
    .off('reInit', handleReInit)
}

watch(emblaApi, (api, previousApi) => {
  detachEmbla(previousApi)
  if (!api) return

  syncActive(api)
  updateFan(api)
  api
    .on('scroll', updateFan)
    .on('select', handleSelect)
    .on('reInit', handleReInit)
})

onUnmounted(() => detachEmbla(emblaApi.value))
```

Keep navigation minimal:

```ts
function previous() { emblaApi.value?.scrollPrev() }
function next() { emblaApi.value?.scrollNext() }
function selectProject(index: number) { emblaApi.value?.scrollTo(index) }
```

- [ ] **Step 4: Implement continuous fan geometry with Embla loop corrections**

Add `updateFan` before the lifecycle handlers. This follows Embla's documented tween pattern: normalize snap distance, then adjust a looped slide when its loop point moves it across the carousel boundary.

```ts
function updateFan(api: EmblaApi) {
  const engine = api.internalEngine()
  const scrollProgress = api.scrollProgress()
  const scrollSnaps = api.scrollSnapList()
  const slides = api.slideNodes()
  const viewportWidth = api.rootNode().clientWidth
  const desktop = window.matchMedia('(min-width: 1024px)').matches
  const visibleLimit = desktop ? 2.55 : 1.49
  const fanGap = desktop
    ? Math.min(viewportWidth * 0.115, 128)
    : Math.min(viewportWidth * 0.42, 156)
  const snapStep = Math.abs((scrollSnaps[1] ?? 1) - (scrollSnaps[0] ?? 0)) || 1

  scrollSnaps.forEach((scrollSnap, snapIndex) => {
    let diffToTarget = scrollSnap - scrollProgress

    engine.slideRegistry[snapIndex].forEach((slideIndex) => {
      if (engine.options.loop) {
        engine.slideLooper.loopPoints.forEach((loopPoint) => {
          if (loopPoint.index !== slideIndex || loopPoint.target() === 0) return
          diffToTarget = loopPoint.target() < 0
            ? scrollSnap - (1 + scrollProgress)
            : scrollSnap + (1 - scrollProgress)
        })
      }

      const position = diffToTarget / snapStep
      const distance = Math.abs(position)
      const visible = distance <= visibleLimit
      const card = slides[slideIndex].querySelector<HTMLElement>('.project-card')
      const selectButton = slides[slideIndex].querySelector<HTMLButtonElement>('.project-card-select')

      if (!card) return

      card.style.setProperty('--fan-x', `${position * (fanGap - viewportWidth)}px`)
      card.style.setProperty('--fan-y', `${Math.min(distance, 2) * 12}px`)
      card.style.setProperty('--fan-rotate', `${Math.max(-18, Math.min(18, position * 9))}deg`)
      card.style.setProperty('--fan-scale', `${1 - Math.min(distance, 2) * 0.08}`)
      card.style.setProperty('--fan-opacity', `${visible ? 1 - Math.min(distance, 2) * 0.18 : 0}`)

      slides[slideIndex].style.zIndex = `${100 - Math.round(distance * 10)}`
      slides[slideIndex].setAttribute('aria-hidden', String(!visible))
      card.style.pointerEvents = visible ? 'auto' : 'none'
      if (selectButton) selectButton.tabIndex = visible ? 0 : -1
    })
  })
}
```

Do not add `requestAnimationFrame` throttling: only five cards receive simple style writes, so another scheduler adds state and latency without a measured need.

- [ ] **Step 5: Compile-check the Embla API usage**

Run:

```bash
npm run build
```

Expected: exit code `0`. If TypeScript rejects `internalEngine()` members, compare the installed `embla-carousel` 8.6 type definitions and use their exact member names; do not replace the live loop adjustment with selected-index-only animation.

---

### Task 2: Replace pricing cards with active-detail and compact-neighbor cards

**Files:**
- Modify: `src/components/ProjectsPage.vue:34-67`

**Interfaces:**
- Consumes: `projects`, `activeIndex`, `emblaRef`, `previous`, `next`, and `selectProject(index)` from Task 1.
- Produces: `.project-card`, `.project-card-select`, `.project-card-active`, and `.project-card-compact` elements consumed by `updateFan` and scoped CSS.

- [ ] **Step 1: Replace the carousel viewport and slide markup**

Use full-width Embla slides. The slide stays in Embla's normal track; only the inner card is visually pulled into the fan:

```vue
<div ref="emblaRef" class="embla mt-5 min-h-0 flex-1 overflow-hidden">
  <div class="embla-track flex h-full touch-pan-y">
    <div
      v-for="(project, index) in projects"
      :key="project.id"
      class="embla-slide relative min-w-0 shrink-0 basis-full"
    >
      <article
        class="project-card"
        :class="[
          `project-card-${project.tone}`,
          index === activeIndex ? 'project-card-active' : 'project-card-compact',
        ]"
      >
        <div class="project-art" aria-hidden="true"></div>

        <button
          v-if="index !== activeIndex"
          type="button"
          class="project-card-select"
          :aria-label="`Center ${project.title}`"
          @click="selectProject(index)"
        ></button>

        <div class="project-copy">
          <div class="flex items-center justify-between gap-3">
            <p class="eyebrow">{{ project.label }}</p>
            <span v-if="index === activeIndex" class="featured-badge">Featured</span>
          </div>

          <h1 class="project-title">{{ project.title }}</h1>
          <p v-if="index === activeIndex" class="project-description">
            {{ project.description }}
          </p>
          <p class="project-stack">{{ project.stack }}</p>

          <button
            v-if="index === activeIndex"
            type="button"
            class="project-action"
          >
            View project
          </button>
        </div>
      </article>
    </div>
  </div>
</div>
```

- [ ] **Step 2: Keep controls outside the overlapping stage**

Retain the existing arrow/dot/live-region structure below the viewport. Keep these exact accessibility bindings:

```vue
<div class="mt-4 flex shrink-0 items-center justify-center gap-4">
  <button type="button" class="carousel-arrow" aria-label="Previous project" @click="previous">
    <ChevronLeft :size="18" />
  </button>

  <nav class="flex items-center gap-2" aria-label="Select project">
    <button
      v-for="(project, index) in projects"
      :key="project.id"
      type="button"
      class="h-1.5 rounded-full transition"
      :class="index === activeIndex ? 'w-5 bg-violet-300' : 'w-1.5 bg-white/25'"
      :aria-label="`Show ${project.title}`"
      :aria-current="index === activeIndex ? 'true' : undefined"
      @click="selectProject(index)"
    ></button>
  </nav>

  <button type="button" class="carousel-arrow" aria-label="Next project" @click="next">
    <ChevronRight :size="18" />
  </button>
</div>
<p class="sr-only" aria-live="polite">Current project: {{ projects[activeIndex].title }}</p>
```

- [ ] **Step 3: Verify semantic interaction states**

In the rendered DOM, check:

- active card: one focusable `View project` button and no `.project-card-select`;
- each visible inactive card: one focusable `.project-card-select` overlay;
- each hidden card: `.project-card-select` has `tabindex="-1"` and its slide has `aria-hidden="true"`;
- there are no nested buttons.

- [ ] **Step 4: Compile-check the new template**

Run:

```bash
npm run build
```

Expected: exit code `0`, with no Vue template or TypeScript errors.

---

### Task 3: Add responsive wide-fan visual styling

**Files:**
- Modify: `src/components/ProjectsPage.vue:69-84`

**Interfaces:**
- Consumes: fan CSS properties written by `updateFan` and tone classes rendered by Task 2.
- Produces: five-surface desktop presentation, three-surface mobile presentation, active-detail hierarchy, and reduced-motion behavior.

- [ ] **Step 1: Replace the pricing-card CSS with the fan stage and card geometry**

Use the following core rules:

```css
.embla {
  min-height: 430px;
}

.embla-slide {
  pointer-events: none;
}

.project-card {
  --fan-x: 0px;
  --fan-y: 0px;
  --fan-rotate: 0deg;
  --fan-scale: 1;
  --fan-opacity: 1;
  position: absolute;
  top: 50%;
  left: 50%;
  width: min(76vw, 310px);
  aspect-ratio: 0.72;
  overflow: hidden;
  border: 1px solid rgb(255 255 255 / 0.13);
  border-radius: 1.25rem;
  background: #0d1421;
  color: #f8fafc;
  opacity: var(--fan-opacity);
  transform:
    translate3d(calc(-50% + var(--fan-x)), calc(-50% + var(--fan-y)), 0)
    rotate(var(--fan-rotate))
    scale(var(--fan-scale));
  transform-origin: 50% 115%;
  box-shadow: 0 24px 48px rgb(0 0 0 / 0.38);
  will-change: transform, opacity;
}

.project-card-active {
  border-color: rgb(196 181 253 / 0.52);
  box-shadow:
    0 30px 60px rgb(0 0 0 / 0.48),
    0 0 44px rgb(124 58 237 / 0.13);
}

.project-card-select {
  position: absolute;
  z-index: 3;
  inset: 0;
  width: 100%;
  cursor: pointer;
  border: 0;
  background: transparent;
}

.project-card-select:focus-visible {
  outline: 2px solid #c4b5fd;
  outline-offset: -4px;
}
```

At desktop width, use a slightly larger fixed card without changing the full-width Embla slide geometry:

```css
@media (min-width: 1024px) {
  .embla {
    min-height: 480px;
  }

  .project-card {
    width: clamp(230px, 23vw, 286px);
  }
}
```

- [ ] **Step 2: Add abstract artwork and restrained per-project tones**

Build the artwork from CSS rather than external assets:

```css
.project-art {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 72% 24%, var(--project-glow), transparent 34%),
    linear-gradient(145deg, var(--project-accent), transparent 48%);
}

.project-art::after {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgb(5 9 17 / 0.96), transparent 68%);
  content: '';
}

.project-card-violet { --project-accent: rgb(109 40 217 / 0.58); --project-glow: rgb(217 70 239 / 0.32); }
.project-card-cyan { --project-accent: rgb(8 145 178 / 0.5); --project-glow: rgb(59 130 246 / 0.3); }
.project-card-emerald { --project-accent: rgb(5 150 105 / 0.48); --project-glow: rgb(34 211 238 / 0.25); }
.project-card-amber { --project-accent: rgb(180 83 9 / 0.5); --project-glow: rgb(239 68 68 / 0.24); }
.project-card-rose { --project-accent: rgb(190 24 93 / 0.48); --project-glow: rgb(139 92 246 / 0.28); }
```

- [ ] **Step 3: Add active and compact content hierarchy**

```css
.project-copy {
  position: absolute;
  z-index: 2;
  right: 1.25rem;
  bottom: 1.25rem;
  left: 1.25rem;
}

.eyebrow {
  font-size: 0.625rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #cbd5e1;
}

.featured-badge {
  border-radius: 9999px;
  background: rgb(255 255 255 / 0.9);
  padding: 0.25rem 0.55rem;
  font-size: 0.625rem;
  font-weight: 700;
  color: #172033;
}

.project-title {
  margin-top: 0.85rem;
  font-size: 1.35rem;
  font-weight: 650;
  line-height: 1.15;
}

.project-description {
  margin-top: 0.75rem;
  font-size: 0.8rem;
  line-height: 1.5;
  color: #cbd5e1;
}

.project-stack {
  margin-top: 0.65rem;
  font-size: 0.7rem;
  color: #a78bfa;
}

.project-action {
  position: relative;
  z-index: 4;
  margin-top: 1rem;
  width: 100%;
  border-radius: 0.65rem;
  background: linear-gradient(90deg, #8b5cf6, #d946ef);
  padding: 0.65rem;
  font-size: 0.75rem;
  font-weight: 650;
  color: white;
}

.project-card-compact .project-copy {
  right: 1rem;
  bottom: 1rem;
  left: 1rem;
}

.project-card-compact .project-title {
  font-size: 1rem;
}
```

Keep the existing `.carousel-arrow` styles. Delete `.features-divider`, `.feature-list`, and the old pricing-card/action-active rules because the corresponding markup no longer exists.

- [ ] **Step 4: Preserve reduced-motion and focus behavior**

```css
@media (prefers-reduced-motion: reduce) {
  .project-card,
  .carousel-arrow,
  nav button {
    transition: none;
  }
}
```

Do not disable Embla itself: reduced motion removes decorative easing, not access to carousel states.

- [ ] **Step 5: Run the production build**

Run:

```bash
npm run build
```

Expected: exit code `0`; no new warnings beyond the existing large Three.js chunk warning.

---

### Task 4: Browser verification and final cleanup

**Files:**
- Inspect: `src/components/ProjectsPage.vue`
- Modify only if a check below exposes a concrete issue.

**Interfaces:**
- Consumes: the completed component from Tasks 1–3.
- Produces: verified responsive and accessible carousel behavior.

- [ ] **Step 1: Launch the app**

Run:

```bash
npm run dev -- --host 127.0.0.1
```

Open the Projects view in the browser.

- [ ] **Step 2: Verify desktop behavior at 1280px or wider**

Confirm all of the following:

1. Five real project surfaces are visible: active, `±1`, and `±2`.
2. The active card is upright, largest, and above all neighbors.
3. Side rotation points outward symmetrically.
4. Slow drag updates every card continuously before release.
5. Fast drag retains Embla momentum and snaps cleanly.
6. Repeated next navigation cycles `1 → 2 → 3 → 4 → 5 → 1` without a blank edge.
7. Repeated previous navigation cycles `1 → 5 → 4 → 3 → 2 → 1` without a blank edge.

- [ ] **Step 3: Verify mobile behavior around 390px**

Confirm:

1. Only active, previous, and next surfaces are visible.
2. Side cards appear as readable peeks and do not cover the active title/action.
3. Vertical touch/trackpad scrolling remains available.
4. Horizontal dragging, arrows, dots, and side-card clicks all center the expected project.

If only spacing needs adjustment, tune the two existing constants in `updateFan` (`fanGap` desktop/mobile) and card widths in CSS. Do not add a second layout branch or another carousel implementation.

- [ ] **Step 4: Verify keyboard and accessibility behavior**

Using Tab, Enter, and Space:

1. Reach previous/next arrows and every dot.
2. Reach visible inactive cards and center them.
3. Reach `View project` only on the active card.
4. Confirm hidden cards never receive focus.
5. Confirm the active dot changes `aria-current` and the live region text changes after selection.

- [ ] **Step 5: Verify reduced motion**

Enable `prefers-reduced-motion: reduce` in browser devtools. Confirm arrows, dots, side-card selection, drag, and loop still work, while decorative CSS transitions are absent.

- [ ] **Step 6: Run final checks and inspect the focused diff**

Run:

```bash
npm run build
git diff --check
git diff -- src/components/ProjectsPage.vue
```

Expected:

- build exits `0`;
- `git diff --check` prints nothing;
- the component diff contains no old checklist/pricing CSS, no custom pointer state, and no unrelated page changes.

Do not create a commit unless the user explicitly requests one, because the current main worktree contains unrelated modifications and untracked files.
