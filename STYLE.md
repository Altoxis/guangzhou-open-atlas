# Style contract v1 — one coherent world

Machine-readable profile: `data/style-v1.json`. Renderer palettes are centralized; contribution patch cannot override color or shape grammar.

- **Scale and alignment:** local metres, fixed rectilinear yaw for this adapter, positive dimensions, heights in stated range; one shared terrain/lighting reference; future curved globe adapter must keep coordinate transforms and datum explicit.
- **Architecture:** tinted teal glazing, muted stone, golden warm shop accents, sensible masonry proportions; generic residential/office/market/civic façade kits. Windows floor-to-floor 3–4.5m, doors 2–2.5m, service and rooftop motifs deterministic. Never conflate observed detail and invented accents.
- **Ground:** build from registered road centerlines and walkable areas; crossings, kerbs, pavement orientation and planted strips align to local geometry. Furniture fits safe footprints, avoid routes. Trees/canopies from local green areas, not collision with façades.
- **Lighting:** shared sky/exposure; shadows anchored, dark near contact and soft distant; future PBR roughness .25–.9, metalness 0–.8. No bespoke emissive blanket or independent tone map.
- **LOD and performance:** this renderer is SVG orthographic, no claim of GPU triangles. Planned 3D budgets in style profile: near 30k triangles/tile, far 1k, <=8 instanced draws per kit, visibility tiers near/mid/far. Benchmark actual scene before changing budgets; never silently remove geometry.
- **Ownership:** feature IDs and tile claim, no overlap or unrelated edits. Kit and patch use stable feature ID seed. Only maintainers change shared style/kit version with cross-tile inspection.
