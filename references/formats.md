# Learning Materials: Formats, Standards, and Delivery

A lesson can be delivered as an interactive website, a textbook-quality PDF, a lecture slide deck, a Jupyter notebook, a standalone simulation, a video or animation, or plain chat. The user chooses. Your job is to make that format exceptional, **without ever giving up teaching depth**: every format carries the complete development (problem → components → derivations → examples → limits → connections), with visuals placed exactly where they help.

## 1. Ask, unless they already said

Before producing a learning artifact, ask which format they want, unless the request or the conversation already makes it clear ("make me a website on…", "slides for…", "a notebook", or an earlier answer in this conversation). Ask once per conversation; reuse the answer for later lessons unless they change it. Quick questions never need a format question; answer in chat.

Use a structured question tool (e.g., AskUserQuestion) when available. Keep it short and name what each option is good for:

| Option | Best when |
|---|---|
| **Interactive HTML lesson** | geometry, transformations, parameters to play with, algorithms to step through |
| **PDF (textbook chapter)** | long-term study and reference, printing, heavy derivations |
| **Slides** | presenting, revising, teaching others; one idea per slide |
| **Jupyter notebook** | learning by computing: experiments, implementations, numerical checks |
| **Standalone simulation** | one concept to explore deeply (e.g., a gradient-descent lab) |
| **Animation / video** | a transformation or process that must be *watched* unfolding |
| **Chat** | a fast, conversational lesson with figures inline |

Multiple formats for one lesson are fine (e.g., HTML plus a PDF for reference). Suggest a different format when it would clearly teach better ("this is mostly about watching a matrix act on space; I'd suggest the interactive HTML").

## 2. Check the toolchain first

```
command -v chromium google-chrome manim ffmpeg tectonic typst pandoc jupyter libreoffice node
python3 -c "import matplotlib, numpy"; python3 -c "import plotly" ; python3 -c "import nbformat"
```

Pick the best path that exists; don't install packages without the user's go-ahead (offer the command). State plainly what you used and what you couldn't render.

## 3. Interactive HTML lesson

**Goal:** the learner feels they are exploring the subject itself, as in an outstanding interactive course, not reading a web page.

**Start from the template** in `templates/html-lesson/`. Copy it to the lesson folder and fill it in:
- `index.html` holds the lesson text, blocks and figures;
- `styles.css` is the design system: a book page with live figures. Serif reading face (Source Serif 4) at a ~40rem measure, Inter for figures and interface, JetBrains Mono for numbers; a colour-blind-safe role palette; light and dark themes; quiet figure frames; visible keyboard focus;
- `lesson.js` provides the runtime: TOC with scrollspy, progress bar, theme toggle, KaTeX rendering, step-by-step derivations, SVG plotting helpers, self-tests, and the `F.*` figure helpers (below): keyboard-accessible handles, direct labels, eased tweens, a play/step loop;
- `widgets.js` holds this lesson's interactive figures (the template ships one small working example with a self-test).

```
lessons/<topic-slug>/
  index.html  styles.css  lesson.js  widgets.js
  assets/  (images, exported diagrams)   animations/  (rendered mp4/webm)   diagrams/  (svg)
```

Keep it **self-contained** with relative paths. Only KaTeX and fonts come from a CDN; they're pinned, and the lesson degrades gracefully without fonts. For offline use, vendor KaTeX into `assets/` (download `katex@0.16.11` dist and repoint the three tags).

**Teaching structure.** The page contains the *whole* lesson. One `<h2>` per major idea, prose that carries the reasoning, and figures wherever an idea can be seen. The other blocks are accents to use when they help, not a skeleton to fill in every section:
- `<figure class="fig">`: an interactive figure (see below), **one for every insight that can be seen** (`figures.md` §1: plan the insights first; the count follows from them, never a quota);
- `<figure class="static">`: a diagram that doesn't move;
- `.derivation[data-stepwise]`: one transformation per row with its reason, revealed step by step;
- `.eq` with a `.gloss`: a key equation and one line reading it aloud;
- `.block.def`: a formal definition, once the idea is already understood;
- `.block.key`: at most one per section, the sentence to remember;
- `.block.warn`: a misconception, confronted;
- `.check` with `<details>`: a question where a good one exists (predict, derive, find the flaw, compute);
- `.src`: a small source tag for paper lessons ("Thm 2"); add `.margin` to float it into the right margin on wide screens;
- `.status`: a statement-type tag, for paper lessons and proofs where the distinction carries weight.

A beautiful page with shallow text is a failure. So is a page where every section has the same seven boxes.

**Figure anatomy** (full standard: `figures.md`):

```html
<figure class="fig" id="w-proj" data-insight="The residual is perpendicular to a, wherever b is.">   <!-- the one sentence the picture must make visible -->
  <div class="fig-stage sq"><svg role="img" aria-label="…"></svg></div>   <!-- the drawing; .sq for square pictures -->
  <div class="fig-bar">                                                     <!-- optional: controls in one row -->
    <label class="ctl"><span class="sym">η</span> learning rate <input type="range" id="w-lr" …><output for="w-lr"></output></label>
    <div class="seg" id="w-mode"><button data-v="a" class="on">SGD</button><button data-v="b">Momentum</button></div>
    <span class="btnrow"><button class="btn" id="w-play">Play</button><button class="btn ghost" id="w-step">Step</button></span>
    <span class="btnrow" id="w-cases"></span>                                <!-- F.presets: the cases worth seeing -->
    <span class="key"><span><i style="--c:var(--blue)"></i>plain SGD</span><span><i class="dash" style="--c:var(--amber)"></i>momentum</span></span>   <!-- HTML legend for canvas/3-D; SVG figures use F.legend -->
    <span class="readouts"><span class="blue">loss <b id="w-loss">–</b></span></span>   <!-- only for values with no place in the drawing -->
  </div>
  <figcaption>One or two sentences: what to do, what to notice. Never a description of the legend.</figcaption>
</figure>
```

- `data-insight` is required: the one sentence about the subject that the picture makes visible. No insight, no figure.
- Label one or two objects **on the drawing** (`F.label`, `F.endLabel`); three or more series, or styles that carry meaning, get a legend (`F.legend` inside the plot, or `.key` in the bar). Live values sit **next to what they measure** (`F.val`). No side panel, no figure title or kicker, no "try this" list, no stat tiles with explanatory sentences.
- Controls name the symbol, the meaning and the value; presets (`F.presets`) jump to the cases worth seeing, and the same object goes to `L.figure(id, { states })` for the self-test and the review screenshots.
- Introduce colours in the prose by using them (`<span class="c-blue">vector a</span>`) and keep one role per colour across the lesson.
- `.fig-row` puts two linked views side by side (they stack on phones).
- Static diagrams use `<figure class="static"><div class="fig-stage"><svg>…</svg></div>` with `.dg-box`, `.dg-t`, `.dg-s`, `.dg-h`.
- Also available: `.tablewrap` around a `<table>` (`td.n` for numbers), `.roadmap` for the lesson map.

**Figure helpers `F.*`** (in `lesson.js`, on top of `L.*`):
- drawing: `F.path` / `F.poly` (polylines in data coordinates), `F.ball(P, norm, cx, cy, e, attrs)` (circle, square or diamond), `F.label` (haloed text), `F.endLabel(P, pts, text, color)` (label at the end of a curve), `F.legend(P, items, pos, parent)` (a legend inside the plot; items `{ label, color, dash, kind }`), `F.val` (a live number beside what it measures), `F.hex` / `F.mix` (blend theme colours);
- interaction: `F.handle(P, color, onMove, name)` (draggable ring, also moves with arrow keys), `F.hover(P, cb)` (pointer position in data coordinates), `F.seg(id, cb)` (segmented control), `F.presets(id, { name: fn })` (buttons for the cases worth seeing), `L.slider(input, cb, fmt)`;
- review: `L.figure(id, { states: { name: fn } })` names the moments worth seeing; the self-test checks each draws a different picture, and `figure_review.py` screenshots each;
- motion: `F.tween(ms, step, done)` (eased animation from t = 0 to 1; instant under reduced motion and in self-tests), `F.player({play, step, reset}, next, restart, rate)` (Play/Pause/Step/Reset for iterative processes), `F.ease`, `F.lerp`;
- utilities: `F.$`, `F.set(id, html)`, `F.n(v, d)` (fixed decimals, true minus sign), `F.clamp`, `F.sgn`, `F.rng(seed)` (deterministic random numbers), `F.fire(input, v)` (drive a slider in a self-test).

**Multi-part lessons.** When a topic needs several pages, share one `styles.css` and one `lesson.js`, and give each part its own `partN.html` and `partN.js` (loaded after `lesson.js`; put helpers shared by several parts in a `fig.js` that loads between them). Add the `.pn` navigation in the topbar (`<span class="pn"><a href="index.html">Overview</a><a class="here" href="part1.html">Part 1</a>…</span>`) and state in each part's `.roadmap` what the other parts cover. An optional overview `index.html` can use `.partcards` (one linked card per part) and `.lanes` / `a.node` (a map of "what failed, what fixed it"). Run the checker on every part page.

**Interactivity that teaches.** Every figure lets the learner change a cause and watch the effect, and the effect is the idea. Prefer dragging the object itself to sliders for its coordinates; animate between discrete states; give processes Play/Step. `figures.md` has the patterns by topic.

**Plot helper options.** `L.plot(svg, {xmin, xmax, ymin, ymax, w, h, pad, equal, grid, axes, ticks})`:
- `pad` is one number or `[top, right, bottom, left]`;
- `equal: true` gives true aspect ratio for geometry;
- `axes: false` hides the zero lines, for scale drawings;
- `ticks: "edge"` puts tick labels on the frame instead of the zero lines, useful when curves cross the axis (the zero lines are then off unless you pass `axes: true`);
- `ticks: "none"` removes tick labels;
- `P.axisTitles(xTitle, yTitle)` names the axes with quantity and unit.

Everything drawn with `P.fn/line/dot/text/arrow` or inside `P.layer()` is clipped to the frame; use `P.unclipped()` for labels outside it. Tick labels have a halo, so grid lines never cut through them. An explicit `fill` attribute on text overrides the theme colour.

**Libraries.** Use whatever explains best:
- the template's SVG helpers for most 2-D math;
- Canvas for many points or particles;
- D3 for data-driven figures;
- Plotly for interactive 3-D surfaces and quick rich plots;
- Three.js for 3-D geometry (3-D transformations, surfaces, loss landscapes);
- rough.js for Excalidraw-style hand-drawn diagrams rendered in the page (Excalidraw itself is built on rough.js);
- Mermaid for flowcharts.

Pin exact versions from a CDN (cdn.jsdelivr.net/npm/pkg@x.y.z).

**Animations.** Show transformations *progressively* (identity → final, with easing, a replay button), not just the end state. Use `requestAnimationFrame` with `t ∈ [0,1]` interpolation, and respect `prefers-reduced-motion`. Embed rendered Manim output as `<video controls loop muted playsinline>`, only when it was actually rendered.

**Design rules.**
- Use the template's tokens; colour has meaning, one role per colour for the whole lesson, the same in prose and figures.
- Prose at the template's measure (~70 characters); figures may run wider (`--wide`).
- Fewer boxes, more prose and figures. No gradients, glassmorphism, emoji, decorative animation, or card grids for content (cards are fine for navigation on an overview page).
- Every figure must read in both themes: get colours from CSS variables (`L.css("--blue")`) and redraw via `L.onTheme`.
- Responsive: figures scale through their SVG viewBox; controls wrap; wide static diagrams scroll sideways on phones rather than shrink their text; no horizontal page scroll.
- Accessible: draggable handles are focusable and keyboard-movable (`F.handle`), touch targets ≥ 40 px, `aria-label` on each figure's `<svg>`, never colour alone to tell two things apart.

**Verify before delivering.** Run the checker, read the screenshots, and fix what's wrong:

```
python3 <skill>/scripts/check_html.py lessons/<slug>/index.html
```

The checker loads the page in headless Chromium at desktop and narrow widths and reports:
- missing local assets;
- JavaScript errors;
- KaTeX errors and how many expressions rendered;
- every widget self-test (each widget registers `L.test(...)`, which drives its own control and asserts that the figure changed);
- horizontal overflow;
- whether each registered figure state draws a different picture;
- the prose and figures (`lint_prose.py`): references to the source material in the body text fail; machine-writing tells, figures without a `data-insight`, legend-style or overlong captions and text-heavy figures are reported as warnings to fix.

It also saves page screenshots. Then **review every figure on its own**:

```
python3 <skill>/scripts/figure_review.py lessons/<slug>/index.html
```

It screenshots each figure alone in each registered state and writes one sheet per figure plus `review.md`. Read every sheet and answer the questions in `figures.md` §9; rebuild or delete each figure that fails. If no browser is available, say the lesson is untested in a browser.

**Deliver** the folder path and how to open it (`xdg-open`/`open` `index.html`). If an Artifact/publishing tool is available, offer to publish it; if the user hosts on GitHub Pages, the folder works as-is.

## 4. PDF: a textbook chapter

Not a transcript. Use the structure of a good textbook chapter: title, learning goals, sections per component, numbered definitions, theorems and equations, full derivations, figures with captions, worked examples, algorithm boxes or pseudocode, a summary of assumptions and limits, exercises with solutions at the end, page numbers, headers.

Toolchains, in order of preference:
1. **Typst** (`typst compile`): fast, beautiful math, easy layout. Write a small template: page size, numbering, a serif body font, theorem and definition boxes.
2. **LaTeX** via `tectonic` (self-installing) or `pdflatex`/`xelatex`: the classic textbook look; use `amsmath`, `amsthm`, `tcolorbox` for blocks, `algorithm2e` or `algorithmic`.
3. **HTML → PDF**: build print CSS for an HTML lesson and print with headless Chromium (`chromium --headless --print-to-pdf=out.pdf --no-pdf-header-footer file://…`). Interactive widgets need static fallbacks.
4. `pandoc` from Markdown with a LaTeX or Typst engine, for simpler documents.

Figures come from matplotlib (vector PDF/SVG), Graphviz or TikZ. Verify:
- the PDF exists and its page count is sensible;
- render one or two pages to PNG (`pdftoppm`, or `typst compile --format png`) and look at them for overfull lines, broken math and misplaced figures.

## 5. Slides: a university lecture

A complete, coherent lesson, understandable without a speaker, not bullet summaries. Most slides should be a figure with a sentence, not a list.
- One idea per slide.
- Diagrams and equations dominate the slide; text is minimal but complete sentences.
- Build-ups reveal derivations progressively, one step per click or one per slide.
- Consistent layout grid and typography.
- Section divider slides follow the component chain.
- Speaker notes carry the full explanation when the slide is visual.

Toolchains:
- `.pptx`: use a pptx skill if installed (e.g., `anthropic-skills:pptx`), or `python-pptx`.
- PDF slides: Typst (touying/polylux) or LaTeX Beamer (metropolis theme), or HTML slides (reveal.js, pinned) printed to PDF.
- Rendered math: put equations into slides as rendered images or native math (Beamer/Typst), never raw `$…$`.

Verify by rendering slides to images and viewing several, including the densest one.

## 6. Jupyter notebook: a computational laboratory

The notebook is the lesson. Markdown cells carry the full explanation and derivations (LaTeX math renders in Jupyter); code cells are short, each doing one thing, mirroring the math with shape comments; experiments end with a plot and a markdown interpretation; exercises have solution cells that are hidden or placed at the end.

- Build it with `nbformat` if available. Otherwise write the `.ipynb` JSON directly: nbformat 4, cells with `cell_type`, `source`, `metadata`, and `outputs: []`.
- Verify it **runs top to bottom**: `jupyter nbconvert --to notebook --execute`, or, without Jupyter, extract the code cells in order into a script and run it with `python3`, which catches errors and missing imports.
- Pin a seed so the outputs match the text.
- List requirements in the first cell.

## 7. Standalone simulation

A single-page tool for exploring one concept deeply, e.g., "Gradient Descent Lab". Use the HTML template's runtime. It's a full-screen figure with:
- a control panel;
- presets ("try: learning rate just above 2/λ_max");
- a short "what you're seeing" explanation beside it;
- a link back to the lesson.

Verify it with the same checker.

## 8. Animation / video

- **Manim** (if installed): one scene per idea, 5–20 s each, captions or narration notes. Render with `manim -qm`, check frames, and deliver the mp4 plus the source.
- **Without Manim**: matplotlib `FuncAnimation` → mp4 with `ffmpeg`, or an in-browser animation in the HTML runtime. Export frames to verify.
- Never present an unrendered scene as a video. If only source exists, say so and give the render command.

## 9. Quality bar and delivery checklist

- [ ] Every file exists; paths are relative; no missing assets.
- [ ] Math renders (checker or rendered page images); no raw `$…$` visible.
- [ ] Every interactive component was exercised (self-tests) and every animation plays.
- [ ] Layout checked at desktop and narrow widths, or rendered pages viewed.
- [ ] The teaching is complete: problem, components, derivations, examples, limits, connections.
- [ ] Figures: one per insight that can be seen, each with a `data-insight`; mechanism, not only results; every mark labelled or in a legend; named controls and presets; every figure reviewed with `figure_review.py` (or each PNG read), weak ones rebuilt or deleted.
- [ ] The prose never narrates the student's material (slides, pages, notes, code lines), and `lint_prose.py` reports no FAIL.
- [ ] Claim ledger complete: `scripts/claim_audit.py` run on every page, and every NUM, CMP, CAUSE, FIG, GEN, ANS and INSIGHT row has a source (computation, figure state, derivation step, solved exercise, retrieved citation) and a status. No row is left unchecked because it "obviously" holds.
- [ ] `lint_prose.py` figurative, vague-quantity, compressed-derivation and used-before-defined warnings each resolved: rewritten, or kept with a reason you could state.
- [ ] Pages written by subagents audited by you against their code before delivery (SKILL.md, "Delegating").
- [ ] You looked at the output yourself (screenshots or page renders) before saying it's done.
- [ ] Delivered with the path, how to open it, and anything not rendered stated plainly.

**Standard:** an HTML lesson feels like an outstanding interactive course; a PDF like a published textbook chapter; slides like a carefully designed university lecture; a notebook like a complete computational lab.
