# Reusable façade and market kits

Original synthetic MIT-licensed code, integrated in the interactive Jade Harbor art mode. The tile schema and style-v1 profile have not changed. No real storefronts, location, assets, branding or occupancy are asserted.

- `src/facade-variation.js` exports `AtlasFacade.planFacade({kind,span,height,role,seed,face,lod,night},style)`. Residential, office and civic faces use a coherent base/body/crown family, stable seed and canonical face key. Returns bounded ordered local semantic rectangles in metres as `plan.parts`. The renderer interprets `depthM` as a semantic hint; the SVG does not protrude.
- `src/market-facade.js` exports `AtlasMarket.planMarketFacade(args,style)`, returns the same local rectangle vocabulary. Only market podiums with long enough spans get the storefront rhythm, blank fascia and varied window, shutter and abstract display motifs. No new navigation facts or actual merchant identity.
- Art view uses mid-detail on the rest of the tile; click a building to zoom and use near detail on that selected feature only. Clear detail restores the full tile. Base view remains the previous simple fixture. Day/night changes palette only, not actual geometry or positions.
- The receiving renderer validates every emitted rectangle against the current face envelope, uses the shared style and stable tile/feature/edge IDs, and mutates neither the tile nor accepted patch data. Near/mid/far budgets are semantic SVG estimates, not native GPU measurements.

Run `node --test tests/facade.test.js tests/market-facade.test.js tests/hero.test.js tests/interactive.test.js` for deterministic geometry, local bounds, LOD, selected-feature isolation, art/base view and interaction checks. Submit one reviewed reusable kit with same-angle before/after and provenance. No custom executable code or external assets are accepted by the data-only contribution packet.
