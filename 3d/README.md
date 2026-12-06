# Still Warm: 3D couch heist

A three-round, third-person Three.js game. Tap the couch or hit **Pounce** when the human leaves. The earlier the tap, the more warmth you bank. Kaspi crouches, springs from his hind legs, and catches the cushion with his front paws first. In round two you can slurp the foam from the mug, and in round three you can swipe the biscuit. Tap a prop or use the matching button. Both the mug and the biscuit plate accept taps on and just around their saucers, even if your thumb misses the model. A detour costs time while the cushion is cooling; a completed detour earns loot even if you miss the seat. The final score adds warmth and loot across all three attempts. Watch Kaspi sneak a peek while pretending to nap, lap the foam, and pat the cushion before curling around his hippo.

- Play: https://jurecuhalev.github.io/still-warm/3d/
- Original 2D game: https://jurecuhalev.github.io/still-warm/

Serve the repo root with 'python3 -m http.server 8000', then visit '/3d/'. Test with 'node --test 3d/*.test.mjs'. The scene uses procedural low-poly geometry. Three.js 0.180.0 is pinned on jsDelivr; a failed import or missing WebGL 2 keeps the 2D link available. No game state is sent to a service. Reduced-motion mode skips the camera jump but keeps the round and scoring rules.

The animation plays at a more relaxed pace; a successful tap still scores immediately. Select a single round to practice without affecting your best heist, opt into sound, or pause and resume with the same warmth and loot. Keyboard shortcuts: P to play or pounce, B for the bonus, Esc to pause. The normal three-round heist ends with a score breakdown.
