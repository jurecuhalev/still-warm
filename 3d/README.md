# Still Warm: 3D playtest

A separate Three.js take on Still Warm. The camera starts behind Kaspi so you can see the brindled whippet fake a nap, perk up and leap. Wait for the human to leave, then tap the couch or use the Pounce button. The camera follows Kaspi onto the squishy cushion and Kaspi draws the plush toy close and curls up. The handmade room uses woven fabric, window light, and original faceted meshes. If you jump early, the human waves Kaspi off and the whippet backs away. No movement stick or camera dragging. The mug is the timing cue; snacks and other spaces are not in this playtest.

- Play: https://jurecuhalev.github.io/still-warm/3d/
- Original 2D game: https://jurecuhalev.github.io/still-warm/

Serve the repo root with 'python3 -m http.server 8000', then visit '/3d/'. Test with 'node --test 3d/timing.test.mjs'. The scene uses procedural low-poly geometry. Three.js 0.180.0 is pinned on jsDelivr; a failed import or missing WebGL 2 keeps the 2D link available. No game state is sent to a service. Reduced-motion mode skips the camera jump and keeps the timing.
