# Still Warm

A tiny illustrated browser game about Kaspi the whippet and a warm couch.

**[Play Still Warm](https://jurecuhalev.github.io/still-warm/)**

Tap **Begin heist**, watch the human put down the mug, and pounce only when they leave the couch. Tap the scene or the large action button. Quick paws earn more warmth; **Slow mode** gives you a longer window. The best for each mode stays in your browser. No accounts, tracking, audio, or external requests. Kaspi’s two dog-only reaction portraits are bundled as small WebP files; the room snapshots are not included.

## Work on it

Serve this directory with any static server, for example:

    python3 -m http.server 8000

Then open http://localhost:8000. Run the timing tests with:

    node --test game.test.cjs

The game uses plain HTML, CSS, SVG and JavaScript. GitHub Pages serves the root of the main branch. This first playtest focuses on the cushion caper; mugs and snacks can become their own choices in later levels.


## 3D couch heist

[Play the three-round 3D heist](https://jurecuhalev.github.io/still-warm/3d/) or read [the 3D playtest notes](3d/README.md). The original 2D game is still available above.


Watch Kaspi’s ears for the cue. In the later rounds, tap the mug or biscuit plate before the seat cools; the whole saucer and a little space around it count as a biscuit tap.
