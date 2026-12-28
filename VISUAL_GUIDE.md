# Open Atlas — Visual contribution guide
*Companion to style-v1; current demo is entirely fictional. This guide does not authorize imagery, geographical imports, or new patch fields.*

## The look
Aim for a coherent miniature city, not an architectural CAD drawing or a photorealistic scan. Readability comes from large forms, useful shadows, restrained color and carefully selected details. A building should be recognizable by its shape, proportion and purpose before its windows are visible.

- Use the shared palette from `data/style-v1.json`: warm neutral stone, muted teal glazing, warm shop accents and green planting. Keep asphalt, glass, vegetation and masonry visually distinct. No neon opaque surfaces or per-building color overrides.
- Give façades a **base / body / top** hierarchy: grounded entrance or shop podium, repeated structural rhythm, legible parapet. Vary components within a family using stable feature seeds, not random noise.
- Use metre-scale construction: doors 2–2.5 m high, floor pitch 3–4.5 m. Window sizes, mullions, balcony depths and parapets should relate to that pitch. Recesses and projecting trim must respect actual clearance, footprint and neighboring buildings.

## Procedural pieces
Use the existing residential, office, market and civic kits. A kit should accept dimensions, feature type and deterministic seed; it should not require hand-placement of every window. Prefer a few coherent parts: structural pier, frame, sill, corner, balcony, entry and roof edge. Geometry and shading must use the same metre-scale alignment.

- Residential: balcony and recessed-window rhythm; varied but ordered groups.
- Office: regular floor/pier rhythm, contrasting mullions and restrained glazed entries.
- Market: larger ground-floor openings, awnings where clearance permits, quieter upper floors.
- Civic: generous entrance, larger measured bays, clean silhouette.
- Roofs: coping/edge, believable service grouping with access and clearance. Keep known roof forms; unknown roofs get low-key procedural detail, not random machine clutter.
- Ground: derive pedestrian links from entrances, green strips from available space, crossing paths from actual road geometry. Streets and buildings should meet without floating or disconnected bases. Trees belong in clear planting areas; furniture and awnings must keep a continuous usable walking route.

## Near, middle, far
This version is a fictional SVG isometric adapter; the following are planned 3D LOD targets, not measured current performance.
- Near <500 m: readable silhouette and selective real relief, entries, sills, rails and service detail.
- Middle 500–1,500 m: keep major shape/roof and broad structural rhythm; replace tiny geometry with matching procedural surface patterns.
- Far >1,500 m / globe: mass, color family, silhouette and district-scale light only. No facade clutter or duplicate shadow work.
- Preserve alignment, datum, camera and appearance across tiers. Transition without obvious popping; prefer deterministic instancing. The starting target is 30k near / 1k far triangles per tile and ≤8 instanced draws per kit; measure actual 3D performance before changing those budgets.

## Light and atmosphere
Use one shared day/night, sky and exposure. Cast shadows consistently with the sun; contact shadows strengthen grounding, not gray wash. Maintain bright/dark hierarchy rather than increasing brightness overall. At night, windows may use stable illustrative groups of warm/neutral light; opaque stone stays dark. Never present synthetic occupancy as real activity. Weather affects lighting and visibility consistently, not through arbitrary flicker.

## Evidence and submission
All starter features remain **illustrative**. Future approved, rights-cleared source work distinguishes A (direct registered reference), B (compatible but uncertain), C (context only) and illustrative. Evidence must record source URL, rights/license, date, capture date when known, and what was actually observed. Do not infer a measured shape from a partial view. Use procedural defaults only for unknown portions, and label them. Don't publish copied images, private details or geographically registered data without separate rights and review.

Submit one scoped tile patch with exact baseline and feature IDs. Compare before/after using the same camera, distance, exposure and lighting. Include at least one close view and a tile-wide view; compare day and night for lighting work. Run `npm test` and `npm run validate`. Check overlaps, grounding, finite geometry, style and LOD; record performance or say it was not measured. Human review precedes merge. Only maintainers change shared kits/profile after checking several tiles.

## Fictional examples
**Good:** a 24 m high imaginary market has a low warm-stone base, rhythmic upper windows and a shading canopy entirely within its frontage. Its regular roof coping reads at wide scale; near-scale mullions disappear at middle distance while the dark window rhythm remains.

**Reject:** a fictional office gets oversized bright blue glass on every surface, roof equipment scattered through parapets, signboards blocking the footpath, and 3D window frames visible at globe scale. More objects do not make it more credible.

**Good:** a fictional residential courtyard connects all entries to one clear pedestrian loop; planted edges and sheltered seating respect openings and paths.

**Reject:** a random green carpet and floating decorative trees conceal broken entrances or unregistered roads. Fix the substrate first.
