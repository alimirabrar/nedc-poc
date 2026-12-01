# Nama Design System — NEDC AI Self-Service (UI redesign)

UI-only redesign. `lib/`, `app/api/`, data, fields, validations, workflows and permissions are byte-for-byte unchanged.

## Brand palette (extracted from the Nama logo)
| Token | Hex | Use |
|---|---|---|
| `brand-500` | `#EF3843` | Primary actions, active nav, focus rings, highlights |
| `brand-600/700` | `#DB1F2C` / `#B81522` | Hover / pressed, brand text on tint |
| `brand-50/100` | `#FFF3F4` / `#FFE4E6` | Tinted surfaces, active nav background |
| `ink-800` (`navy`) | `#2C2D2A` | Headings, hero bands, dark panels |
| `ink-50…950` (`slate`) | warm charcoal ramp | Neutrals: canvas, borders, body text |
| Semantic | emerald / amber / rose | Success / warning / danger only |

The `slate` and `navy` Tailwind names are re-pointed to the warm `ink` ramp, and the old `teal` accents were migrated to `brand`.

## Typography
Inter (Latin) + IBM Plex Sans Arabic (Arabic / RTL) + JetBrains Mono (IDs, payloads). Loaded from Google Fonts in `app/layout.tsx`.

## Components (`app/globals.css`)
`.panel`, `.hero`, `.segmented`, `.btn-primary`, `.btn-ghost`, `.btn-danger`, `.btn-dark`, `.icon-btn`, `.chip`, `.kpi-label`, `.kpi-value`, `.modal-backdrop`, `.modal`, `.popover`, `.section-title`, `.eyebrow`, plus global input/select/textarea/checkbox styling with a brand focus ring.

## Layout
- Collapsible light sidebar with grouped navigation (Self-Service, HR Operations, Platform & Governance), and an off-canvas drawer on tablet and mobile.
- Header with breadcrumb and page title, AI-engine status, language toggle, notifications popover and role switcher. Popovers close on outside click or Esc.
- Each module opens with a branded hero band, and its KPI cards carry a brand accent.

Brand assets are in `public/brand/` (full logo, white-text variant, logo mark). The favicon is `app/icon.png`.
