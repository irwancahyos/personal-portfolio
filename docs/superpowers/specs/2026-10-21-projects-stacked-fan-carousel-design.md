# Projects Stacked Fan Carousel Design

## Context

The current Projects page uses a conventional horizontal Embla carousel with equal pricing-style cards. Replace its presentation with the approved wide stacked-card fan: five project surfaces are visible on desktop, the active card occupies the center and foreground, and the neighboring cards rotate outward symmetrically. Embla remains responsible for drag momentum, snapping, looping, arrows, and dot navigation.

## Carousel architecture

- Keep `embla-carousel-vue` as the carousel engine.
- Maintain at least five project records so the desktop fan can show five real surfaces; add one placeholder record while real project data is unavailable.
- Render every project record as a real Embla slide in one track. Do not create duplicate presentation records or manually swap five fixed slots.
- Configure Embla with `loop: true`, centered alignment, and snap skipping disabled.
- Subscribe to Embla's `scroll`, `select`, and `reInit` events.
- Use `selectedScrollSnap()` as the active project index.
- During scrolling, derive each slide's signed distance from the current scroll position, including Embla loop-point adjustments.
- Write that relative position to each slide through CSS custom properties or direct transform-related styles. This keeps continuous drag animation outside Vue's reactive render cycle.

## Fan geometry

### Desktop

Display at most five project surfaces:

- Position `0`: centered, upright, largest, and highest stacking level.
- Positions `-1` and `1`: shifted to either side, rotated slightly outward, and scaled down modestly.
- Positions `-2` and `2`: shifted farther outward, rotated more strongly, scaled down further, and visually subdued.
- Slides outside the visible range remain part of Embla but are hidden from presentation and interaction.

The cards overlap rather than occupying equal horizontal columns. Their transform origins sit below the cards so rotation forms a natural fan arc. The visible spacing should resemble the supplied stacked-card reference while remaining inside the portfolio shell.

### Mobile

Display three project surfaces:

- The active card remains centered, upright, and fully readable.
- The immediately previous and next cards appear as rotated side peeks.
- Cards beyond those neighbors are hidden.
- Use gentler rotation and horizontal displacement than desktop to avoid clipping the active content.

## Card visual language

- Use portrait cards with rounded corners and a restrained dark-glass surface.
- Give each project a distinct abstract color treatment without introducing external image requirements.
- The active card receives a subtle violet border/glow and the strongest contrast.
- Neighboring cards become progressively dimmer and smaller with distance from the center.
- Keep the design minimal: no pricing-card feature divider, checklist, separate board, or extra surrounding panel.

## Content hierarchy

### Active card

The centered card displays:

- Featured label
- Project number or category
- Full project title
- Short description
- Technology summary
- `View project` action

### Neighboring cards

Side cards display only:

- Project number or category
- Short project title
- Compact technology summary

Only the active card exposes an actionable project control. Clicking a neighboring card scrolls that project into the active center position instead of opening it.

## Interaction and state

- Embla owns pointer/touch dragging, velocity, snap selection, and cyclic looping.
- The fan geometry follows Embla's live scroll progress, so the cards move continuously during drag rather than changing only after selection.
- Previous and next arrow buttons call Embla's `scrollPrev()` and `scrollNext()` methods.
- Dot buttons call `scrollTo(index)` and expose the selected dot with `aria-current`.
- Clicking a visible inactive card calls `scrollTo(index)`.
- Preserve vertical page scrolling on touch devices with `touch-action: pan-y`.
- There must be no empty edge when moving from the last project to the first or from the first to the last.

## Accessibility

- Keep labeled previous and next buttons.
- Keep labeled dot buttons and `aria-current` on the selected dot.
- Announce the active project title through an `aria-live="polite"` region.
- Only the active card's project action participates in keyboard focus.
- Inactive visible cards use semantic buttons or equivalent keyboard-accessible controls to center that project.
- Slides hidden outside the visible fan are unavailable to pointer and keyboard interaction.
- Under `prefers-reduced-motion`, remove decorative CSS transitions while keeping Embla navigation functional.

## Responsive behavior

- Desktop (`lg` and above): show the five-surface wide fan.
- Below desktop: show the three-surface fan.
- Keep the Projects heading and navigation controls outside the card stack.
- Size the stage to avoid clipping the rotated outer cards inside the existing shell.

## Verification

1. Run `npm run build` and require a successful TypeScript and Vite build. The existing Three.js chunk-size warning is acceptable.
2. On desktop, confirm the active card plus two cards on each side are visible when enough project records exist.
3. On mobile, confirm only the active card and immediate left/right peeks are visible.
4. Drag slowly and quickly in both directions; cards must follow continuously, retain natural momentum, and snap cleanly.
5. Navigate repeatedly through the full project list in both directions; no blank edge may appear.
6. Confirm arrows, dots, inactive-card clicks, active styling, and the live region stay synchronized.
7. Confirm only the active card exposes full details and a focusable project action.
8. Confirm reduced-motion removes decorative transitions without disabling navigation.
