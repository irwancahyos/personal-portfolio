# Project Card Content Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace placeholder fan-card copy with dummy project titles, primary stacks, supporting technologies, GitHub links, and live-project links.

**Architecture:** Keep the existing Embla fan geometry unchanged. Modify only the project record shape, active/inactive card markup, relevant Lucide imports, and obsolete content styles in `ProjectsPage.vue`.

**Tech Stack:** Vue 3, TypeScript, Embla Carousel Vue, Lucide Vue, scoped CSS.

## Global Constraints

- Remove project-number labels, Featured chip, descriptions, and the generic View Project action.
- Active cards show title, primary stack, inline supporting technologies, GitHub link, and live-project link.
- Inactive cards show title and primary stack only.
- External links open safely in a new tab and have project-specific accessible labels.
- Do not alter fan geometry, carousel controls, or dependencies.
- Do not commit.

---

### Task 1: Replace project card content

**Files:**
- Modify: `src/components/ProjectsPage.vue`

**Interfaces:**
- Consumes: existing Embla fan state and project tone classes.
- Produces: project records with `title`, `stack`, `technologies`, `githubUrl`, `projectUrl`, and `tone`.

- [ ] Replace `Project` and all five dummy records with the approved fields.
- [ ] Import Lucide `Github` and `ExternalLink` icons.
- [ ] Render title and stack on every visible card.
- [ ] Render technologies and two safe external links only when the card is active.
- [ ] Remove obsolete eyebrow, Featured, description, and action markup/styles.
- [ ] Run `npm run build`; expect exit `0` except the existing chunk-size warning.
- [ ] Browser-smoke the Projects page at desktop and mobile widths; verify five/three visible fan cards, external-link attributes, and no console errors.
- [ ] Run `git diff --check`; expect no output.
