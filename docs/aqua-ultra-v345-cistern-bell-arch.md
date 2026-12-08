# Aqua Quest v345: cistern bell entrance

The existing optional bell in stage 2 now sits under a beveled, carved limestone arch and sill, replacing three flat vector contours. The new image is 440 × 428 (7,342 bytes), rendered within the previous 110 × 107 scene coordinates. The existing bell, label, glow, keyboard target, and 118 × 118 scene hit box were retained. No gameplay, save schema, progression, CSS or JavaScript change.

- Source: `ea3670217e21c4273e88e0a6a6cfcbe7452dcd84`. Previous source: `5e86072cbfb1c5743ed7afc3ace71d2091e99a0f`.
- Saved Site version: `appgprj_6b0e87b56b588191a280198af4a87e27~appgver_8243c9ddd2f48191ac8cf3491eada4ed`. 584 files verified against the local tree; no deployment. The owner-only preview remains on v344.
- Chromium 390px and WPE WebKit 834px on loopback: Stage 2 hose/pump, bell entry, two legitimate bell actions and the intermediate miss, save/reopen and reset all passed. The new image decoded and both before/after states retained target geometry and serialized saves. In the completed-bell comparison, only mask-local pixels changed at a threshold of 7 in both engines. The ready Chromium frame also had minor transient pixels elsewhere; the ready WebKit frame did not.
- Full campaign retest against v345 and real iPad/child first-use checks are not complete. No release.
