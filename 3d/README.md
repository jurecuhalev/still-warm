# Still Warm: 3D playtest

A separate Three.js take on Still Warm. The room is seen at 42 cm, Kaspi's approximate eye level in the game. Wait for the human to leave, tap the couch or the big Pounce button, and Kaspi’s forepaws fly into view as the camera springs onto the cushion, the seat squishes, and the plush toy bounces. No movement stick or camera dragging. The mug is the timing cue; snacks and other spaces are not in this playtest.

- Play: https://jurecuhalev.github.io/still-warm/3d/
- Original 2D game: https://jurecuhalev.github.io/still-warm/

Serve the repo root with 'python3 -m http.server 8000', then visit '/3d/'. Test with 'node --test 3d/timing.test.mjs'. The scene uses procedural low-poly geometry. Three.js 0.180.0 is pinned on jsDelivr; a failed import or missing WebGL 2 keeps the 2D link available. No game state is sent to a service. Reduced-motion mode skips the camera jump and keeps the timing.
