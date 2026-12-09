# AQUA QUEST v351 candidate: seats of the two basins in Mirror Tower

The stone feet looked as if they were standing above a flat drawn grid. Replace those lines with damp slabs and dark, low floor-only contact shadows. Reuse the original flagstone illustration from the neighboring roof and use a darker blue-green overlay for the unexposed tower, rather than producing an unrelated new surface. Shadows are clipped to the scene floor at y=399. All water geometry, movable components, lamp, navigation, Stage 4, unlock rules, saves and touch areas retain the existing sources. This is an integration improvement, not newly generated original objects or acceptance of all art.

- One changed source file, dist/basin.html, source 830ca5cddf5324a6e9385263d34adeabdee993fb, parent live v350 9605ef843579ddcb986c35671fbcb2f51fdece11. 587 Git source and archive members match, 586 served.
- Saved v351 appgprj_6b0e87b56b588191a280198af4a87e27~appgver_6ba537f18a008191854759ebb39e3802, normalized 12,421,120 bytes SHA-256 0baf9c7904c0362d6d768a8363f2fb79a0aae5d1894e2e6a1349b19097e24573, no deployment. Keep this individual change out of live until a meaningful grouped milestone. Owner-only preview remains v350.
- Frozen lamp-off and naturally solved lamp-on comparisons are from the same actual save condition. Original floor lines are temporarily displayed in the comparison only; neither game progression nor data is seeded to reach the chamber. The active tap still uses its original 124 × 124 SVG control, with no decorative overlay hit.

## Exact current verification
Both Chromium 390 and WPE WebKit 834 over HTTP: one uninterrupted real play-through of the seven main stages and ten existing side locations, reset, six forward links and six checkpoint reopen paths. Mirror Tower false check, equal but unconfirmed, verified successful check, reset, and reload behaved exactly as before; actual tap hit unaltered. Each off/on pair changes 7,011 scene pixels in Chromium, 34,235 in WebKit; zero outside the intended stone floor at threshold >7 RGB. Reviewed the mobile solved scene and tablet-width unlit scene. No physical iPad, offline raw-file WebKit, or first-play children results.
15f1c050f4da0aba32cf3a75b6a322a8af08f75c3f3b1fec393b7a6a9e699ae7  observation/chromium.log
02eed3abeefa0c6ca61bdff98b6672ab389fafff4f465745289aab1c8112f18e  observation/webkit.log
