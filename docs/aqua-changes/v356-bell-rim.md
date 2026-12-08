# v356 game-art integration candidate — the old bell glass's actual rim grips

Apply v354 archive-scroll then v355 skywalk-wheel to the immutable v353 private source as previously documented. From that exact v355 tree, apply `v356-bell-rim.patch` at the served root. Match all three pre/post SHA-256 values in the scope manifest. This changes only `cistern.html`, `cistern.css`, and `cistern.js`; the dedicated source remains separate from the older repository demo.

- Remove the always-on arrows offset outside the glass. Riveted-looking existing painted bronze rings now sit on its two actual lower rims. They are part of the glass transform at rest, during lift and after the release, using the game's owned existing material; no new raster or illustration is claimed.
- Hover/focus exposes a small directional affordance next to that rim, with original keyboard controls and wide touch zones. Active grip lighting clears on release, cancellation or closing the recess. No model, save key, puzzles, branches, time limits, private hosting or Stage 4 change.
- Same contained air puzzle: lifting away from the float releases bubbles that miss; retrying into the float raises it and rings the bell. Both independently viable sides and original controls are retained.
