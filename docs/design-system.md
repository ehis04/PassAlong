# Design system

Source of truth for UI decisions. Agents and humans both read this.
Where tokens live in code: `src/app/globals.css` (Tailwind v4 `@theme` tokens). This file describes them; the code defines them.

## Principles

1. Clarity over decoration: donors and organisations are busy; every screen has one clear primary action.
2. Accessible by default: WCAG 2.2 AA is the minimum, not a stretch goal.
3. Calm and consistent: same patterns for the same jobs everywhere.

## Colour

| Token                   | Value     | Use                                                       |
| ----------------------- | --------- | --------------------------------------------------------- |
| `--color-primary`       | `#0F766E` | Primary actions, links, focus ring                        |
| `--color-primary-hover` | `#115E59` | Hover/pressed state of primary                            |
| `--color-surface`       | `#FFFFFF` | Page and card backgrounds                                 |
| `--color-surface-muted` | `#F8FAFC` | Secondary backgrounds, table stripes                      |
| `--color-text`          | `#0F172A` | Body text                                                 |
| `--color-text-muted`    | `#475569` | Secondary text (passes 4.5:1 on surface)                  |
| `--color-border`        | `#CBD5E1` | Dividers, input borders                                   |
| `--color-success`       | `#15803D` | Success status (paired with icon or text)                 |
| `--color-warning`       | `#B45309` | Warning / expiring hold status (paired with icon or text) |
| `--color-danger`        | `#B91C1C` | Error / destructive status (paired with icon or text)     |

Dark mode: not in version 1.

## Typography

Font: `system-ui, -apple-system, sans-serif`. Base size 16px; never below 14px for body text.

| Token         | Size / line-height | Use                         |
| ------------- | ------------------ | --------------------------- |
| `--text-xs`   | `12px / 16px`      | Captions, badges only       |
| `--text-sm`   | `14px / 20px`      | Secondary text, table cells |
| `--text-base` | `16px / 24px`      | Body                        |
| `--text-lg`   | `18px / 28px`      | Card titles                 |
| `--text-xl`   | `24px / 32px`      | Page titles (h1)            |
| `--text-2xl`  | `30px / 36px`      | Hero headings only          |

## Spacing, radius, elevation

- Spacing scale (4px base): `4, 8, 12, 16, 24, 32, 48, 64` px.
- Radius: `--radius-sm` 4px (inputs), `--radius-md` 8px (cards, buttons), `--radius-full` (pills, avatars).
- Shadows: `--shadow-sm` (cards), `--shadow-lg` (dialogs, popovers).

## Layout and breakpoints

Mobile-first. Verify every page at `360px`, `768px`, and `1280px`.

| Name | Min width | Notes                                  |
| ---- | --------- | -------------------------------------- |
| `sm` | `640px`   |                                        |
| `md` | `768px`   | Navigation expands; multi-column cards |
| `lg` | `1024px`  |                                        |
| `xl` | `1280px`  | Max content width `1200px`             |

## Components

Location: `src/components/`. Reuse these before building anything new.

| Component                     | Use for                    | Notes                                                      |
| ----------------------------- | -------------------------- | ---------------------------------------------------------- |
| `Button`                      | Actions                    | Variants: primary (one per view), secondary, ghost, danger |
| `Input`, `Select`, `Textarea` | Forms                      | Always with a visible `Label`; errors via `FieldError`     |
| `Dialog`                      | Confirmations, short forms | Focus-trapped; Escape closes                               |
| `Toast`                       | Non-blocking feedback      | Auto-dismiss 5s; errors persist                            |
| `EmptyState`                  | No data yet                | Always includes a next action                              |

## Voice and tone

- Plain, warm, direct. Address the user as "you".
- Buttons say what they do: "Post item", "Claim item", not "Submit" or "OK".
- Errors: what happened + what to do. "We couldn't save your item. Check your connection and try again."
- Sentence case everywhere. No exclamation marks in errors.
- Spelling: UK/Irish English (`organisation`, `colour`, `anonymise`).

## Accessibility

Target: WCAG 2.2 AA. See the checklist in `.agents/skills/ui-implementation/SKILL.md`.
