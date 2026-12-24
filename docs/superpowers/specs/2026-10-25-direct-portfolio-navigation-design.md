# Direct Portfolio Navigation Design

## Goal

Make Profile the first navigation item and allow direct navigation between every portfolio section without routing through Profile.

## Behavior

- Profile is the first item: top on desktop and leftmost on mobile.
- Clicking Profile sets `activeView` to `home`.
- Clicking Experience, Education, Certification, Skills, or Projects sets `activeView` directly to that section.
- Clicking the active item leaves the current view unchanged.
- Home-to-section and section-to-section navigation use the forward transition.
- Section-to-Profile navigation uses the back transition.
- All navigation items remain buttons with `aria-label` and `aria-pressed`.

## Scope

Modify only `src/components/PortfolioHero.vue`. Remove the obsolete `railItems` link data and keep existing page components, transitions, focus handling, effects, and responsive layout.

## Verification

- Desktop order starts with Profile at the top.
- Mobile order starts with Profile at the left.
- Experience → Projects → Skills navigates directly without rendering Home between sections.
- Clicking Profile opens Home.
- Active navigation state follows the current page.
- Production build succeeds.
