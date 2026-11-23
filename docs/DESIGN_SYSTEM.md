# Design System — The Hall of Fame (+ the Index)

## Concept
**A cathedral of systems.** Nothing is hung on plaster: the hall is built from light. The floor is black glass that reflects everything; walls are near-black and exist mostly as lines of emissive light (pillars, ribs, door arches, rings). Each of the eight spaces has its own geometry (a vaulted nave, a corridor, a rotunda, a lab hall, a dome, a tower, a sanctum with an oculus, a reading room) and its own way of showing the work. The walk ends at a door of light with your own line: *Systems that hold.*

The walking camera (spline rig, scroll/drag/keys) is the only part shared with Mansi Gupta's exhibition.

## Colour (after Albers, *Interaction of Color*)
Colour is judged against its neighbour, so the system is built in pairs, not swatches.
- **Ground:** blue-black `#04060E`, never `#000`. A cool ground makes warm light read warmer, and the gold glows without needing more saturation.
- **Ink on that ground:** warm white `#F4EFE6` for primary text, then cool tinted greys `#C4CADB` (secondary) and `#8B94AE` (tertiary, still ≥ 6:1). Greys are tinted toward the ground (Refactoring UI); a neutral grey on blue-black reads dirty.
- **Gold:** `#E8C587` for text and rules, slightly desaturated so it doesn't *vibrate* against the blue (Albers' vibrating boundaries happen when two saturated complements meet at equal value). The brighter `#F8E0AE` is reserved for light itself. Text on gold is a warm near-black `#1B1408`, not black.
- **Space colours, warm/cool alternation:** Nave and Corridor gold → Amphitheatre and Laboratory cool blue (`#7B9BFF`, `#5D86FF`) → Orrery ember `#F2A65A` → Vault ice `#9FB6FF` → Sanctum and Scriptorium warm gold. Walking from warm into cool makes each space feel more like itself (successive contrast). The current space's colour drives the HUD accent (`--room`).

## Light (the rules)
- Bloom threshold ≈ 0.95. Architecture lines are HDR colour (×1–3) so they glow; screens, paper and cards stay below 1.0 so the work is legible and never washes out.
- Additive radial pools under every showcase, beams under screens and holograms, a beam from the Sanctum's oculus.
- ACES tone mapping; exposure rises from black over 3.6 s at the opening.
- Fog (exp², 0.03) gives depth; only the current space ± 1 is drawn.

## Showcases (`world.js`)
| Mount | Used for |
|---|---|
| `strata` | Capabilities: three glass layers with a glowing point per skill, annotated by glass panes |
| `monolith` | Experience: freestanding edge-lit glass slab on a stone base, painted in the `glass` theme |
| `screen` | Live sites: floating on a beam of light with a hairline frame in the space's colour and a light label |
| `hologram` | Systems: graph of nodes (the final node in gold), edges with travelling pulses, a lab table and a title card |
| `lectern`, `metric` | The paper; results as floating numerals in rings |
| `card` | Archive cards on the Vault's spiral |
| `stele`, `trophy` | Marble slabs with painted faces; gold cups on marble drums under the oculus |
| `books`, `parchment` | Floating anthologies and sheets in the Scriptorium |
| `floorhub` | The Convo & Connect sector map drawn on the Amphitheatre floor |

## Board themes (`painters.js`)
`glass` (translucent navy, monoliths) · `holo` (transparent, hologram cards) · `blueprint` (system figures in the close look) · `paper`, `card`, `ivory`, `marble`, `navy`. `paintFit` sizes a board to its content; `scale` enlarges type on narrow boards.

## Type (after Refactoring UI)
- **Two families, one job each.** **Cinzel** (Roman inscription capitals, the classic film-title face) for names, space titles, poster titles and numerals. **Manrope** for everything a visitor reads: captions, labels, lists and body text. No mono, no italics; emphasis comes from colour and weight, not slant.
- **Hierarchy by weight and colour before size.** Titles are Cinzel 500 in warm white; labels are Manrope 600–700 caps at 12 px with modest tracking (0.12–0.16 em, never the airy 0.3 em); secondary text drops to the tinted greys.
- **A fixed scale:** 12 · 14 · 15 · 16 · 18 · 21 · 24 · 30 · 36 · 48 · 60 · 72 px. Nothing in the interface is smaller than 12 px.
- **Display needs air:** Cinzel at 1.1–1.2 line-height with +0.02–0.06 em tracking; reading text in Manrope at 1.6–1.7 line-height and a 60–65 character measure.
- **In the hall:** posters fit their titles to the board, then shrink as a whole rather than overflow; wide boards get proportionally larger type, so a 0.8 m card and a 2.9 m pane read alike from where you stand.

## Interface
- **Entrance:** centred; the eight space names as a gold-dashed line, and a ring of light as the Enter button (the ring fills as the hall loads, then breathes).
- **HUD:** a vertical chapter spine on the left (numbered discs, progress line in the space colour), a caption plate at the foot (number · title · gold rule · italic caption), and controls bottom-right (view count, Exhibits, ‹ ›). On phones the spine becomes a row of discs.
- **The close look:** dark glass over the blurred hall; the work in a hairline frame of the space's light, the full record on glass beside it.
- **The way out:** a glass card with a gold edge, centred under the door of light.
