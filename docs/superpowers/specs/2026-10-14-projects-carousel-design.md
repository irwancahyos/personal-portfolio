# Projects Three-Slot Carousel Design

## Context
The Projects page needs a cyclic carousel rather than three independently positioned cards. At any time it presents one active project plus the projects immediately before and after it. Additional projects remain hidden until the user rotates the carousel.

## Structure
- One responsive Projects page component owns `activeIndex` and pointer gesture state.
- One base container contains two equal side slots:
  - left slot renders the previous project;
  - right slot renders the next project.
- One featured card is positioned above the base container seam and renders the active project.
- The carousel loops continuously: moving forward from the final item returns to the first, and moving backward from the first returns to the final item.

## Desktop layout
- The side slots form one connected dark-glass base with no gap between them.
- The featured card is narrower than the complete base, centered on the seam, placed above it, and raised slightly.
- Side content remains visible around the featured card but is visually subordinate.
- Cards keep pricing-style information hierarchy: project label, title, summary/features, technologies, and project action.

## Mobile layout
- The same three-slot model is used rather than separate markup.
- The active card occupies most available width and height.
- Previous and next slots remain partially visible at the sides with reduced opacity.
- The navigation footer remains outside the carousel content area.

## Interaction
- Pointer drag/swipe over 50px rotates one position in the matching direction.
- Carousel state is cyclic and never reaches a visually empty edge.
- During movement, active and side slots animate using transform and opacity only.
- Dot indicators show the active item.
- Reduced-motion users get an immediate slot update without movement.

## Data and extensibility
- Dummy project records remain local for now.
- Adding a fourth or later project requires only appending another record; the cyclic previous/next calculations continue to work.
- The component renders only three visible project surfaces regardless of total project count.

## Accessibility
- Project actions remain keyboard focusable.
- The active project title is exposed through a polite live region.
- Drag is optional; dot or previous/next controls provide a non-gesture path when added with real project data.

## Verification
- At least four test records can be temporarily supplied to verify that hidden projects appear only after rotation.
- Repeated forward and backward swipes always preserve previous/active/next content.
- Desktop base slots remain connected while the featured card covers their seam.
- Mobile never exposes an empty carousel side.
