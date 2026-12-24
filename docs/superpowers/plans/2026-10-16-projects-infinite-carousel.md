# Projects Infinite Carousel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn Projects into a cyclic pricing-card carousel that exposes all project records through previous/active/next slots, drag, arrows, and dots.

**Architecture:** `ProjectsPage.vue` derives three cyclic slot records from `activeIndex` and renders exactly three card surfaces. Shared navigation functions rotate or select an index. Desktop/mobile reuse the slot state with responsive styling; pointer drag, arrows, and dots all call the same cyclic state updates.

**Tech Stack:** Vue 3 Composition API, TypeScript, Tailwind CSS v4, scoped CSS, Lucide Vue.

## Global Constraints

- Render exactly three project card surfaces regardless of record count.
- Loop continuously in both directions.
- Preserve pricing-style project card anatomy and active Featured state.
- Provide drag, arrow buttons, and dot buttons.
- No carousel package.
- Reduced motion removes movement animation.

---

### Task 1: Cyclic slot state

**Files:**
- Modify: `src/components/ProjectsPage.vue`

- [ ] Keep four dummy project records for loop verification.
- [ ] Add cyclic computed values:
```ts
const previousProject = computed(() => projects[(activeIndex.value - 1 + projects.length) % projects.length])
const activeProject = computed(() => projects[activeIndex.value])
const nextProject = computed(() => projects[(activeIndex.value + 1) % projects.length])
```
- [ ] Add navigation:
```ts
function rotateProjects(direction: 1 | -1) {
  activeIndex.value = (activeIndex.value + direction + projects.length) % projects.length
}
function selectProject(index: number) {
  activeIndex.value = index
}
```

### Task 2: Exactly three shared card slots

**Files:**
- Modify: `src/components/ProjectsPage.vue`

- [ ] Replace desktop `projects.slice(0, 3)` loop with three explicit cards bound to previous/active/next.
- [ ] Replace mobile slot records with the same computed values.
- [ ] Active card alone displays Featured badge/emphasis.
- [ ] Add polite live region for active title.
- [ ] Confirm DOM has only three project articles per responsive branch (only one branch visible per breakpoint).

### Task 3: Drag and animated slot movement

**Files:**
- Modify: `src/components/ProjectsPage.vue`

- [ ] Add pointer start/current state and active pointer capture.
- [ ] While dragging, bind horizontal CSS variable to the carousel stage.
- [ ] On release below 50px, animate to zero.
- [ ] On release above 50px, animate current stage toward drag direction, rotate cyclic state while hidden/offset, then animate new slots to center.
- [ ] Add pointercancel and avoid vertical-scroll blocking (`touch-action: pan-y`).
- [ ] Use no blank opacity phase; outgoing/incoming cards remain visually continuous.

### Task 4: Arrow and dot controls

**Files:**
- Modify: `src/components/ProjectsPage.vue`

- [ ] Import Lucide `ChevronLeft` and `ChevronRight`.
- [ ] Add previous/next button controls below or beside stage:
```vue
<button aria-label="Previous project" @click="rotateProjects(-1)"><ChevronLeft /></button>
<button aria-label="Next project" @click="rotateProjects(1)"><ChevronRight /></button>
```
- [ ] Add one dot button per project calling `selectProject(index)`.
- [ ] Active dot uses `aria-current="true"` and elongated violet style.

### Task 5: Responsive layout and verification

**Files:**
- Modify: `src/components/ProjectsPage.vue`

- [ ] Desktop: three aligned pricing card slots; active centered/featured, previous/next side cards.
- [ ] Mobile: active card fills most available height with symmetric side previews.
- [ ] Add 250–300ms transform/opacity transitions; disable under reduced motion.
- [ ] Run:
```bash
npm run build
```
Expected: exit 0; existing TresJS chunk-size warning may remain.
- [ ] Manual loop checks: 1→2→3→4→1 and 1→4→3→2→1 via drag/arrows/dots.

## Self-review

- Covers >3 projects, cyclic state, 3-slot rendering, drag, arrows, dots, mobile/desktop, accessibility, reduced motion.
- Uses consistent computed slot names and navigation signatures.
- No new dependency or speculative abstraction.
