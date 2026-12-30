I once sent the mechanical bird from the homepage through a full halftone screen. In my favourite proof, every metallic plate on the wings still reads cleanly from a distance, yet breaks into offset layers of coloured dots up close. In the coarser proof, the delicate metal ring around the eye nearly vanishes into the grid.

::print-compare

When I started `paperprint-fx`, I wanted to settle one deceptively simple question: if a single black dot has to carry a shade of grey, how big should it be?

## Thinking in area

Divide the paper into square cells and look at just one. Suppose the darkest dot has radius R and we want half its visual area. Halving the radius intuitively leaves only a quarter of the area, so keeping half the area requires a radius of roughly 0.707 R.

::dot-area

In monochrome mode, I weight red, green and blue by 0.299, 0.587 and 0.114 for luminance, then subtract that from `1` to obtain target `coverage`. Once pixel coordinates are recentred, rotated and mapped into the dot grid so `local - center` gives the distance to the cell’s dot centre, `channelDot` below turns `sqrt(coverage)` into a radius, folds in ink bleed (`uInkBleed`), edge softness (`uSoftness`) and optional pointer sway (`lively`, switched off for these still proofs), and anti-aliases the rim with `smoothstep`.

::ink-code

The shader hides a detail that static diagrams rarely show: every fragment samples colour at its own texture coordinate. Over a flat grey patch, every pixel in a cell computes the same radius, whereas across a sharp feather edge the radius changes mid-cell—which is why contours can slice a dot clean in half.

The area analogy only goes so far. Dots touch cell borders, bleed swells their footprint, edges feather softly and paper tint shifts the final value; even a circle half a cell wide in radius still leaves the four corners bare. These parameters serve as expressive visual controls, not a press calibration curve.

## Four screens at four angles

For colour, the brightest RGB channel `max(R, G, B)` tells us how much white remains, so `K = 1 - max(R, G, B)` gives the black ink estimate; dividing the remaining deficits `(1 - R - K)`, `(1 - G - K)` and `(1 - B - K)` by `(1 - K)` then separates cyan, magenta and yellow. These proofs rotate C, M, Y and K to 15°, 75°, 0° and 45° respectively, so even a flat red patch reveals two distinct dot angles crossing each other.

Each ink pass multiplies the current base colour by the pigment and mixes according to that layer’s coverage, which means warming the paper tint shifts even the brightest highlights. Zooming in is only half the inspection—zooming back out matters just as much, because browser resampling can introduce moiré ripples that never existed in the source render.

::print-gallery

## Why only the sun wears the screen

When it came time to assemble the homepage, leaving the full four-colour WebGL screen off the bird was an intentional act of restraint. Because the 3D bird constantly flaps, scales and rotates under pointer input, wrapping it in a fine halftone grid produces temporal shimmer and moiré that pull the eye onto the surface texture and wash out the subtle glints along its eye ring, pivots and metallic feathers.

Instead, I kept crisp continuous shading on the moving bird and moved the print language behind it to anchor the page. The static vermilion sun runs in a lightweight Canvas 2D pass: it fills an orange-red disc and uses `destination-out` to punch out tilted rows of circles that grow towards the bottom, so the gradual fade is simply the warm paper showing through.

::link-flight
