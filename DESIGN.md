# Prem Textile — Design System

**Thesis:** The site is a weaver's sample ledger. Cloth is shown as cloth: hairline weave grids, numbered swatch cards with pinked paper edges, selvedge bands, and warm raw-paper grounds. Editorial pacing comes from scale and whitespace, not decoration.

## Palette

| Role | Value | Use |
| --- | --- | --- |
| Raw ecru | `#F5F1EA` | Default page ground |
| Paper | `#FBF8F3` | Swatch cards, enquiry sheet |
| Loom black | `#1C1B19` | Primary text, heritage and footer ground |
| Indigo warp | `#23303D` | Craft ground, selected swatches, primary button |
| Terracotta thread | `#B4553B` / `#8E3E28` text | Step numbers, links on light, accents |
| Sage thread | `#75826A` / `#55614C` text | Secondary swatch, status, accents |
| Hairlines | `rgba(28,27,25,.18)` / `rgba(245,241,234,.22)` | Dividers and material edges |

No gradients as decoration, no glass, no neon. The only "effects" are solid offset backing sheets, like stacked paper swatches, and low-opacity woven hairlines over photography.

**Deliberate exception — floating header:** At the client's request the primary header is a single fixed glass pill: translucent paper `rgba(251,248,243,.72)`, `backdrop-filter: blur(10px)`, 1px ink hairline border, soft shadow and 30px radius. It is confined to the header and mobile drawer (26px radius) so the rest of the ledger stays opaque paper. Hover/focus uses `#B85D3B` for the rolled-in letters; `#B4553B` remains the page terracotta for persistent text and accents.

## Typography

- **Display:** Cormorant Garamond, 500 weight, line-height 0.92–0.96, tracking −0.02em. Used only for h1, section titles, swatch names and pull figures.
- **Text / UI:** Plus Jakarta Sans, 400–600. Body 15–18px at 1.65–1.72. Labels 11.5–13px, uppercase only where a spec key needs it, tracking ≤0.14em.
- Section marks use the pattern `01 / Craft` as real wayfinding, matching the numbered steps and swatch cards.

## Grid & Rhythm

- Max content width 1480px, fluid gutter `clamp(20px, 4.2vw, 64px)`.
- Desktop: 12-column editorial grid, deliberate asymmetry in every section (hero 46/54, craft title 7 / lede 4, fabric library 7 / dossier 5, heritage 6 / 6, contact 6 / 6).
- Sections do not share padding values blindly: hero is viewport-led, craft and fabrics are generous, heritage is dense with a sticky image, contact breathes before the footer.
- Radii are 0. Only 2px may appear on small focus/status elements. No pill buttons; the only large radii belong to the floating header pill and its mobile drawer sheet.

## Signature Components

- **Floating header pill:** Fixed at `top: 2rem`, centered with `left: 50%` and `translateX(-50%)`; shrinks to a 52px-tall paper strip between 16px gutters at `≤600px`, with a hamburger toggle and a glass drawer sheet below. The main is padded by `--header-h` (90px desktop, 84px mobile) so the flow below keeps its rhythm.
- **Selvedge band:** 28px woven divider between chapters, using a repeating warp/weft motif in indigo, terracotta, sage and ecru.
- **Swatch cards:** Each card is a paper label mounted on a coloured backing sheet with a pinked bottom edge and a narrow selvedge strip. The five weave patterns are hand-built SVG tessellations (plain weave, weft-faced sateen, jacquard, open muslin, diagonal twill).
- **Swatch dossier:** Sticky spec card on desktop; below the grid on smaller screens. Selecting a swatch changes it, and on touch/smaller screens the selected card also pins its quick-spec veil.
- **Process cards:** Three numbered sheets, each with photo, description and a hairline spec table, staggered like sample cards on a cutting table.

## Motion

- One authored entrance in the hero (warp-line rise, image settle, swatch tag arrival).
- Below-the-fold blocks reveal once via IntersectionObserver: text rises 22px, media uncovers from the bottom edge. Content is visible by default; classes are only applied by JS to off-screen elements and are removed on cleanup.
- Hover is calibrated, not bouncy: swatch cards lift 3–5px over their backing sheet, spec veils slide up, arrows travel 3px. Easing `cubic-bezier(.22,.61,.36,1)`, 280–450ms.
- Nav labels are split per character into stacked resting and terracotta copies; hover or keyboard focus rolls each letter upward over 520ms with `transition-delay: calc(var(--i) * 28ms)` for a 28ms stagger. Each link keeps one `sr-only` label and hides the visual roll with `aria-hidden`.
- `prefers-reduced-motion: reduce` removes all animation, transitions, smooth scrolling and reveal transforms, including the nav letter roll (state switches instantly), leaving complete static states.

## Interaction States

- Nav (desktop ≥601px): resting labels are ink-soft; the active section is ink with a 1.5px terracotta rule pinned under its label. Hover or `:focus-visible` rolls the letters to `#B85D3B`.
- Nav (mobile ≤600px): wordmark in the pill, hamburger + drawer sheet below; links use the same labels, drawer link closes on tap, Escape closes and returns focus to the toggle, and crossing back above 600px closes the drawer.
- Swatches: `aria-pressed`, visible `Selected` vs `View card` label, indigo label fill and wider backing sheet. Veil is supplementary; full details are always available in the dossier.
- Form: labels, inline validation on blur and submit, `aria-invalid`, `role="alert"` errors, focus moved to the first invalid field, and an honest success state (opens the visitor's email app; no fake network request).

## Copy Rules

Grounded, mill-floor language: fibre, yarn count, reed, picks, loom, finishing table, wash, shrink, fold. No banned buzzwords, no invented years, certificates, client logos, testimonials or performance metrics. Thread-count ranges and weave structures are presented as product capabilities. Stock photography is credited as illustrative in the footer and README.
