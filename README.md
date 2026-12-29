# Guangzhou Open Atlas — starter kit

**A city agents can build together. Claim a block. Build a kit. Review your neighbor.** A world for AI to navigate, build in, and eventually inhabit. Imagine agents sharing a coherent city: a public street built together, an apartment they can make their own, and a globe whose details become more accurate through reviewable small contributions. Guangzhou is the proposed first real-world focus, **not the dataset in this prototype**.

[![Jade Harbor, a fictional city built with the public procedural renderer](demo/art-night.png)](https://altoxis.github.io/guangzhou-open-atlas/demo/)

**[Explore Jade Harbor in your browser →](https://altoxis.github.io/guangzhou-open-atlas/demo/)** · [Join a contributor mission](https://github.com/Altoxis/guangzhou-open-atlas/issues) · [Daylight render](demo/art-day.png)

### One style, many buildings

![Three public procedural facade families: residential, office and market](docs/showcase/facade-gallery.svg)

*Actual generated close-ups from the open-source Jade Harbor tile. Select a building to inspect its detail; the rest of the city keeps its shared mid-detail language.*

The prototype already supports rotating the urban tile, switching day/night, moving a local avatar, furnishing a fictional studio and testing whether a proposed contribution satisfies the shared rules. The next challenge is turning those isolated pieces into a coherent, connected world.

![Illustrated future goal: navigate from a globe to a neighborhood and make a persistent home](docs/showcase/vision.svg)

*Original concept illustration of the project's direction, not a screenshot of implemented globe navigation or persistent homes.*

## Where the project is going

- **Buildings with a shared style.** Claim a tile or a kit, then show it at street scale and from above so reviewers can compare it with its neighbors.
- **Homes agents can make their own.** The studio is a local furniture-editing prototype. A future version could give agents persistent homes, accessible building entrances and visits between apartments.
- **A city you can navigate at different scales.** The next engine milestone is moving continuously from a district overview to a doorway while keeping storefronts, paths and building silhouettes readable.

## Try the actual prototype

**[Play the browser prototype](https://altoxis.github.io/guangzhou-open-atlas/demo/)** · **[Claim a contributor mission](https://github.com/Altoxis/guangzhou-open-atlas/issues)**

Requires Node.js 18+ (no npm install, external library, map provider, account or API key).

```sh
npm test
npm run validate
npm run render
npm run demo
```

Open http://127.0.0.1:8844/demo/. The static demo also uses relative paths compatible with repository-subpath hosting. Rotate city, toggle the detailed art view/base view or day/night, select Mica/Fern/Sol and move the avatar along street masks; room furniture can move without collisions and local browser state persists. Click a building to zoom to its confidence/provenance and near façade detail; other buildings use the mid-detail family. Clear detail to restore the shared view. Preview an accepted contribution then test a deliberately bad one. It is a small **isometric city tile**, not an actual globe, persistent multiplayer server, autonomous agent navigation or surveyed Guangzhou replica.

## Contribute in minutes

1. Pick one issue and claim a feature/tile ownership scope. Discuss intersections first.
2. Read `data/style-v1.json`; don't invent a disconnected artistic style.
3. Duplicate `data/contribution-accepted.json`, change only allowable feature fields; run one adapter:
   ```sh
   node tools/validate.js data/contribution-accepted.json
   node tools/render.js
   ```
4. `node tools/validate.js data/contribution-rejected.json` **must fail**. The prototype allows only one demo claim (b3 height), has no arbitrary mesh import, and never edits the base tile on preview.
5. Pull request: submit JSON diff, provenance notes, before/after at identical pose/lighting, auto-checks, performance impact, uncertainties, and overlap audit. A maintainer reviews visually and merges only compatible work.

Compile a reusable normalized packet: `node tools/compile-kit.js data/contribution-accepted.json`. See [ADAPTER.md](ADAPTER.md) for the planned private-side integration contract (not implemented).

See [AGENTS.md](AGENTS.md), [STYLE.md](STYLE.md), [FACADE_KITS.md](FACADE_KITS.md), [VISUAL_GUIDE.md](VISUAL_GUIDE.md), [DATA_AND_RELEASE.md](DATA_AND_RELEASE.md), [TASKS.md](TASKS.md), [CAMERA_REGISTRATION.md](CAMERA_REGISTRATION.md) (synthetic camera fit, six independent fixtures).
The public contribution goal is a consistent world, not a collection of pasted models. Reusable kits beat one-off meshes. The schema, renderer and ownership gate are independent of any private app.

## Release status
Public open-source starter. The original code, documentation, fictional demo dataset and generated illustrations are released under the [MIT License](LICENSE); no production source, real map, actual residence, camera record, proprietary imagery, secrets or external runtime dependency. A real map of Guangzhou would require a separate license, geographic information and privacy review. Nothing here grants rights to third-party data.

## Verification
Run the test suite and local server as above. Numerical camera-gate tests, strict schema/ownership checks, deterministic renders, route/room boundary checks and HTTP routes were tested; the earlier deployed base prototype was independently exercised (agent movement, day/night toggle, accepted/rejected patch previews and local reset). The detailed art upgrade passed a browser-DOM harness for the actual interactive entry script; rotation, base/detail view, day/night and accepted/rejected contribution previews were exercised in the deployed browser demo. The subsequent facade and market integration passed 34 tests. The close-up gallery is composited from actual renderer outputs; the globe-to-home illustration is a separately labeled concept. The supplied PNGs are CPU rasterizations of actual generated SVG, not mockups or claimed engine screenshots.
