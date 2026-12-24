# Projects Infinite Carousel Design

## Context
Projects may contain more than three records. The page must remain a pricing-style three-card composition while allowing all records to be discovered without an ending edge.

## Model
- `activeIndex` is the single source of truth.
- Three visible slot records are derived cyclically:
  - previous: `(activeIndex - 1 + count) % count`
  - active: `activeIndex`
  - next: `(activeIndex + 1) % count`
- The DOM renders exactly three cards regardless of total record count.
- Moving forward from the final record returns to the first; moving backward from the first returns to the final.

## Visual layout
- Desktop and mobile both show previous, active, and next pricing cards.
- The active card is centered and marked Featured.
- Previous/next are visually subordinate using lower opacity and/or reduced scale at mobile widths; desktop uses three aligned card slots.
- Existing dark pricing card visual language remains.

## Controls
- Pointer drag/swipe horizontally rotates one item after crossing a 50px threshold.
- Explicit previous and next arrow buttons rotate one item.
- One dot button per project jumps directly to that project.
- Dots and arrows remain outside card content and never obscure it.

## Animation
- Visible slot group follows pointer slightly during drag.
- On successful swipe/arrow navigation, cards translate/fade between positions over roughly 250–300ms.
- Index changes cyclically without an empty frame.
- Reduced-motion changes slots immediately.

## Accessibility
- Arrow and dot controls are real buttons with labels.
- Active dot uses `aria-current`.
- Active project title is announced with a polite live region.
- Drag is optional; all carousel states can be reached with buttons.

## Verification
- Test with at least four records.
- Repeated forward navigation cycles 1→2→3→4→1.
- Repeated backward navigation cycles 1→4→3→2→1.
- Only three card surfaces exist in DOM at any time.
