# Projects Embla Carousel Design

## Context
The custom Projects carousel does not feel like a standard carousel because it manually swaps three computed slots and simulates snapping. Replace it with Embla Carousel—the same underlying engine used by Shadcn Carousel—to get natural drag momentum, snapping, looping, arrows, and dot navigation.

## Structure
- Install `embla-carousel-vue`.
- ProjectsPage renders every project as one Embla slide in a single track.
- Embla options: `loop: true`, `align: center`, `skipSnaps: false`.
- Mobile slide basis is 82%, exposing part of adjacent cards.
- Desktop slide basis is one third, showing three cards simultaneously.

## Active state
- Subscribe to Embla `select` and `reInit` events.
- Read `selectedScrollSnap()` into `activeIndex`.
- Active slide receives Featured styling; other slides remain subdued.
- Active title is announced through a polite live region.

## Controls
- Previous/next buttons call Embla `scrollPrev()` and `scrollNext()`.
- One dot per project calls `scrollTo(index)` and exposes `aria-current`.
- Looping means the carousel continues from final project to first and first to final.

## Visual treatment
- Pricing-card anatomy remains: label, title, summary, CTA, Features divider, check rows.
- All cards are dark glass; active card has a brighter border/surface and violet-fuchsia CTA.
- No connected base, overlay card, perspective, or custom stage blanking.

## Accessibility and motion
- Controls are labeled buttons.
- Embla handles pointer/touch drag and keyboard-safe controls independently.
- Under reduced motion, card styling transitions are disabled; Embla navigation remains functional.

## Verification
- Desktop shows three cards and allows drag/arrows/dots.
- Mobile shows one dominant card with adjacent peek.
- Drag has momentum and snaps naturally.
- Loop works in both directions for four or more projects.
