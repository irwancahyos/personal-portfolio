# Project Card Content Design

## Goal

Simplify the existing stacked fan cards so each project is represented by its title, primary stack, supporting technologies, GitHub link, and live-project link.

## Data

Each project record contains:

- `id`: stable carousel key
- `title`: project name
- `stack`: primary framework or platform, such as React, Angular, or Vue
- `technologies`: supporting tools displayed as quiet inline text separated by middle dots
- `githubUrl`: repository URL
- `projectUrl`: deployed project URL
- `tone`: existing abstract card color treatment

Use five dummy records until real project data is supplied.

## Card content

The active card displays, in order:

1. Project title
2. Primary stack
3. Supporting technologies as inline text
4. A compact GitHub icon link
5. A compact external-link icon for the deployed project

Inactive side cards display only the project title and primary stack. Remove the project-number label, Featured chip, description, and generic View Project button.

## Links

- GitHub and live-project links appear only on the active card.
- Each link opens in a new tab with `target="_blank"` and `rel="noopener noreferrer"`.
- Each icon link has an explicit accessible label containing the project title.
- If a real project later lacks one URL, omit only that link.

## Scope

Keep the existing Embla fan geometry, dragging, looping, arrows, dots, responsive visible-card counts, and card tone styles unchanged. This change only updates project data and card content presentation.

## Verification

- The build succeeds.
- No `Project 01`, `Featured`, description, or `View project` text remains in the card markup.
- The active card contains title, stack, inline technologies, and two labeled external links.
- Inactive cards contain title and stack only.
- External links use safe new-tab attributes.
- Carousel behavior and desktop/mobile visible-card counts remain unchanged.
