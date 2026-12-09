# Aqua Quest v367: make the vent a part of the cup, not a floating target ring

Stage 1 archive, same glass used again to transport the manuscript. A closed wax membrane in a cast copper ferrule becomes a visible open bore. The indicator is the physical prop, not a generic circular button. The target becomes actionable only after the water fails to raise the float. Air escapes on the second fill, the float opens the door only after crossing its existing mark, and the original dry transport follows. No area, gate bypass, timer, Stage 4 edit, scientific model or save-format change.

## Reproduce
On the exact v366 candidate, hardlink/copy its deployable directory to a scratch folder. Apply:
`python v367-archive-wax.patch.py <v366 game> <scratch game> archive-wax-vent-ferrule-original-v367.webp`.
Scope: three existing presentation files, one added WebP, 597 byte-identical files. The isolated original art is a wax disc, bronze ferrule and its glass seating surface. Original transparent artwork SHA-256 faab300e7075c505086372a69d5f1a406f4cadbbb34ac6ab5860eaad2dbd085a. WebP SHA-256 5a32b238891626e5b5364231487ce15f826ba2c829c63ae44635e963d941c522, 21,138 B. Original stage art, other quests, model, evidence and user saves remain untouched.

## Verification
* New scenes: real browser input across Chromium and WebKit at 320/390/834. 44px minimum center and 12px off-center tap; keyboard Tab + Space with focus indication. No premature art opening, route grant, or moving to the next stage.
* At 390, sealed before/after fixed shots changed 911/786 px in the vent area, zero those outside. Open-state changes confined to vent and existing water/float/wire; inspected idle, failed, punctured, escaping air, rising float and opened gate.
* Packaged ZIP extracted and compared byte-for-byte. Fresh offline campaigns in both engines complete all seven main stages and six checkpoint revisits. The new full online run with all ten canal routes and other extensions has not qualified for release: unrelated input/navigation timeouts interrupted that run at different positions. Continue regression on the exact candidate; keep owner preview at v364 in the meantime. Physical iPad and children's first-use remain untested.
