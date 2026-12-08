# Interactive Figures: Many, Smooth, Quiet

In an interactive lesson, the figures do most of the teaching. The prose sets up a question, the figure lets the student answer it with their hands, and the prose then says what they just saw and why it has to be that way. Look at the best interactive explanations (Bret Victor's *Explorable Explanations*, Bartosz Ciechanowski's articles, Distill, Amit Patel's Red Blob Games, Nicky Case, Setosa's *Explained Visually*) and you'll notice three things they share:

1. **There are a lot of figures.** Nearly every idea gets its own, usually small and focused. Ciechanowski's articles have dozens.
2. **You touch the thing itself.** You drag the point, the vector, the weight. You don't hunt through a control panel for the slider that moves it.
3. **There is almost no text inside the figure.** Labels sit on the objects they name, and the explanation lives in the prose around the figure.

That is the standard here.

## How many

- **One figure per idea, not one per section.** If a section contains three ideas (what a projection is, why the residual is perpendicular, what happens when the vectors are parallel), it gets up to three figures.
- **A full lesson part typically has 8–15 figures, most of them interactive.** Two or three figures for a whole lesson is far too few. Every `<h2>` section has at least one, and the first thing in a new section is usually a figure.
- **Small and focused beats big and general.** Five small figures that each show one thing teach more than one "dashboard" figure with eight controls. If a figure needs more than two or three controls, it's probably two figures.
- **Reuse a figure as the lesson grows.** The same drawing can come back later with one more thing added (the projection figure returns with Gram–Schmidt's second step). The reader recognises it, and the only new thing is the idea.

## What makes an interaction teach

Every figure lets the student **change a cause and watch the effect**, and the effect is the idea. Pick the kind of interaction from the idea:

| Kind | Use when | Example |
|---|---|---|
| **Direct manipulation**: drag a point, a vector, a curve's control point | the idea is a relationship between geometric objects | drag b; its projection onto a and the right angle follow |
| **Scrubbing**: a slider over time, iteration or a parameter | the idea is how something evolves or depends continuously on a quantity | scrub through 50 gradient descent steps; shrink h and watch the secant turn into the tangent |
| **Stepping**: Step / Play / Reset | the idea is a sequence of discrete operations | one subtraction of Gram–Schmidt per click; one round of TCP per step |
| **Toggle / compare**: a segmented control between two cases | the idea is a contrast | SGD vs momentum on the same valley; L1 vs L2 ball |
| **Hover / inspect**: pointer over the figure shows a value | many values in one picture | hover a heat-map cell to see the attention weight |
| **Linked views**: two panels that move together | the idea is a correspondence between representations | drag a point in parameter space; the fitted line moves in data space |

Prefer **direct manipulation** wherever the thing being changed is visible: drag the vector rather than using two sliders for its coordinates. Use sliders for quantities that have no position in the picture (a learning rate, a noise level, a time).

**Start the figure in an interesting state.** On load it should already show the idea: the vectors at an angle that makes the projection clear, the learning rate where the oscillation has just started. Don't open on a degenerate case that the student must fix before anything shows.

**Give the student something to discover.** The prose before or after the figure asks a question that the figure answers: "What happens to the residual when b lies exactly along a? Drag it there and see." This lives in the prose or a short caption, not in a list of instructions inside the figure.

## Smoothness

An interaction that stutters or jumps feels broken, and the student stops playing with it.

- **Update continuously** on `input` (not `change`) and on `pointermove`. Dragging and scrubbing must redraw every frame.
- **Animate between discrete states.** When a toggle or a Step button changes the figure, interpolate from the old state to the new one over 250–600 ms with an ease-in-out curve (`F.tween`). A shape that teleports teaches less than one you watch move.
- **Animate transformations from the identity.** A matrix acting on the plane is shown by morphing the grid from untransformed to transformed (`F.tween` with t ∈ [0, 1]), with a replay control.
- **Play loops for processes.** Iterative algorithms get Play/Pause (`F.player`) at a speed the eye can follow (2–8 steps per second), plus Step and Reset.
- **Never reflow the page.** The figure's size is fixed by its viewBox; readouts have fixed widths (tabular numbers); nothing below jumps when a value changes length.
- **Respect `prefers-reduced-motion`.** `F.tween` and `F.player` already jump to the end state when it's set.
- **Keyboard and touch.** Draggable handles are focusable and move with arrow keys (`F.handle` does this); touch targets are at least 40 px; `touch-action: none` on the drawing so dragging doesn't scroll the page.

## Text discipline

Most of what goes wrong with lesson figures is text. Inside a figure there are only five kinds of text, and each must be short:

1. **Direct labels**: a word or symbol placed next to the object it names, in the object's colour: "a", "proj", "residual", "tangent". Put the label at the end of a curve or beside a point (`F.label`, `F.endLabel`).
2. **Live values** next to the thing they measure: "slope 2.00" beside the tangent line, "θ = 37°" inside the angle arc. A value floating in a side panel, away from what it measures, makes the eye jump.
3. **Axis names** with units, when there are axes.
4. **Control labels**: one or two words and the current value ("learning rate 0.12").
5. **A compact readout row** (`.readouts`), only for values that have no place in the drawing: `loss 0.031 · step 14`. No explanatory sentences under the numbers.

Not allowed inside a figure:

- **Legends.** Label the curves directly instead. If you have more curves than you can label, the figure is doing too much.
- **Paragraphs**, side-panel explanations, "what this shows" blurbs.
- **"Try this" lists.** One invitation, if needed, goes in the caption as part of a sentence.
- **Stat tiles with a sentence under each number.** The meaning of a number belongs in the prose.
- **Figure kickers and titles** ("Figure 3 · interactive", "Projection explorer"). The section heading and the prose already say what the figure is about.

## Captions

A caption is **one or two sentences** under the figure. It tells the student what to do or what they are looking at, and what to notice. It is not a legend.

✗ *"The blue line is the function f(x). The orange dashed line is the tangent at the point. The red dot is the point x₀, which you can drag. The green shaded region shows the error. The stat tiles on the right show f(x₀) and f′(x₀)."*

✓ *"Drag the point along the curve. The tangent is flat exactly where the curve turns around, and steepest where the curve is steepest."*

✗ *"Figure 4 shows the effect of the learning rate on gradient descent, with iterates in purple and contours in grey."*

✓ *"Raise the learning rate past 2/λ and the steps stop shrinking: each one overshoots by more than the last."*

Rules:
- **Never enumerate colours or line styles** ("the blue line… the dashed curve…"). If a reader needs to know which line is which, put the name on the line.
- **Don't start with "This figure shows" or "Figure N:".** Start with the action or the observation.
- **Say whether data is real** when it matters, in a few words: "(illustrative values)" or "(measured on MNIST, one seed)".
- **No more than ~40 words.**

## Colour

- **One colour, one role, for the whole lesson.** If the original vector is blue in the first figure, it's blue in every figure, in every equation where it's coloured (`\color{var(--blue)}` doesn't work in KaTeX, so use `.c-blue` spans in prose and the same token in figures), and in the prose: "the <span class="c-blue">vector a</span>".
- **Introduce a colour by using it**, in the prose and on the figure's direct labels. Don't add a separate colour-key row or legend.
- **Few colours per figure.** Ink for the base objects, one or two accent colours for what the figure is about, a muted grey for context (grids, ghosts of previous states). Colour draws the eye; if everything is coloured, nothing is.
- **Never encode meaning by red/green alone.** Use the template's palette (chosen to stay distinguishable for the common colour-vision deficiencies) and add a second cue (dashed vs solid, a label) where two colours must be told apart.
- **Read colours from CSS variables** (`L.css("--blue")`) and redraw in `L.onTheme`, so every figure works in light and dark mode.

## Drawing style

- **Thin, confident strokes.** Base lines 1.75–2.5 px, emphasis 3 px. Grids at 1 px in the faintest tone, and only when coordinates are read off the figure.
- **Ghosts for history.** Previous states (earlier iterates, the untransformed grid) in a faint version of their colour, so motion leaves a trail.
- **Equal aspect ratio for geometry** (`equal: true`), so right angles look right.
- **Generous margins inside the drawing**, so labels near the edge don't clip.
- **No decoration**: no drop shadows on shapes, no gradients, no 3-D effects unless the content is 3-D.

## Prose around the figure

- **Set up the figure before it, interpret it after.** The paragraph before poses the question; the paragraph after explains what the student saw and why it must be so, then generalises.
- **Refer to what's in it, not to its number.** "Drag b until it lines up with a: the residual vanishes." Not "As Figure 3 shows…".
- **Don't describe the figure in prose.** The student can see it. Say what it means.

## Patterns by topic

| Concept | Figure |
|---|---|
| derivative / limit | drag a point on the curve; a slider shrinks h; the secant turns into the tangent while the slope value converges beside it |
| projection | drag two vectors; projection, residual and right-angle mark follow |
| Gram–Schmidt | the projection figure again, now stepping through one subtraction at a time |
| matrix as transformation | drag the images of the two basis vectors; the grid and a shape morph from the identity |
| determinant | same figure; the unit square's image is shaded and its signed area printed inside it |
| eigenvectors | rotate a probe vector; Av is drawn from its tip; both turn the accent colour when they line up |
| SVD | the unit circle is rotated, stretched and rotated in three animated stages; sliders for σ₁, σ₂ |
| gradient descent | contour plot; drag the start point, scrub the learning rate, play the iterates; toggle a second method on the same valley |
| distributions | drag the parameters directly on the density (the mean as a handle on the axis); sample and histogram live |
| Bayes | a unit square split into prior and likelihood areas that resize as you drag the probabilities |
| algorithms | Step / Play through every operation; the data structure redraws with the changed part highlighted |
| networks | drag a weight's value; the activations and the output update along the graph |

## Implementation notes

The template runtime (`templates/html-lesson/lesson.js`) provides `L.plot` and the `F.*` helpers: `F.handle` (draggable, keyboard-accessible), `F.label` / `F.endLabel` (direct labels), `F.tween` (eased animation), `F.player` (play/pause/step loop), `F.hover` (pointer position in data coordinates), `F.seg` (segmented control). See `formats.md` §3 for the figure markup and the self-test that every figure must register.
