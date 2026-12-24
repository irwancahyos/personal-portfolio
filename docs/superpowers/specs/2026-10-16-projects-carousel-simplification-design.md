# Projects Carousel Simplification Design

## Context
The custom Projects drag/snap state machine feels unfamiliar and introduces blanking, asymmetric side previews, and unnecessary complexity. The approved replacement is a familiar responsive pattern: static pricing cards on desktop and a centered carousel with dots on mobile.

## Desktop
- Display the first three projects as an aligned three-column pricing grid.
- All cards have equal height and width.
- The middle card is Featured through a small badge, slightly brighter surface/border, and emphasized CTA.
- No drag, carousel, overlap, perspective, or progress track on desktop.

## Mobile
- Render exactly three visible slots: previous, active, next.
- Active card is centered and full opacity.
- Side cards peek symmetrically from left and right, scaled down and lower opacity.
- Horizontal swipe over 50px rotates cyclically.
- Card slots transition directly with transform and opacity; there is no hidden/priming phase or blank frame.
- Pagination dots show active index and can select a project directly.

## State
- `activeIndex` remains the single source of truth.
- `previousProject`, `activeProject`, and `nextProject` remain cyclic computed values.
- Remove `dragX`, drag phases, pointer capture, and staged animation timers.
- Keep only pointer-down start X and pointer-up threshold detection for mobile.

## Accessibility
- Active project title is announced through a polite live region.
- Dots are buttons with project labels and `aria-current`.
- Reduced-motion disables card transitions.

## Verification
- Desktop never moves when dragged and always shows three aligned cards.
- Mobile shows symmetric side previews at every active index.
- Swiping left/right loops without an empty edge or blank frame.
- Dot buttons select the matching project.
