# Figures: One Insight Each, Built Like the Best Explainers

This file applies to every figure the skill makes: interactive HTML figures, matplotlib PNGs in a terminal lesson, PDF and slide figures, notebook plots. The HTML-specific parts are marked.

## The failure this file prevents

A figure quota produces filler. You get a plot of the formula that was just written, a loss curve going down, a box diagram that repeats the paragraph in rectangles, and a slider that changes one number in a corner. These figures look busy and teach nothing, and a lesson full of them is worse than a lesson with none, because the student learns to skip figures.

The opposite failure is a lesson with no picture at the one place where the picture *was* the explanation.

The rule that avoids both: **a figure exists because an insight can be seen.** Good lessons contain many insights that can be seen, so they have many figures. The count is an outcome, never a target.

Think of 3Blue1Brown, StatQuest and Veritasium. Nobody remembers their figures as "illustrations". You remember the grid shearing, the residuals turning into squares, the slinky hanging in the air. Each picture *is* the argument. That is the standard.

## 1. Plan the insights before drawing anything

Before writing any figure code, go through the component map. For each idea, ask: **is there something here the student could see that would make this obvious, or make them believe it?** For every yes, write a figure card in your working notes (not in the lesson):

```
insight:  the residual is perpendicular to a, wherever b is
see it:   the right-angle mark stays square while b is dragged anywhere
draw:     a, b, b's shadow on a, the residual from the shadow up to b
control:  drag b (the cause). Nothing else.
states:   b at 45°; b almost along a (residual tiny); b perpendicular to a (shadow vanishes)
predict:  "Where must b be for its shadow to vanish?" (asked in the prose before the figure)
key:      a, b, shadow, residual: four objects, so a legend or four direct labels
```

- **insight** is one full sentence about the subject, not about the figure ("the residual is perpendicular", not "shows the projection"). In HTML it goes in the figure's `data-insight` attribute; `lint_prose.py` and `figure_review.py` read it.
- **see it** names the visible feature that carries the insight. If you can't write this line, because the picture would only illustrate what the sentence already says, **there is no figure**. Use a worked example, a table or a paragraph instead.
- **states** are the two to four moments worth seeing. They become preset buttons and review screenshots.

**How many.** A core component usually has one or two insights that can be seen. A definition or a bookkeeping step usually has none. A full lesson part on a geometric or dynamic topic (linear algebra, optimisation, probability, signals) typically ends up with 6–12 figures. A part about algebraic manipulation might have two, and that is correct. Never add a figure to fill a section that has none, and never drop a real insight because its section already has a figure.

## 2. What a visual argument looks like

| Kind | The picture shows | Examples |
|---|---|---|
| **Invariance** | something stays fixed while everything else moves | the right angle of a projection; an eigenvector staying on its line while A acts; the determinant as an area that the shear does not change |
| **Mechanism** | the computation itself, drawn on the data | residuals as segments and their squares as actual squares, whose total area *is* the loss; Bayes as the area of a rectangle split by the prior and the likelihood; convolution as the flipped kernel sliding, with the overlap shaded |
| **Approach** | a sequence converging to the thing being defined | a secant turning into the tangent as h shrinks; binomial bars settling onto the Poisson; a histogram becoming the density as n grows |
| **Contrast** | the same setup with one thing changed | the L1 diamond touching the contour at a corner vs the L2 circle touching it anywhere; SGD vs momentum on the same valley |
| **Correspondence** | two linked views of one object | a line through the data ↔ a dot on the loss-vs-slope curve; a point in parameter space ↔ a fitted curve in data space |
| **Stages** | a process broken into steps, one change per step | SVD as rotate → stretch → rotate; one Gram–Schmidt subtraction per Step; one round of message passing |
| **Accumulation** | many small pieces adding up to something big | Riemann rectangles filling the area; a random walk's spread growing like √n; gradient contributions summing over a batch |
| **Breaking point** | dragging until an assumption fails, and watching the method fail | a learning rate past 2/L, so the iterates fly apart; Newton's method starting near a flat spot; a covariance matrix losing rank |
| **The real thing** | the physical object the maths describes, when it carries the logic | GPS spheres intersecting; a spring's restoring force; light bending at an interface |

**These are not intuition. Don't make them:**
- **A plot of the formula you just wrote**, with no question attached (a graph of e^{−x} under "e^{−x} decays").
- **A result curve with no mechanism behind it**: loss against iterations, accuracy against epochs, error against n. Such a plot is fine as *evidence*, placed after the figure that shows why. It is never the explanation.
- **Boxes and arrows that restate the paragraph**, or the section outline drawn as a flowchart. Diagrams earn their place for real structure: data flow, an architecture, a protocol's message order.
- **Generic scattered "data"** that doesn't show the specific effect being taught.
- **A dashboard**: many panels and many controls, with no single thing to notice.
- **A control whose effect is not the idea**, such as a point-count slider on a figure about the mean, or a colour toggle.
- **An opening state that shows nothing**, so the student has to hunt for the interesting case.

**The deletion test:** if removing the figure loses no insight, delete it.

## 3. What the best explainers do, and how to borrow it

**3Blue1Brown**
- **The picture is the mathematical object, not a drawing about it.** A 2×2 matrix *is* the two places where î and ĵ land, and the grid follows them. Draw the object so that the definition can be read off the picture.
- **Change continuously, starting from something known.** Morph the grid from the identity; scrub h down to 0; grow n. The student watches the idea happen instead of being shown its end state.
- **Colour binds symbols to shapes.** The vector that is blue in the figure is blue in the equation (`.c-blue` spans on the terms) and in the prose. Colour the terms of the key equation to match the parts of the picture.
- **One new element at a time.** Earlier elements fade to grey ghosts, so the newest thing is the brightest thing.
- **Concrete first.** Use a specific matrix with integer entries and a specific point, before any letters.

**StatQuest**
- **One tiny dataset, reused.** Five to nine points with clean numbers, the same in every figure of the lesson, so only the idea changes between figures.
- **Draw the arithmetic on the data.** Each residual is a vertical segment; each squared residual is a real square on that segment; the sum is a bar that grows as the squares are added. The loss stops being a symbol and becomes an amount of ink.
- **Build up in steps.** Each Step adds one element: the data, a guessed line, the residuals, the squares, the total. The prose names each step.
- **Link the parameter to the loss.** As the slope slider moves, a dot traces the loss-vs-slope curve beside the data. The best line and the bottom of the curve are visibly the same moment.

**Veritasium**
- **Ask for a prediction before the reveal.** The prose asks the question, and the student answers it with the figure: pressing Play, or dragging into the case. A wrong prediction followed by the reveal teaches more than either one alone. This doesn't conflict with "open on a state that shows the idea" (§4): a prediction figure opens on a clear *setup*, the start of the process with the question visible in it, and every other figure opens on the insight itself.
- **Make the surprising case one click away**, as a preset: "flat but not a turn", "more data, worse fit".
- **Use real objects at real scales** when the maths is about them.

**Distill, Bartosz Ciechanowski, Red Blob Games**
- **Many small figures, each building on the last.** The same drawing returns with one thing added, so the reader recognises the figure and sees only the new idea.
- **Small multiples for comparisons**, with linked hover between views, and numbers in the prose that can be scrubbed.

## 4. Controls that invite play (HTML)

- **Name every control fully: symbol, plain meaning, current value and unit.** For example "η learning rate 0.12" or "n samples 40". Markup: `<label class="ctl"><span class="sym">η</span> learning rate <input type="range" …><output for="…"></output></label>`.
- **Choose the right kind of control.**
  - Drag the object itself whenever it is visible in the picture.
  - Use a slider for a quantity with no position in the picture (a rate, a noise level, a time).
  - Use a segmented control for discrete cases.
  - Use Step / Play / Reset (`F.player`) for processes.
- **Make the range the interesting range.** If the insight involves a breaking point, put it inside the range, not at the far end. Use step sizes that land on clean values (`numbers.md`).
- **Always register the cases worth seeing** with `L.figure(id, { states })`: two to four named moments such as "too small", "just right" and "diverges". The self-test checks that each draws a different picture, and the review screenshots each one.
- **Add preset buttons (`F.presets`, same object) when the cases sit on a continuous control or a drag.** That way the student can reach "just past 2/L" in one click instead of hunting for it. When the control is already discrete (a segmented control for n = 5 / 20 / 2000), the buttons would only repeat it, so register the states and add no buttons. The opening state may be one of the presets; the review merges identical panels.
- **Exact values in presets:** a slider rounds to its step, so `F.fire(input, 4/9)` lands on 0.44. Keep the exact value in your own variable, show it with `F.put(input, 4/9, "4/9")`, and redraw.
- **Open on a state that already shows the idea.**
- **Use at most three controls, plus presets.** A figure that needs more is two figures.
- **Drive linked panels from one state.** When one control moves two views (data and likelihood, path and rate), keep one state object and one `draw()` that redraws both panels (`.fig-row` lays them side by side), so the two views can never disagree. Bind sliders after every control and panel they touch exists, because `L.slider` calls its callback at once.
- **Update continuously** while the student drags or scrubs, and **tween** between discrete states (§6).
- **Make dragging reversible.** If the student can drag things away from the interesting configuration, give a "start" preset or a Reset button.

## 5. Labels, legends and keys

Every mark in a figure must be nameable by the student: each curve, colour, dash style, shaded region and marker.

- **Label directly when the labels have room:** a word in the object's colour at the end of a curve or beside a point (`F.label`, `F.endLabel`). Direct labels read fastest. Use them even for three or four curves when they fan out cleanly.
- **Use a legend when direct labels would collide or be ambiguous**, when a style carries meaning (dashed means prediction, faint means the previous step, shaded means the error region), or when the data moves so that no label position stays clear. Annotations such as a gap segment, an optimum marker or a limit line are labelled where they are; they are not legend entries.
  - In SVG with data that stays put, use `F.legend(P, items, "tr", layer)` inside the plot, in a corner the data never reaches in any state.
  - When the data moves, or for canvas, 3-D or Plotly, use a `.key` row in the control bar. This is the safe default.
  - In matplotlib use `ax.legend(frameon=False, loc=…)` in empty space, or `fig.legend` above the panels.
- **The legend must match the drawing exactly:** the same colour, dash, width and marker, in the same order as the objects appear.
- **Legend names are the names used in the prose and the presets** ("momentum", "plain SGD"), not variable names.
- **Label axes with the quantity and its unit** (`P.axisTitles("rate λ (requests per minute)", "log-likelihood ℓ(λ)")`). Place ticks on clean values. Put live values next to the thing they measure (`F.val`).

**Placing text.** Almost every defect the review finds is text in the wrong place: a label on a curve, a legend over the data, a value clipped at the frame. So:
- Before placing a label, find the empty region of the plot in *every* state, not just the opening one.
- Give readouts that change (a slope, a rate, ℓ(λ)) a fixed spot in an empty corner, so they don't chase the data.
- A label that follows a moving object flips to whichever side is away from the curve it marks (see the slope label in the template's example).
- Leave headroom: set the y-range about 10–15% above the tallest thing drawn in any state, so labels and legends have space.
- Use per-side padding (`pad: [top, right, bottom, left]`) when one axis has long tick labels.
- **The caption never lists colours.** That's the legend's job. The caption says what to do and what to notice.

The following never go inside a figure:
- paragraphs or side panels of explanation;
- "try this" lists;
- figure titles or kickers ("Figure 3 · interactive");
- stat tiles with a sentence under each number.

## 6. Smoothness (HTML)

An interaction that stutters or jumps feels broken, and the student stops playing with it.

- **Redraw continuously**: on `input` (not `change`) and on `pointermove`.
- **Animate between discrete states.** Interpolate over 250–600 ms with an ease-in-out curve (`F.tween`). A shape that teleports teaches less than one you watch move.
- **Animate transformations from the identity**, with a replay control.
- **Give iterative processes Play / Pause / Step / Reset** (`F.player`), at 2–8 steps per second.
- **Never reflow the page.** The figure's size is fixed by its viewBox, and readouts use fixed-width tabular numbers.
- **Respect `prefers-reduced-motion`.** `F.tween` and `F.player` already handle it.
- **Support keyboard and touch.** Handles are focusable and move with the arrow keys (`F.handle`), touch targets are at least 40 px, and the drawing has `touch-action: none`.

## 7. Colour and drawing style

- **One colour per role, for the whole lesson**, the same in the figures, the equations and the prose. Introduce a colour by using it, and keep it. The palette has six hues. When a lesson has more roles than that, keep colour for the roles the student must track across figures (the vector, the gradient, the method being taught), and draw everything else in ink or grey, telling those apart by dash, marker or label.
- **Never put blue next to teal, or red next to amber**, in the same figure: in the light theme they are too close to tell apart. Good adjacent pairs are blue/amber, blue/red, purple/green and ink/any accent.
- **Use few colours per figure.** Ink for the base objects, one or two accents for what the figure is about, and grey for context (grids, ghosts of earlier states). If everything is coloured, nothing stands out.
- **Never encode meaning in red versus green alone.** Use the template palette and add a second cue: a dash, a marker or a label.
- **Read colours from CSS variables** (`L.css("--blue")`) and redraw in `L.onTheme`.
- **Use thin, confident strokes:** 1.75–2.5 px for base lines, 3 px for emphasis, 1 px for grids, and grids only when values are read off the figure.
- **Use an equal aspect ratio for geometry**, so right angles look right.
- **Leave generous margins** so labels don't clip.
- **No decoration:** no shadows, gradients or 3-D effects, unless the content is 3-D.

## 8. Prose around the figure

- **Before the figure, pose the question it answers**, often as a prediction: "Before you drag anything: where must b be for its shadow to vanish?"
- **After the figure, say what the student saw and why it has to be that way**, then generalise. Don't describe the figure; the student can see it.
- **Refer to what is in the figure, not its number:** "drag b until it lines up with a", not "as Figure 3 shows".
- **Captions are one or two sentences, at most about 40 words.** Start with an action or an observation, not "This figure shows". Add "(illustrative values)" when the data isn't real and that matters.

## 9. Look at every figure before delivering

The lint can check that each figure states an insight. It cannot tell whether the picture delivers it. You can, so look.

- **HTML:**
  1. Register the states of every interactive figure (`L.figure`).
  2. Run `python3 scripts/figure_review.py <lesson>/index.html`. It screenshots each figure alone, in every registered state (identical states merged), and writes one sheet per figure plus a `review.md` listing the insights.
  3. Read every sheet.
  4. Run it once with `--dark` and look at the sheets again.
  5. After fixing a few figures, recheck just those with `--only id1,id2`. `review.md` keeps the others.
- **Static figures** (matplotlib, PDF, slides): Read each PNG after rendering it.

For each figure, answer the six questions in `figure_review.py`:
1. Cover the caption: does the picture alone carry the insight?
2. Do the states differ in exactly the thing the insight is about?
3. Does it show the mechanism, or only a result?
4. Can every mark be named, with nothing overlapping or clipped?
5. Are the controls named, given useful ranges, and does the opening state show the idea?
6. Would the lesson lose anything without it?
7. Is the insight true? Does the picture actually behave as it claims?

Then rebuild or delete each figure that fails. Deleting a weak figure is a good outcome, not a loss.

**This step is load-bearing.** The automated checks pass figures whose labels overlap, whose states look alike to the eye, and whose insight is false. In testing, a figure claimed momentum "cuts along the valley floor" while its own picture showed the path swinging wider. Only looking caught it. When the picture disagrees with the claim, the picture is the evidence: fix the claim (and the prose), or fix the code.

## 10. Patterns by topic

| Concept | Insight | Figure |
|---|---|---|
| derivative | the slope at a point is what the secants' slopes approach | drag the point; slider shrinks h; the secant turns into the tangent while its slope value settles beside it; presets: h large, h small, a corner where it doesn't settle |
| projection | the residual is perpendicular, wherever b is | drag b; shadow, residual and right-angle mark follow |
| least squares | the best line is the one whose squares have the least total area | StatQuest: fixed 6 points, drag the line; residual squares drawn on the data; linked panel traces total area against slope |
| matrix as a map | a matrix is where î and ĵ land | drag the two images; the grid and a shape morph from the identity |
| determinant | det is the signed area of the unit square's image | same figure, the square's image shaded with its area inside; preset "flips" (negative) and "collapses" (zero) |
| eigenvectors | some directions are only stretched | rotate a probe v; Av drawn from its tip; both light up when they line up |
| SVD | every matrix is rotate, stretch, rotate | unit circle through three animated stages; σ₁, σ₂ sliders |
| gradient descent | too large a step overshoots more each time | contour valley; drag the start, scrub η, play iterates; presets below, near and above 2/L; toggle momentum (legend: plain, momentum) |
| regularisation | L1 lands on corners, so weights become exactly 0 | the loss contours meeting a diamond vs a circle as λ changes |
| distributions | parameters move and stretch the shape | drag the mean on the axis and the spread as a handle; samples rain into a histogram under the density |
| maximum likelihood | the best λ makes the observed data least surprising | bars of the observed counts with the model's pmf over them; drag λ; the product of the matched heights (log-likelihood) traced in a linked panel |
| Bayes | the posterior is the share of the "positive" area that is truly sick | unit square split by prior and likelihoods; drag the rates, areas resize |
| CLT | sums of anything become bell-shaped | pick a weird distribution; n slider; histogram of sample means sharpens into a bell |
| algorithms | each operation changes one thing | Step / Play through the operations; the data structure redraws with the changed part highlighted |
| networks | a weight's change flows forward to the output | drag a weight; activations and the output update along the graph |

## Implementation notes (HTML)

The template runtime (`templates/html-lesson/lesson.js`) provides:
- **plotting:** `L.plot`;
- **interaction:** `F.handle` (draggable, keyboard-accessible), `F.hover`, `F.seg`, `F.presets` (case buttons; the highlight clears when the student changes anything by hand), `F.put` (show an exact value on a slider), `L.slider`;
- **labels:** `F.label`, `F.endLabel`, `F.val`, `P.axisTitles(x, y)`, and `F.legend(P, items, pos, parent)`, where items look like `{ label, color, dash, kind: "line" | "dot" | "ring" | "area" }`; legends are redrawn once the web fonts load (through `L.onTheme`, so register your `draw`);
- **motion:** `F.tween`, `F.player`;
- **review:** `L.figure(id, { states })`.

The template's example figure uses each of these. `formats.md` §3 has the markup and the self-tests every figure registers.
