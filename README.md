# Still Warm

A tiny illustrated browser game about a whippet and a warm couch.

**[Play Still Warm](https://jurecuhalev.github.io/still-warm/)**

Tap **Begin heist**, watch the human put down the mug, and pounce only when they leave the couch. Tap the scene or the large action button. Quick paws earn more warmth; **Slow mode** gives you a longer window. The best for each mode stays in your browser. No accounts, tracking, audio, or external assets.

## Work on it

Serve this directory with any static server, for example:

    python3 -m http.server 8000

Then open http://localhost:8000. Run the timing tests with:

    node --test game.test.cjs

The game uses plain HTML, CSS, SVG and JavaScript. GitHub Pages serves the root of the main branch. This first playtest focuses on the cushion caper; mugs and snacks can become their own choices in later levels.
