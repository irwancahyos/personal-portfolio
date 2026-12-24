# Projects Carousel Simplification Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the custom Projects drag/blanking interaction with a static desktop pricing grid and a familiar mobile centered carousel with symmetric side previews and dots.

**Architecture:** `ProjectsPage.vue` keeps `activeIndex` and cyclic previous/active/next computed records. Desktop renders the first three projects as a static grid. Mobile renders exactly previous, active, and next slots; a simple pointer down/up threshold rotates the index cyclically. All multi-phase drag state and stage translation are removed.

**Tech Stack:** Vue 3 Composition API, TypeScript, Tailwind CSS v4, scoped CSS, Lucide Vue.

## Global Constraints

- Desktop has no carousel or drag behavior.
- Mobile active card is centered with symmetric previous/next previews.
- Mobile carousel loops continuously.
- No hidden priming phase, opacity blanking, or staged timers.
- Dots are visible and keyboard-clickable on mobile.
- No new package.

---

### Task 1: Simplify carousel state

**Files:**
- Modify: `src/components/ProjectsPage.vue`

**Interfaces:**
- Consumes: local projects array.
- Produces: `activeIndex`, cyclic `previousProject`, `activeProject`, `nextProject`, and threshold swipe handler.

- [ ] Remove `dragX`, `dragPhase`, pointer id/element state, pointer capture, `moveSwipe`, `finishSettle`, and `cancelSwipe`.
- [ ] Keep `pointerStartX` and change handlers to:
```ts
function startSwipe(event: PointerEvent) {
  pointerStartX.value = event.clientX
}
function endSwipe(event: PointerEvent) {
  const delta = event.clientX - pointerStartX.value
  if (Math.abs(delta) < 50) return
  activeIndex.value = (activeIndex.value + (delta < 0 ? 1 : -1) + projects.length) % projects.length
}
function selectProject(index: number) {
  activeIndex.value = index
}
```
- [ ] Run `npm run build`; expect exit 0.

### Task 2: Static desktop pricing cards

**Files:**
- Modify: `src/components/ProjectsPage.vue`

**Interfaces:**
- Consumes: first three project records.
- Produces: aligned pricing-style desktop grid.

- [ ] Replace desktop connected-base/featured-overlay markup with one `lg:grid lg:grid-cols-3` loop over `projects.slice(0, 3)`.
- [ ] Card anatomy: eyebrow label, title, description, CTA, `Features` divider, checkmark technologies.
- [ ] Add Featured badge only when `index === 1`.
- [ ] Base classes:
```html
class="flex min-h-[420px] flex-col rounded-2xl border border-white/10 bg-white/[0.025] p-7"
```
- [ ] Featured classes:
```html
border-white/20 bg-white/[0.055] shadow-xl shadow-black/20
```
- [ ] Featured CTA gets violet/fuchsia gradient; side CTA stays outline.
- [ ] Delete obsolete `.projects-desktop-stage`, `.projects-base`, `.project-side`, and `.project-featured` CSS.

### Task 3: Familiar mobile centered carousel

**Files:**
- Modify: `src/components/ProjectsPage.vue`

**Interfaces:**
- Consumes: cyclic computed slots and active index.
- Produces: symmetric mobile side previews plus dots.

- [ ] Keep three mobile slot articles but remove stage drag classes/style variables and move/cancel handlers.
- [ ] Mobile stage listens only to `pointerdown` and `pointerup`.
- [ ] Use symmetric slot CSS:
```css
.mobile-project-active { transform: translateX(-50%) scale(1); opacity: 1; }
.mobile-project-left { transform: translateX(-118%) scale(.9) translateY(1rem); opacity: .45; }
.mobile-project-right { transform: translateX(18%) scale(.9) translateY(1rem); opacity: .45; }
```
- [ ] Restore one clickable dot button per project below the stage. Active dot is elongated violet; inactive dots are small muted circles.
- [ ] Dot buttons call `selectProject(index)` and set `aria-current`.
- [ ] Keep polite active-title live region.

### Task 4: Motion and verification

**Files:**
- Modify: `src/components/ProjectsPage.vue`

- [ ] Keep 300ms transform/opacity transition on mobile cards.
- [ ] Under reduced motion, set mobile transition to none.
- [ ] Run final `npm run build`; expect exit 0. Existing TresJS large-chunk warning is acceptable.
- [ ] Manual checks:
  - Desktop shows exactly three aligned cards and does not react to drag.
  - Middle desktop card has Featured badge but no lift/scale.
  - Mobile always shows active center plus symmetric left/right previews.
  - Repeated left/right swipes wrap cyclically without blanking.
  - Dot clicks select matching projects.

## Self-review

- Spec coverage: desktop static grid, mobile cyclic centered carousel, dots, symmetric previews, reduced motion covered.
- Placeholder scan: current dummy project records are intentional prototype content, not missing implementation.
- Type consistency: `selectProject(index: number)` and cyclic computed slot names are used consistently.
