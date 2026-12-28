# Synthetic camera-pose registration and comparison gate

This starter works only on **fictional local tile coordinates** (x right, y down, metres in an invented coordinate system). The module has no geodesy, GPS, provider-specific code, images, real landmark IDs, network calls, actual camera records, or public upload capabilities. It does not infer permission to map real places. Every output has an illustrative classification; A/B/C are internal toy-test quality classes and not real-world survey certification. Real-world mapping, source rights and geographic import would require a distinct approved workflow and compliance review. Do not use registry inputs to introduce private or sensitive coordinates.

## Why separate the source and the fit?

An observation can be valid even when its position is not. A static map center, search result URL or rendering pose is not a measured camera pin. Preserve immutable source evidence and store an independent estimate with method, bounds, orientation, and vertical-level status. Never mutate source IDs or silently fabricate coordinates. For published contribution prototypes use a fictional ID and a synthetic anchor only; any resemblance to real geography is unintended.

## Pipeline

1. Use a bounded list of independent synthetic landmark pairs `{id,source:[x,y],model:[x,y],sourceBound,modelBound}`. Bounds are explicit input tolerances in local units, not confidence intervals. Require at least three non-collinear consensus controls, preferably four or more distributed around the relevant tile.
2. `fitControls` fits a two-dimensional similarity transform (uniform scale + rotation + translation, no shear or reflection). For centered source `p` and target `q`, coefficients are `a=sum(dot(p,q))/sum(dot(p,p))` and `b=sum(cross(p,q))/sum(dot(p,p))`; the fitted model point is `[a*x-b*y+tx,b*x+a*y+ty]`. Deterministic pair hypotheses reject outliers within a user-set tolerance, then fit all selected controls. It returns excluded IDs and `unknown` for an inadequate consensus. This toy algorithm is intended for local, approximately rigid tile calibration, not projections or large-area surveying.
3. Residual RMS and leave-one-out RMS/max test internal consistency. Leave-one-out is `null` when its training set is too small or degenerate. The conservative planning bound adds the worst available fit/holdout residual to the largest control input bound, with source bounds scaled into the model. This is an engineering exclusion radius; it is **not** surveyed accuracy, a probability level, or proof against systematic bias. Leave-one-out is computed on consensus controls only; excluded controls still require review, not deletion from source evidence. Consider out-of-region extrapolation separately; a good fit inside controls does not prove alignment beyond them.
4. `registerAnchor` accepts explicit `kind:'observed-anchor'`, rejects a static center. Adds anchor uncertainty to the calibration planning bound. Heading is clockwise from local -y, transformed by angular rotation from the fit; pitch remains vertical inclination. If a reference orientation is unavailable, keep it unavailable.
5. `interpolateRoute` uses bracketed known anchors with a caller-supplied route-model tolerance and an explicitly compatible surface. Observed ordering and measured fraction are distinct methods. Linear fractions on curved paths are approximate and require enough tolerance to cover the departure from the chord; use piecewise brackets at turns. Reject extrapolated fractions, unknown level, and insufficient input. No automatic street snapping. A one-ended route is unknown by design here until distinct evidence is available.
6. `assessPose` checks tile extent, uncertainty extending past tile, rectangle footprints including the uncertainty ring, known compatible surface, finite orientation, method and review status. Default A is direct registered anchor within 6 synthetic metres, B a compatible pose within 12 synthetic metres, C context-only otherwise, `unknown` for missing position. These thresholds are demo choices, not city-wide accuracy. If any part of the uncertainty disk overlaps a footprint, exclude it from default comparison rather than inventing a corrected location. Underpass or multi-level mismatch also excludes it. All grades remain illustrative. Synthetic fixtures can exercise the logic, but a real system must independently verify licensing, acquisition and orientation provenance, actual camera levels, realistic error models and legal scope.

## Contribution record (example, fictional)

```json
{
  "id": "fiction-view-03",
  "classification": "illustrative",
  "source": {"kind": "synthetic-fixture", "rights": "original", "location": "fictional local units"},
  "registration": {"position": [100,80], "bound": 3, "method": "registered-anchor"},
  "heading": 90, "pitch": 0,
  "level": "same-surface-confirmed",
  "evidenceReviewed": true
}
```

Compare renders from the same pose, projection/FOV, exposure and framing. This module does not estimate lens/FOV, camera altitude, dynamic scene timing, or image pixels; those remain explicit unknowns unless independently specified. A numerical A/B gate cannot certify visual match or image permission. Keep C/unknown observations browsable as context without offering them as automatic comparison cameras.

Run `node --test camera-registration.test.js` in this isolated stage (or use the starter's normal test command after integration, matching its test import paths).
