# Evaluation Report

Method: each lesson was written by a fresh Claude instance (Opus) that had only the skill files (no access to `tests/` or to this design conversation), acting on a realistic student prompt in a Claude Code terminal. Each instance also reported which skill files it loaded and what in the skill confused or misled it. Lessons were scored against `rubric.md`, and every load-bearing fact and number was spot-checked independently.

## Round 1: the five required subjects

| Lesson | Opening situation | Words | Files loaded | Real opening | Mechanism-linked example | Natural development | Intuition | Equation timing | Complete steps | Progression | Teacher voice | No AI patterns | Accuracy | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Gradient descent | Contrast-detect autofocus → spring calibration fit | ~3,000 | 9 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | Pass |
| Eigenvectors | Two-zone bike-share fleet converging to 600/400 | ~2,600 | 8 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 4 | Pass |
| Backpropagation | Cost of nudging 79,510 weights (6.3×10⁹ ops/example) | ~3,300 | 10 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 4 | 5 | 5 | Pass |
| TCP congestion control | Cross-country transfer through an unknown bottleneck | ~3,700 | 10 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 4 | 4 | 5 | Pass |
| Bayesian probability | Flaky CI test: did I break it? | ~3,000 | 9 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | Pass |

Highlights. Each lesson discovers the concept before naming it: the bike table halves its gap daily before "eigenvalue 0.5" is said; prior, likelihood and posterior are named only after the 1,000-commit tree. All five confront the central misconception with numbers: the gradient doesn't point at the minimum, shown with a step that moves the intercept the wrong way; P(fail|fine) ≠ P(fine|fail); likelihoods summing to 1.04 and 0.525. All numbers came from executed Python. Every lesson states where its analogy breaks and ends with diagnostic exercises, never a recap.

Defects found:
- Eigenvectors: the vibration example writes ẍ = −Kx, silently assuming unit masses (in general Mẍ = −Kx, a generalized eigenproblem). Minor, but it's an unflagged simplification.
- TCP: the per-RTT slow-start loss bookkeeping is simplified (the text did say "coarse"); the ASCII phase-plane diagram is rough; 3,700 words exceeds the length target, mostly from touring CUBIC, BBR, ECN, DCTCP and QUIC.
- All: 7–8 `###` headers each, and 8–10 reference files loaded per request.

Skill problems the test instances surfaced (all reported independently by several instances):
1. `examples/README.md` pointed to `tests/sessions/`, an answer-key leak.
2. Skill text pre-solved test topics: camera autofocus and the Taylor block (gradient descent), the rain-forecast rewrite (Bayes), the "Markov chain / shear" hint (eigenvectors), and the Jacobson story plus RTT question (TCP). Lessons partly measured copying, not generalization.
3. Header rule contradiction: voice.md said "few or none", but the calibration example used six.
4. Reading load: the reference table's triggers all fired at once.
5. Length drift toward and past the 3,500-word ceiling, driven by breadth (variants, applications).
6. Missing guidance: centring on a confusion the student names; combining modes ("explain, with the math"); the concept's own real problem counting as the "situation" for advanced students; avoiding callbacks to skill examples the student never saw; stating simulation simplifications.

## Revisions made

- Removed the tests pointer from `examples/README.md`.
- Replaced every test-topic illustration in `voice.md`, `math-teaching.md` and `assessment.md` with held-out topics (B-tree indexes, Fourier, entropy/Morse code, variance of the mean, determinants). The example bank in `examples-guide.md` keeps its entries, since they're meant as anchors.
- SKILL.md: added a "what the student is actually asking" step (centre on the stated confusion); mode combination; real-problem openings for advanced students; a length rule (1,500–3,000 words, depth over breadth, no variant tours); a signpost rule (3–6 short `###` signposts in a long lesson, none in short ones), aligned in voice.md and modes.md; a typical reading load (voice + one domain file + optional examples guide); fact-checking and simulation-disclosure rules; a note that skill examples must never be referenced to the student; scope of rules for Quick/Notebook/Exam modes; a full equation protocol for central equations only; self-checks for exercise correctness and garbled sentences.

## Round 2: held-out topics after revision

| Lesson | Tests | Words | Files loaded | Result |
|---|---|---|---|---|
| KL divergence ("why asymmetric, why used for training") | stated-confusion focus, length, reading load | 2,177 | 3 | Pass: both questions answered as the lesson's spine; forecaster-grading opening; Jensen proof; mode-covering vs mode-seeking computed (σ = √10, KL ≈ log 2); forward KL = MLE derived |
| RSA ("why secure, why decryption works") | held-out math/CS topic, honesty about assumptions | 2,844 | 3 | Pass: full Fermat and CRT-style correctness proof including m sharing a factor with n; 61×53 example with extended Euclid; "factoring is unproven hard" and "RSA problem ≠ factoring" stated plainly |
| Softmax max-subtraction (quick question) | quick mode | 199 | 3 | Pass: answer in the first sentence, one equation, one real example ([1000, 999] → NaN), offer to go deeper. Slightly long; led to a clarification that brevity wins in quick mode |

Round 2 showed the revisions working: lessons got shorter and more focused, file loading dropped from 8–10 files to 3, signposts stayed within 3–6, and quality held on topics the skill text never mentions. The remaining notes (bullets for genuinely parallel lists, how far to verify well-known facts) are judgment calls the skill now addresses sufficiently.

## Re-running

See `rubric.md`. Use topics not mentioned anywhere in `SKILL.md`, `references/` or `examples/`, so the test measures generalization.

## Round 3: depth-first revision

The user asked for StatQuest-level step-by-step depth with 3Blue1Brown-style visuals:
- start from the actual problem rather than a forced story;
- teach every component individually;
- no compression;
- use real visual tools;
- apply an explicit mastery test.

Changes:
- SKILL.md rewritten around problem-first openings, component mapping (Step 1), the per-component protocol (Step 2), assembly with the 7-step technique check (Step 3), splitting into parts instead of compressing, a real-visuals policy, and a mastery test;
- new `references/visuals.md`;
- the component protocol and two component chains (orthogonalization, SVD) added to `math-teaching.md`;
- rubric criteria 11–13 added (component completeness, visuals that teach, mastery).

Test: "Teach me the Muon optimizer… why it orthogonalizes the update and how Newton–Schulz does it" (fresh instance, held-out phrasing).

| Lesson | Words (Part 1) | Visuals | Result |
|---|---|---|---|
| Muon, Part 1 of 3 | ~4,500 | 3 rendered and verified (spectrum plot from a real simulation, stage-by-stage SVD panels for G vs UVᵀ, Graphviz step diagram); Manim source labelled unrendered | Pass |

What changed relative to round 1/2: components were each built rather than mentioned. These were:
- the gradient as a sum of outer products (derived);
- SVD existence (proved);
- orthogonal matrices;
- the polar factor;
- Gram–Schmidt/QR shown to give a *different* answer (numbers);
- spectral norm (derived);
- steepest descent under three norms;
- the full derivation of −ηUVᵀ;
- the nearest-orthogonal-matrix property.

Hand computations checked: G, UVᵀ, and the 3.0η vs 2.6η decrease table.

Issues found and fixed:
- the split deferred the student's explicit question (Newton–Schulz) entirely; there is now a rule to order parts by the student's question, explain any deferral, and allow a labelled preview;
- the word guide was ambiguous (code blocks now excluded);
- signpost counts conflicted between files (now one per major component);
- the Manim-absent case was vague (now: static staged panels, optional unrendered source);
- protocols were read as forms (now: a menu scaled to importance).

## Round 4: multi-format learning materials

The user asked for lessons as exceptional learning artifacts in a format they choose: interactive HTML, PDF, slides, Jupyter notebooks, simulations or animations. The rule is to ask unless the format was already specified, with no loss of teaching depth and real verification before delivery.

Changes:
- SKILL.md gains a format step (ask once, reuse the choice) and a build → verify → look → deliver procedure;
- new `references/formats.md` sets per-format standards, toolchains and fallbacks, plus a QA checklist;
- new `templates/html-lesson/` provides a design system and runtime: TOC with scrollspy, light/dark theme, KaTeX, step-by-step derivations, clipped SVG plotting helpers, draggable handles, and a self-test registry;
- new `scripts/check_html.py` does headless-Chromium verification: JS errors, KaTeX errors, widget self-tests, overflow, and screenshots.

Test: built `showcase/derivatives/` (The Derivative, Part 1) with the template.
- First checker run: all automated checks passed (216 KaTeX expressions, 6 widget self-tests).
- **Visual review of full-page screenshots then found real bugs the automated checks missed:**
  - lines drawn outside plot frames (no clipping);
  - tick labels misplaced when 0 is outside the axis range;
  - overcrowded ticks on short plots;
  - a label overlapping a line;
  - a derivation row too narrow for its equation.
- All of these were fixed in the template runtime (clip paths, axis-aware label placement, pixel-aware tick density) and CSS, then re-checked and re-inspected.

Lesson learned and written into the skill: automated checks are necessary but not sufficient. The "look at the screenshots yourself" step is mandatory.

Known limitation: headless Chromium's CLI can't go below 500px wide, so the "narrow" check is 500px, not a true phone width.

## Round 5: modes as goal × depth, clean numbers, verified literature (v2.1)

The user asked for modes that fit different purposes: exam preparation, one-page summaries, reasoning behind every formula, and research with real related papers. They also asked that worked numbers stay concrete but hand-friendly: exact integers rather than values like 324.32423 / 23423. Two research passes grounded the design:
- learning science: Dunlosky et al. 2013; Roediger & Karpicke 2006; Cepeda et al. 2008; Rohrer; Kalyuga et al. 2003; Sherin 2001;
- citation fabrication rates: Walters & Wilder 2023; Linardon et al. 2025;
- snowballing: Wohlin 2014;
- example choice and number choice: Rowland et al. 2003; Zazkis et al. 2008; Gigerenzer & Hoffrage 1995; Towse & Campbell 2016.

Changes:
- **Modes became two dials plus a style:**
  - goal: learn, exam, research, implement, notes;
  - depth: quick, summary, standard, rigorous;
  - style: intuitive, formal.
  - Explicit prefixes (`exam: …`) win over inferred settings. Non-default settings are announced in one line. Old mode names still work.
- New `references/exam-prep.md`: the exam profile, plans by time left, past-paper analysis, interleaved tiered problems, method-identification drills, backward-faded worked examples, confidence ratings, an error log, formula sheets drafted from memory, and mock exams.
- New `references/literature-search.md`: no citation from memory, surveys first and then seeds and snowballing through OpenAlex, Semantic Scholar and arXiv, field maps (lineage, comparison table, open problems, reading order), and what-was-read markers.
- New `references/numbers.md`, with the matching non-negotiable rule 11:
  - build backwards from the answer;
  - keep every step exact;
  - the wrong-method test;
  - a coincidence table;
  - a verified recipe table by subject.
- Summary depth (one page, claim → why → when, conditions never dropped) and rigorous depth (six-field equation cards) in `modes.md` and `math-teaching.md`.
- New `scripts/nice_numbers.py`: exact construction and checking of examples, including the `distinct` wrong-method test.
- `lint_prose.py`: a messy-decimal warning and a `--structured` flag.

Test: four fresh instances that had only the skill files, in a terminal (chat) setting.

| Session | Prompt | Words | Result |
|---|---|---|---|
| [Exam](sessions/round5-exam-eigen.md) | eigenvalues/diagonalization, closed book, exam in two days, named weak spots | ~5,400 | Pass on content: every problem built backwards and verified; the wrong-method test caught a mock matrix where P⁻¹DP = PDP⁻¹ and it was replaced. Too long, and about half re-teaching |
| [Summary](sessions/round5-summary-bias-variance.md) | `summary:` bias–variance before a quiz | ~1,100 | Pass: claim → why → when, assumptions kept, a distinguishing example (shrinkage wins at μ = 2, loses at μ = 4). Over one page |
| [Rigorous](sessions/round5-rigorous-poisson.md) | Poisson + MLE, "reasoning behind every formula" | ~5,900 | Pass: every equation carded, real data (Bortkiewicz) checked by web search, wrong answers distinct (median 2.5, mode 2, n−1 → 24/7). Over the part budget |
| [Research](sessions/round5-research-ttt.md) | `research:` test-time training for LMs, thesis start | ~6,300 | Pass: 39 references, all retrieved via the arXiv/OpenAlex/Semantic Scholar APIs; an independent re-check of 7 (including 2026 preprints) matched title, authors and date exactly |

Issues the instances reported, all fixed:
- **Exam mode:**
  - no plan for 2–3 days, so one was added;
  - unclear how much teaching was allowed, now about a quarter of the output, with a full lesson offered instead;
  - no length budget, now 2,000–3,500 words per session with more sets in later turns;
  - a diagnostic set even when weak spots were named, now skipped;
  - solution placement in a single message, now specified.
- **Summary:** "one page" now means 400–700 words. `<details>` doesn't hide anything in a terminal, so answers go under an Answers heading. The recap ban doesn't apply to summaries.
- **Equation cards:** the fields disagreed between `modes.md` and `math-teaching.md`, now six fields in both. Derivations go in their own block before the card. Cards count toward the part budget.
- **Numbers:** special values are fine when deliberate. The wrong-method test applies to whatever the question asks for (a whole matrix or one entry). Practice problems get fresh numbers instead of the recipe examples.
- **Format question:** it no longer holds up summary, exam or notes requests.
- **Reading loads:** a typical reading load for each setting is now in SKILL.md.
- **Field maps:** which lesson rules apply, length by purpose, venue metadata, and a fallback when rate-limited.
- **Citation scope:** naming a well-known phenomenon needs no citation. Datasets follow the general fact-checking rule.

## Round 6: custom mode

The user asked for a mode that asks the student instead of guessing. Their concern was bias: if the model is told the *purpose* or the *time available*, it decides on its own what is important and quietly drops or thins the rest. So the design separates the two kinds of decision:
- **Form** (how to learn, how much math, which field the examples come from, format, sitting length) is asked in round 1.
- **Coverage** is decided by the student in round 2, by marking the component map emphasize / brief / skip. Unmarked items get the full treatment.
- Sitting length sets pacing only.
- A profile line lists every mark, so nothing is dropped silently.

Spec: `references/custom-mode.md`.

Test: two fresh instances, each in a multi-turn conversation where the evaluator played the student.

| Session | What was tested | Result |
|---|---|---|
| [Question me as we go: diagonalization](sessions/round6-custom-socratic.md) | an ML student; skips two prerequisites, adds a topic (whitening), gives a wrong answer (multiplied by P instead of P⁻¹), then the right one | Pass. Form-only questions with the format question skipped (a terminal means chat). The map was the real dependency chain, and the "your call" suggestion stayed unmarked. The added item kept the numbering stable. The profile line planned one-line recalls for the skipped prerequisites. Each piece was short and ended on one question. The wrong answer got the right diagnosis: what was right, the direction error, a rebuild check showing (71, 97) ≠ (5, 7), and a new 1-D picture. Numbers were built backwards (det P = 1) |
| [Read it in 20-minute parts: Markov chains](sessions/round6-custom-read.md) | short sittings must not thin content; a reserved preset name, then a valid one | Pass. Parts came in at about 1,790 words each. The *brief* item got exactly the brief treatment, and the unmarked items got full derivations. The tutor stated "marking lines brief or skip shortens it; I won't shorten it any other way". The preset name `exam` was refused with the reason and nothing saved. `deepread` was saved with the round-1 answers only, in the sandbox home |

Issues the instances reported, all fixed in `custom-mode.md`:
- **Option order:** the recommended option is now always listed first and marked. The examples question now has explicit rules for when the student's field is known and when it isn't.
- **Pacing:** sittings in Socratic mode are counted in exchanges (4–6 for 20 minutes, 8–12 for 45).
- **Wrong answers:** the retry uses a related question with new numbers. The tutor moves on only after a right answer. After two misses it works the problem in full.
- **Skipped prerequisites:** they're trusted. If the student's answers later show a gap, the tutor offers to un-skip; it never silently re-teaches.
- **Added topics** get the next free number, so the student's marks never shift. Later topics get their own small map when reached.
- **Field examples vs clean numbers:** when the field's natural objects (symmetric covariances) would break the number rules, the mechanism is taught on a built example and the field's real object comes in at the component where it belongs.
- **Read-it checkpoints:** the next part doesn't wait for answers, and deferred answers are carried forward.
- **Profile line:** a skip's reason appears only when the student gave one. Bold labels in the line are layout. The line doesn't count toward the word budget.
- **Presets:** the offer is made once and never repeated after a decline. The stored line format is pinned down. Reserved names are explained and nothing is saved until the student picks another; names that only contain a reserved word are fine.
- **Reading load:** the custom row in SKILL.md now lists the files explicitly.
- **`nice_numbers.py distinct`** now compares vectors and matrices entry by entry.

## Round 7: figures that build intuition (v2.2)

The user reported that the skill was biased toward drawing many figures, and that most of them were forced and not intuitive. The causes:
- **A quota.** The skill asked for 8–15 figures per part, and the lint warned about any section without one, so filler got drawn to fill sections.
- **No stated insight.** Nothing asked what a figure should make visible. The results were plots of the formula just written and lone result curves.
- **A legend ban.** Multi-series figures were hard to read.
- **No review.** Only the top of the page was ever screenshotted, so most figures were never looked at.

Changes:
- **`references/figures.md` rewritten.**
  - Plan the insights first and write a figure card for each, with no quota.
  - A table of the kinds of visual argument (invariance, mechanism, approach, contrast, correspondence, stages, accumulation, breaking point, the real thing) and a list of what not to draw.
  - Techniques from 3Blue1Brown, StatQuest, Veritasium and Distill.
  - Controls named with symbol, meaning and value; presets for the key cases.
  - Labels or legends for every mark, and guidance on where text goes.
  - A mandatory review of every figure.
- **Runtime.** `F.legend`, `F.presets`, `F.put`, `P.axisTitles`, per-side padding, and `L.figure(id, { states })`. A self-test fails if two states draw the same picture. A review mode (`?only=<id>&state=<name>`) shows one figure on its own.
- **`scripts/figure_review.py`.** Screenshots every figure alone in each state, merges identical states, and writes one sheet per figure plus `review.md` with seven questions.
- **Lint.** Warns about a figure without a `data-insight`, and about captions longer than 40 words. It no longer counts figures.

Test: two fresh instances each built a one-part HTML lesson with the updated skill and reviewed their own figures. The lessons and figure sheets are in `tests/sessions/round7-figures-gd/` and `round7-figures-mle/`.

| Lesson | Figures | What the review caught |
|---|---|---|
| Gradient descent, learning rate, momentum | 6 (4 fixed, 2 rebuilt) | an insight that was false (the momentum path swings *wider* across the valley, not along it), a divergence preset whose first jump left the plot, blue and teal that couldn't be told apart, a legend covering the curve, bars that hid the cancellation |
| Maximum likelihood | 7 (all fixed or rebuilt) | labels colliding with curves in some states, a legend hiding peaks, presets that only repeated a segmented control, prose figures that disagreed with the simulation, misleading ticks |

What the figures look like now: each one shows a mechanism and links views. In the gradient-descent lesson, the path sits beside the two eigen-direction factors |1 − ηλ| as η moves, and momentum is drawn as a chain of discounted gradient pieces piling up or cancelling. In the MLE lesson, the Poisson likelihood is the observed bars multiplied together, linked to the ℓ(λ) curve, and the "pushes" k/p and (n−k)/(1−p) are drawn so that their gap is the slope of ℓ. Compare these with the round 5 log-likelihood figure, a static curve with three marked points.

The agents' critiques of the guidance and tools were all applied:
- **Legends.** The legend rule is now "when direct labels would collide", not a count, and the `.key` row is the default when the data moves.
- **Prediction figures.** The conflict between predicting and opening on the insight is resolved: prediction figures open on the setup.
- **Presets.** Preset buttons are used only for continuous controls. Their highlight clears on any manual change, and review mode highlights the preset being shown. `F.put` shows exact values on a slider.
- **Colour.** Rules for when roles outnumber the palette, and which colour pairs must never sit side by side.
- **Placing text.** Advice on keeping labels clear of curves in every state, fixed spots for changing readouts, and headroom.
- **Fonts.** Legends are redrawn once the web fonts load. Sheet labels use a font found by `fc-match` that includes Greek letters.
- **Review runs.** `--only` keeps `review.md` complete, identical states are merged, figures cut off by the window are reported, and `--height` sets a taller window.
- **Self-test.** The state test now also compares HTML readouts.
- **Plot axes.** Edge ticks no longer draw stray zero lines.

Remaining limit: no automated check can tell whether a figure builds intuition. That judgment rests on the review step, which `SKILL.md`, `formats.md` and `figures.md` all make mandatory.
