# AQUA QUEST v348 candidate — open sluice waymark

The step reveal is the reward for water reaching the float. Removing the big circle over its middle leaves the painted stairs visible. A small, warm bronze sign on the upper-right side is revealed by the same already-existing exit condition, inside the same anchor. Its shape is a native SVG detail, not painted raster artwork. The tappable entry remains 110 × 121 scene units, the sign is pointer-transparent and never visible with the gate closed. Save format, physics, route count, control and stage 4 remain untouched. No generated raster was shipped.

- Exact parent ffa02669c477e4135d5f0939728b3654c8de290d, candidate 6756a494ef6902fab4964ac94080ec8adf1a0d02. Only dist/reservoir.html changed. 587 source blobs verified, including 586 exact HTTP test files.
- Source-only fast-forward, private access verified. Owner trial remains on v347; v348 is an improvement candidate, not a published version. Source patch is `docs/aqua-changes/v348-reservoir-waymark.patch`.
- Mobile design judgement: the stair shape reads better. The new arrow is only about 6 px wide at 390 px viewport, too subtle as the sole first-use cue. Next: a brighter/bolder arrow in the same jamb and better separation from surrounding bronze, without overlaying the stair again. Do not count acceptance before revisiting this at phone and iPad sizes. Physical iPad and children's first play remain untested.

## Verification 2026-12-08 03:32 UTC

Chromium 390 and WPE WebKit 834, real unseeded HTTP campaign: both seven contiguous stages, ten optional locations, saves/reopen/reset, six forward routes and six revisit checkpoints passed. The Stage 5 marker stays absent when locked, the painted stairs appear only after the existing water solution, and the original exit centre tap opens Stage 6 on both engines. Same save data before/after comparison. Pixel change >6, stair centre cleared / sign / outside: Chromium 288 / 241 / 0; WebKit 1334 / 988 / 0. Proof ZIP SHA-256 53c08bba9ff9b7ffcfaf4baf39393c9a6343638b0120c4399e8e7761231577f4.

Saved draft Sites v348 appgprj_6b0e87b56b588191a280198af4a87e27~appgver_ffe088f185448191817062fbdf8dac09, source exact and SHA-256 c581e02c02ba63e387a419a0ab7bfb671bf525323f0ca617c7ab51f96d142d04, 12,421,120 bytes / 587 files. Independently re-read; no deployment. Re-verified owner-only custom revision 1 and the v347 deployment unchanged. No general release or main merge.
