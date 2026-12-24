# Direct Portfolio Navigation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put Profile first and navigate directly between portfolio views.

**Architecture:** Keep `activeView` as the single source of truth. Replace toggle semantics with `navigateTo(view)`, then render Profile as the first real button in the shared responsive navigation.

**Tech Stack:** Vue 3, TypeScript, Lucide Vue.

## Global Constraints

- Modify only `src/components/PortfolioHero.vue`.
- Keep transitions, page components, effects, focus handling, and responsive layout.
- Keep navigation accessible with buttons, `aria-label`, and `aria-pressed`.
- Do not commit.

---

### Task 1: Implement direct navigation

**Files:**
- Modify: `src/components/PortfolioHero.vue`

**Interfaces:**
- Produces: `navigateTo(view: View)` where `View` includes `home` and every section.

- [ ] Define a reusable `View` type and type `activeView` with it.
- [ ] Replace `toggleView` with direct assignment and transition-direction logic.
- [ ] Remove obsolete `railItems` anchor data.
- [ ] Render Profile as the first button, followed by all section buttons.
- [ ] Run `npm run build` and `git diff --check`.
- [ ] Browser-test Profile → Experience → Projects → Skills → Profile and verify active button state/order on desktop and mobile.
