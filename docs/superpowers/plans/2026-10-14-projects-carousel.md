# Projects Three-Slot Carousel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current Projects desktop composition and mobile carousel with one cyclic three-slot carousel that always renders previous, active, and next projects.

**Architecture:** `ProjectsPage.vue` keeps one `activeIndex` and derives `previousProject`, `activeProject`, and `nextProject` from the project array using modulo indexing. The desktop and mobile layouts share these three derived records: one connected two-slot base for previous/next and one featured active card overlaying their seam. Pointer swipe rotates the index cyclically; CSS handles slot movement and reduced-motion behavior.

**Tech Stack:** Vue 3 Composition API, TypeScript, Tailwind CSS v4, scoped CSS, Lucide Vue.

## Global Constraints

- Render only three project surfaces regardless of project count: previous, active, next.
- Carousel loops continuously in both directions.
- Desktop uses one connected base container with previous/next slots and a featured active overlay at the seam.
- Mobile uses the same three-slot model with active center and partial side previews.
- No carousel dependency or new package.
- Preserve existing project data shape and shell navigation.

---

### Task 1: Cyclic project slot state

**Files:**
- Modify: `src/components/ProjectsPage.vue`

**Interfaces:**
- Consumes: local `projects` array with `{ id, label, title, description, technologies }`.
- Produces: `previousProject`, `activeProject`, `nextProject`, `activeIndex`, `rotateProjects(direction)`.

- [ ] **Step 1: Replace index-offset rendering with three computed slots**

Add:
```ts
const activeProject = computed(() => projects[activeIndex.value])
const previousProject = computed(() => projects[(activeIndex.value - 1 + projects.length) % projects.length])
const nextProject = computed(() => projects[(activeIndex.value + 1) % projects.length])

function rotateProjects(direction: 1 | -1) {
  activeIndex.value = (activeIndex.value + direction + projects.length) % projects.length
}
```

Delete `circularOffset` and update `endSwipe` to call:
```ts
rotateProjects(deltaX < 0 ? 1 : -1)
```

- [ ] **Step 2: Add a temporary fourth record for manual cyclic verification**

Use a fourth local record during verification:
```ts
{ id: 'four', label: 'Project 04', title: 'Placeholder Project Four', description: 'Fourth project used to verify cyclic slot rotation.', technologies: ['Node.js', 'Docker', 'Cloud'] }
```

After verification, keep the record as dummy content so future rotation remains demonstrable.

- [ ] **Step 3: Run the type/build check**

Run:
```bash
npm run build
```

Expected: exit 0, no Vue/TypeScript errors.

### Task 2: Shared three-slot project markup

**Files:**
- Modify: `src/components/ProjectsPage.vue`

**Interfaces:**
- Consumes: computed previous/active/next records from Task 1.
- Produces: semantic previous/base, featured, and next/base project surfaces.

- [ ] **Step 1: Create one reusable card content block per slot**

Render exactly three surfaces in both responsive layouts:
```vue
<article class="project-side project-side-left">
  <!-- previousProject label/title/check-list/action -->
</article>
<article class="project-featured">
  <!-- activeProject label/title/check-list/action -->
</article>
<article class="project-side project-side-right">
  <!-- nextProject label/title/check-list/action -->
</article>
```

Each checklist contains the project description followed by technologies and uses the existing `Check` icon.

- [ ] **Step 2: Add a polite active-title announcement**

```vue
<p class="sr-only" aria-live="polite">Current project: {{ activeProject.title }}</p>
```

- [ ] **Step 3: Remove all old `v-for` card surfaces**

Delete desktop and mobile card loops so hidden records are not mounted as card elements.

### Task 3: Desktop connected-base composition

**Files:**
- Modify: `src/components/ProjectsPage.vue`

**Interfaces:**
- Consumes: three static slot classes from Task 2.
- Produces: connected base and center overlay at `lg`.

- [ ] **Step 1: Build the desktop stage**

```vue
<div class="projects-desktop-stage hidden lg:block">
  <div class="projects-base">
    <article class="project-side project-side-left">...</article>
    <article class="project-side project-side-right">...</article>
  </div>
  <article class="project-featured">...</article>
</div>
```

- [ ] **Step 2: Add desktop stage CSS**

```css
.projects-desktop-stage {
  position: relative;
  width: min(100%, 860px);
  height: 420px;
  margin: 4rem auto 0;
}
.projects-base {
  position: absolute;
  inset: 48px 0 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
}
.project-side {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 2.5rem;
  border: 1px solid rgb(255 255 255 / 0.1);
  background: rgb(255 255 255 / 0.04);
  color: #f8fafc;
}
.project-side-left { border-radius: 1.25rem 0 0 1.25rem; }
.project-side-right { border-radius: 0 1.25rem 1.25rem 0; }
.project-featured {
  position: absolute;
  top: 0;
  left: 50%;
  z-index: 10;
  display: flex;
  width: 300px;
  height: 380px;
  transform: translateX(-50%);
  flex-direction: column;
  padding: 2.5rem;
  border-radius: 1.25rem;
  background: linear-gradient(145deg, #3b82f6, #7c3aed);
  box-shadow: 0 24px 48px rgb(76 29 149 / 0.32);
  color: white;
}
```

- [ ] **Step 3: Verify desktop composition**

At ≥1024px confirm:
- side slots touch at the seam;
- active card covers the seam;
- active is modestly raised by starting 48px above base slots;
- no external board/background is visible.

### Task 4: Mobile cyclic three-slot carousel

**Files:**
- Modify: `src/components/ProjectsPage.vue`

**Interfaces:**
- Consumes: same previous/active/next records and `rotateProjects`.
- Produces: cyclic center/side-preview mobile experience.

- [ ] **Step 1: Build a fixed three-slot mobile stage**

```vue
<div class="projects-mobile-stage lg:hidden" @pointerdown="startSwipe" @pointerup="endSwipe">
  <article class="mobile-project mobile-project-left">...</article>
  <article class="mobile-project mobile-project-active">...</article>
  <article class="mobile-project mobile-project-right">...</article>
</div>
```

- [ ] **Step 2: Add mobile slot CSS**

```css
.projects-mobile-stage {
  position: relative;
  min-height: 0;
  flex: 1;
  overflow: hidden;
}
.mobile-project {
  position: absolute;
  inset-block: 0.25rem;
  left: 50%;
  width: 76%;
  transform: translateX(-50%);
  transition: transform 300ms ease, opacity 300ms ease;
}
.mobile-project-active { z-index: 10; opacity: 1; }
.mobile-project-left { transform: translateX(-112%) scale(0.9) translateY(1rem); opacity: 0.45; }
.mobile-project-right { transform: translateX(12%) scale(0.9) translateY(1rem); opacity: 0.45; }
```

- [ ] **Step 3: Keep dot indicators index-based**

Render one dot per total project; `activeIndex` determines the highlighted dot.

- [ ] **Step 4: Verify cyclic behavior**

Swipe forward/backward through all four dummy projects at least twice. Expected: previous/active/next surfaces always contain valid records; no empty edge appears.

### Task 5: Reduced motion and final verification

**Files:**
- Modify: `src/components/ProjectsPage.vue`

**Interfaces:**
- Consumes: all prior tasks.
- Produces: verified responsive carousel.

- [ ] **Step 1: Disable slot movement for reduced motion**

```css
@media (prefers-reduced-motion: reduce) {
  .mobile-project { transition: none; }
}
```

- [ ] **Step 2: Run final build**

```bash
npm run build
```

Expected: exit 0. Existing large-chunk warning from TresJS may remain; no new warning/error is introduced by Projects.

- [ ] **Step 3: Manual end-to-end checks**

- Desktop: connected dark base, featured overlay, project action buttons focusable.
- Mobile: active nearly fills available stage, both side previews visible, cyclic swipe in both directions.
- Keyboard: active action can receive focus; live region updates after rotation.
- Reduced motion: card positions update immediately.

## Self-review

- Spec coverage: connected base, center overlay, cyclic previous/active/next, mobile side previews, reduced motion, and >3 project extensibility are covered.
- Placeholder scan: dummy project copy is explicit content for the current prototype, not an unresolved implementation placeholder.
- Type consistency: all tasks use `rotateProjects(direction: 1 | -1)` and the same three computed slot names.
