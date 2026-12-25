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

- **Display:** Castoro regular and italic, with Georgia and serif fallbacks. Use it for the hero, section titles, swatch names and pull figures; do not synthesize heavier weights.
- **Text / UI:** Anek Latin 400, 500, 600 and 700 with system-ui and sans-serif fallbacks. Body 15–18px at 1.6–1.7. Labels 11.5–13px, uppercase only where a spec key needs it.
- Google Fonts is preconnected and loaded from one stylesheet link; local system fallbacks keep the page readable if the service is unavailable.
- Section marks use the pattern `01 / Craft` as real wayfinding, matching the numbered steps and swatch cards.

## Grid & Rhythm

- Max content width 1480px, fluid gutter `clamp(20px, 4.2vw, 64px)`.
- Desktop: 12-column editorial grid, deliberate asymmetry in every section (hero 46/54, craft title 7 / lede 4, fabric library 7 / dossier 5, heritage 6 / 6, contact 6 / 6).
- Sections do not share padding values blindly: hero is viewport-led, craft and fabrics are generous, heritage is dense with a sticky image, contact breathes before the footer.
- Cards retain the sample-ledger edges and hairlines. Primary actions use a consistent rounded pulse button: a solid indigo pill, a small lift, and one restrained ring on hover or keyboard focus.

## Signature Components

- **Floating header pill:** Fixed at `top: 2rem`, centered with `left: 50%` and `translateX(-50%)`; shrinks to a 52px-tall paper strip between 16px gutters at `≤600px`, with a hamburger toggle and a glass drawer sheet below. The main is padded by `--header-h` (90px desktop, 84px mobile) so the flow below keeps its rhythm.
- **Selvedge band:** 28px woven divider between chapters, using a repeating warp/weft motif in indigo, terracotta, sage and ecru.
- **Swatch cards:** Each card is a paper label mounted on a coloured backing sheet with a pinked bottom edge and a narrow selvedge strip. The five weave patterns are hand-built SVG tessellations (plain weave, weft-faced sateen, jacquard, open muslin, diagonal twill).
- **Swatch dossier:** Sticky spec card on desktop; below the grid on smaller screens. Selecting a swatch changes it, and on touch/smaller screens the selected card also pins its quick-spec veil.
- **Process cards:** Three numbered sheets, each with photo, description and a hairline spec table, staggered like sample cards on a cutting table.

## Motion

- The hero uses two local image planes in Three.js: the factory exterior and a bed-linen photograph. Gentle cloth displacement follows pointer and scroll input; the render loop pauses offscreen or when the document is hidden. Both original `<img>` elements remain the full fallback if WebGL or either texture fails.
- Headline rows enter with a short, ordered reveal. The scroll cue is a quiet labeled link with a short hover/focus response.
- In-page navigation uses a fast logo wipe with the charcoal or white supplied mark chosen for the destination surface. It does not replay an intro or block reduced-motion navigation.
- Cards and selected content panels reveal once when they enter the viewport via IntersectionObserver. Content remains visible by default if JavaScript or observer support is unavailable.
- Hover and focus use one shared easing curve and short durations. Rounded buttons receive one small pulse ring only on hover or keyboard focus; there are no perpetual decorative loops.
- Product categories and heritage markers use native horizontal editorial rails. The footer steps its navigation and contact columns on desktop, then removes the offsets and stacks safely on small screens.
- `prefers-reduced-motion: reduce` removes scene parallax, reveal transforms, button pulses and transitions, leaving complete static states.

## Component architecture

- `App.jsx` owns section navigation, hash state and the logo transition.
- `components/HeroScene.jsx` owns the isolated split-image Three.js scene and its resource cleanup.
- `utils/logoTheme.js` selects the supplied logo mark from an explicit section theme or measured background luminance.
- `components/KineticRail.jsx` presents the product and heritage rows as horizontally scrollable editorial lists.
- `hooks/useScrollReveal.js` handles one-time viewport entrances for explicitly tagged cards.
- Existing page sections retain their content and route IDs; `EditorialHeadline.jsx` renders accessible, static split-line headings.

## Interaction States

- Nav (desktop ≥601px): resting labels are ink-soft; the active section is ink with a 1.5px terracotta rule pinned under its label. Hover or `:focus-visible` rolls the letters to `#B85D3B`.
- Nav (mobile ≤600px): wordmark in the pill, hamburger + drawer sheet below; links use the same labels, drawer link closes on tap, Escape closes and returns focus to the toggle, and crossing back above 600px closes the drawer.
- Swatches: `aria-pressed`, visible `Selected` vs `View card` label, indigo label fill and wider backing sheet. Veil is supplementary; full details are always available in the dossier.
- Form: labels, inline validation on blur and submit, `aria-invalid`, `role="alert"` errors, focus moved to the first invalid field, and an honest success state (opens the visitor's email app; no fake network request).

## Copy Rules

Grounded, mill-floor language: fibre, yarn count, reed, picks, loom, finishing table, wash, shrink, fold. No banned buzzwords, no invented years, certificates, client logos, testimonials or performance metrics. Thread-count ranges and weave structures are presented as product capabilities. Stock photography is credited as illustrative in the footer and README.
