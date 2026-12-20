<p align="center">
  <img src="assets/banner.png" alt="Explain Like a Professor: a Claude skill that teaches like a great professor" width="100%">
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License"></a>
  <a href="https://docs.claude.com/en/docs/claude-code/skills"><img src="https://img.shields.io/badge/Claude%20Code-skill-d97757" alt="Claude Code skill"></a>
  <img src="https://img.shields.io/badge/Claude.ai-compatible-d97757" alt="Claude.ai compatible">
  <a href="https://github.com/mahdi13830510/explain-like-a-professor/stargazers"><img src="https://img.shields.io/github/stars/mahdi13830510/explain-like-a-professor?style=social" alt="GitHub stars"></a>
</p>

<p align="center"><b>ELI5 makes it simpler. This makes you understand it.</b><br>
<b>Explain Like a Professor</b> turns Claude into a professor who builds hard ideas from the ground up, with StatQuest-level step-by-step depth and 3Blue1Brown-style visual intuition, and delivers them as interactive lessons, textbook PDFs, lecture slides or notebooks.</p>

<p align="center">
  <a href="https://mahdi13830510.github.io/explain-like-a-professor/showcase/derivatives/"><img src="assets/demo-derivative.gif" alt="Demo: dragging h toward zero turns the secant into the tangent while the slope converges to 19.6" width="720"></a>
  <br><sub>A real Explain Like a Professor lesson: shrink h and the secant becomes the tangent, while the slope readout converges to 19.6 m/s.</sub>
  <br><a href="https://mahdi13830510.github.io/explain-like-a-professor/showcase/derivatives/"><b>▶ Try it yourself: The Derivative, a live interactive lesson</b></a>
</p>

---

## The difference, in one question

> **"What is a derivative?"**

**A typical AI answer:**
> *The derivative of a function measures the rate at which the function's output changes with respect to its input. It is defined as f′(x) = lim<sub>h→0</sub> (f(x+h) − f(x))/h and represents the slope of the tangent line.*

Every word is true, and you've learned nothing.

**With `explain-like-a-professor`**, Claude starts from the *problem*: a falling stone has a speed at every instant, yet "distance ÷ time" over an instant is 0/0. Then it builds each idea you need:
- average rate of change, as the slope of a secant you can drag;
- shrinking the interval, as a live table that closes in on 19.6 m/s;
- the algebra that makes the pattern certain, revealed one step at a time;
- limits, as an ε–δ game;
- the derivative itself;
- "zoom in until the curve is straight";
- x² as a growing square, whose corner vanishes;
- the power rule;
- where it all breaks, including why `h = 1e-15` gives garbage on a real computer.

You get to play with each idea:

<p align="center">
  <img src="assets/preview-limit.png" alt="Slide h toward zero: the secant swings into the tangent" width="49%">
  <img src="assets/preview-square.png" alt="x² as a growing square: the corner h² vanishes, leaving 2x" width="49%">
  <br><sub>From the <a href="https://mahdi13830510.github.io/explain-like-a-professor/showcase/derivatives/">derivatives lesson</a>. Left: shrink h, and the secant becomes the tangent. Right: d(x²)/dx = 2x, seen as the strips of a growing square.</sub>
</p>

## Lessons you can open right now

Each one was built with Explain Like a Professor, verified in a headless browser, and covers a different field.

<table>
<tr>
<td width="33%" valign="top"><a href="https://mahdi13830510.github.io/explain-like-a-professor/showcase/derivatives/"><img src="assets/preview-square.png" alt="Derivative lesson"></a><br><b><a href="https://mahdi13830510.github.io/explain-like-a-professor/showcase/derivatives/">The Derivative</a></b><br><sub>Calculus. How can a stone have a speed at an instant? Secants, limits, and x² as a growing square.</sub></td>
<td width="33%" valign="top"><a href="https://mahdi13830510.github.io/explain-like-a-professor/showcase/gps/"><img src="assets/preview-gps-1.png" alt="GPS lesson"></a><br><b><a href="https://mahdi13830510.github.io/explain-like-a-professor/showcase/gps/">How GPS Knows Where You Are</a></b><br><sub>Physics. Time of flight, trilateration, solving for your phone's clock error, and why relativity matters.</sub></td>
<td width="33%" valign="top"><a href="https://mahdi13830510.github.io/explain-like-a-professor/showcase/compression/"><img src="assets/preview-zip-1.png" alt="Compression lesson"></a><br><b><a href="https://mahdi13830510.github.io/explain-like-a-professor/showcase/compression/">How ZIP Makes Files Smaller</a></b><br><sub>Computer science. Prefix codes, building a Huffman tree from your own text, entropy, and DEFLATE.</sub></td>
</tr>
</table>

## What it does

- **Problem first.** Every lesson starts by making the *problem* understandable: what we want, why the obvious approach fails, what a solution must satisfy. The concept then arrives as the answer.
- **Component by component.** It maps every idea the topic depends on and teaches each one individually (problem → picture → mechanism → definition → derivation → example) before combining them. Nothing is name-dropped.
- **Teaches the subject, not your slides.** Give it lecture slides, notes, a paper or code and it uses them to decide what to cover and which notation to use, then explains the ideas themselves. It doesn't narrate the material ("as slide 20 shows…").
- **Written like a good book.** The voice is modelled on 3Blue1Brown, Veritasium, Feynman and the best professor-authors. It never assumes you know a term it hasn't taught, picks examples that actually show something, and avoids the stock phrases of machine-written text. A linter catches the obvious tells.
- **Every equation earned.** Each symbol is defined with its shape and units. The lesson says why the formula has *this* form and derives every step with its justification. No "after some algebra".
- **Your format, made exceptional.** It asks how you want to learn and builds that:

  | Format | What you get |
  |---|---|
  | 🌐 **Interactive HTML** | a book page with live figures: a figure for every insight that can be seen, drawing the mechanism the way 3Blue1Brown and StatQuest do, dragged and scrubbed directly, with named controls, presets for the key cases, labels and legends, each figure screenshotted and reviewed, step-by-step derivations, KaTeX math, light and dark themes, works on phones |
  | 📄 **PDF** | a typeset textbook chapter: numbered definitions, full derivations, figures, exercises |
  | 🎞️ **Slides** | a complete lecture, one idea per slide, with progressive build-ups |
  | 📓 **Jupyter notebook** | a computational lab: explanations, derivations, runnable experiments |
  | 🧪 **Simulation** | a standalone tool to explore one concept deeply |
  | 🎬 **Animation** | Manim or matplotlib animations of transformations unfolding |
  | 💬 **Chat** | the full lesson inline, with figures |

- **Verified, not just generated.** HTML lessons are loaded in a headless browser before you see them. It checks for JavaScript errors, broken math and widgets that don't respond, lints the prose and figures, and looks at screenshots. PDFs and slides are rendered and inspected; notebooks are executed. Nothing is ever described as rendered when it wasn't.
- **Numbers you can do by hand.** Worked examples and practice problems use concrete numbers built backwards from the answer, so every step stays exact (a matrix with eigenvalues 5 and 2, not 0.73 and 2.41) and a likely mistake can't land on the right answer by coincidence. A helper script generates and checks them.
- **Honest.** No invented statistics, anecdotes or citations. Papers are listed only after being found and checked in the session, never from memory. In paper mode it separates theorem, experiment, author claim, and its own interpretation.
- **Depth over breadth.** Big topics are split into complete parts with a roadmap instead of being compressed.

## Install

### Claude Code

As a plugin (gets updates through `/plugin`):

```
/plugin marketplace add mahdi13830510/explain-like-a-professor
/plugin install explain-like-a-professor@explain-like-a-professor
```

Or as a plain skill, in one line:

```bash
git clone https://github.com/mahdi13830510/explain-like-a-professor ~/.claude/skills/explain-like-a-professor
```

Start a new session and ask to learn something, or call it directly:

```
/explain-like-a-professor teach me eigenvectors as an interactive lesson
```

For a whole team, clone it into `<project>/.claude/skills/explain-like-a-professor/` and commit it.

### Claude.ai (web, desktop, mobile)

1. Download `explain-like-a-professor.zip` from the [latest release](https://github.com/mahdi13830510/explain-like-a-professor/releases/latest).
2. **Settings → Capabilities**: turn on *Code execution and file creation*.
3. **Settings → Capabilities → Skills → Upload skill**, and choose the zip.

### Claude API / Agent SDK

Upload the folder through the Skills API, or place it in `.claude/skills/` for the Agent SDK. The format is the standard [Agent Skills](https://docs.claude.com/en/docs/agents-and-tools/agent-skills/overview) layout.

**Optional tools** make richer formats possible: Chromium/Chrome (verifying HTML lessons), Typst or LaTeX/tectonic (PDF), Manim and ffmpeg (animations), Jupyter (notebooks). The skill checks what you have and adapts.

## Modes

Two dials, set from how you ask. You can also name them with a prefix: `exam: backprop`, `summary: Kalman filter`, `rigorous: attention`, `research: LoRA`, `exam+summary: hypothesis tests`.

**Goal**: what you're trying to do.

| Goal | Say something like | You get |
|---|---|---|
| **Learn** (default) | "teach me…", "help me understand…" | the full component-by-component lesson, in parts if needed |
| **Exam** | "I have an exam on…", "practice problems", "test me", past papers | a plan for the time you have left, problems matched to your exam's format (solutions after you try), an error log, a mock exam, a formula sheet built from your memory |
| **Research** | an arXiv link → the paper taught; "related work on…", "state of the art" → a field map | for a field: how the ideas developed, a comparison table, open problems and a reading order, with every paper found and checked live, never cited from memory |
| **Implement** | "implement from scratch" | theory → hand example → code that mirrors the math |
| **Notes** | "notes for my notebook" | dense, precise notes that keep the derivations |

**Depth**: how much each idea gets.

| Depth | Say something like | You get |
|---|---|---|
| **Quick** | a short question | a direct answer in a few sentences |
| **Summary** | "summarise", "the gist", "one page" | one page: the key ideas, each with its reason and its conditions; the core equations; common confusions; recall questions |
| **Standard** (default) | | the full treatment of the central equations |
| **Rigorous** | "reasoning for every formula" | every equation gets a card: what it computes, whether it's a definition, assumption or result, why it has this form, where it comes from, checks, and what breaks |

Add **intuitive** ("no math") or **formal** ("prove it") to any of them. The old mode names (Deep, Mathematical, Notebook, Quick) still work.

**Custom**: `custom: <topic>` asks instead of guessing. First a few multiple-choice questions about *how* you want to learn:
- read a lesson, be questioned as you go, try problems first, or practice only;
- how much math;
- examples from your own field;
- format;
- how long a sitting is.

Then it shows the plan of everything the topic is built from, and you mark each part *emphasize*, *brief* or *skip*. Nothing you didn't mark is dropped or thinned, and a one-line profile confirms it all. Save a setup as a preset (`finals`) and reuse it with `finals: <topic>`.

## Sample lessons

| Lesson | Format | Opens with |
|---|---|---|
| [**The Derivative**](https://mahdi13830510.github.io/explain-like-a-professor/showcase/derivatives/) ([source](showcase/derivatives/)) | interactive HTML | how can a stone have a speed at an instant, when distance ÷ time is 0/0? |
| [**How GPS Knows Where You Are**](https://mahdi13830510.github.io/explain-like-a-professor/showcase/gps/) ([source](showcase/gps/)) | interactive HTML | a phone hears "I'm here, and it's exactly this time", and nothing else |
| [**How ZIP Makes Files Smaller**](https://mahdi13830510.github.io/explain-like-a-professor/showcase/compression/) ([source](showcase/compression/)) | interactive HTML | why spend 8 bits on every letter, whether it's 'e' or 'z'? |
| [Eigenvectors](tests/sessions/eigenvectors.md) | chat | a bike-share fleet settling into a 600/400 split |
| [Bayesian probability](tests/sessions/bayesian-probability.md) | chat | a flaky CI test: did my commit break it? |
| [Gradient descent](tests/sessions/gradient-descent.md) | chat | camera autofocus, then an exact step-size ceiling from curvature |
| [Backpropagation](tests/sessions/backpropagation.md) | chat | the cost of nudging 79,510 weights one at a time |
| [KL divergence](tests/sessions/round2-kl-divergence.md) | chat | grading a forecaster you can only sample |
| [RSA](tests/sessions/round2-rsa.md) | chat | talking securely to a bank over café Wi-Fi |
| [TCP congestion control](tests/sessions/tcp-congestion-control.md) | chat | an unknown bottleneck and the 1986 congestion collapse |
| [A research paper: FedMuon](showcase/fedmuon-part1.md) | chat + figures | why averaging normalized updates finds a median, not the optimum |
| [Exam prep: eigenvalues](tests/sessions/round5-exam-eigen.md) | chat | an exam in two days: a plan, re-teaching of the weak spots, tiered problems, a mini-mock |
| [Every formula justified: Poisson + MLE](tests/sessions/round5-rigorous-poisson.md) | chat + figures | slicing an hour into n coin flips and letting n → ∞ |
| [One-page summary: bias–variance](tests/sessions/round5-summary-bias-variance.md) | chat | why a biased estimator can beat an unbiased one |
| [Research map: test-time training](tests/sessions/round5-research-ttt.md) | chat | 39 papers, every one retrieved and checked live |
| [Custom mode, question me as we go](tests/sessions/round6-custom-socratic.md) | chat, multi-turn | the student marks the plan, gets it wrong once, and the tutor finds the exact misstep |
| [Custom mode, 20-minute parts](tests/sessions/round6-custom-read.md) | chat, multi-turn | short sittings mean more parts, never thinner ones |
| [Gradient descent and momentum](tests/sessions/round7-figures-gd/index.html) ([figure sheets](tests/sessions/round7-figures-gd/figure-sheets/review.md)) | HTML | every figure built from one insight, then screenshotted and reviewed; one false insight caught by looking |
| [Maximum likelihood](tests/sessions/round7-figures-mle/index.html) ([figure sheets](tests/sessions/round7-figures-mle/figure-sheets/review.md)) | HTML | the likelihood drawn as the product of the observed bars, linked to ℓ(λ) |

The chat lessons were written by fresh Claude instances that had only this skill, and were scored against the [rubric](tests/rubric.md) (13 criteria at the time; it now has 24).

## How it's built

```
explain-like-a-professor/
├── SKILL.md                     core method: problem → format → component map → teach each → assemble → verify
├── references/                  loaded only when needed (progressive disclosure)
│   ├── formats.md               HTML / PDF / slides / notebook / simulation / animation: standards and QA
│   ├── voice.md                 writing like a good book: no assumed knowledge, examples that show something, machine-writing tells
│   ├── voice-models.md          how 3Blue1Brown, Veritasium, Feynman and great professor-authors write, distilled
│   ├── source-material.md       using the student's slides, notes, papers and code without narrating them
│   ├── figures.md               figures that build intuition: one insight each, mechanisms, controls, legends, review
│   ├── visuals.md               choosing, generating and verifying plots, animations, diagrams
│   ├── math-teaching.md         component protocol, equation protocol, worked component chains
│   ├── philosophy.md            lesson design; what the best explainers do
│   ├── examples-guide.md        mechanism-matched examples and a fact-checked example bank
│   ├── technical-subjects.md    algorithms, systems, networks, databases, ML, physics, stats
│   ├── research-papers.md       teaching (not summarizing) a paper
│   ├── literature-search.md     finding related papers: verified in-session only, snowballing, field maps
│   ├── custom-mode.md           custom mode: form-only questions, the plan you mark up, interaction styles, presets
│   ├── exam-prep.md             exam preparation: plans by time left, past papers, problem design, error log, mocks
│   ├── numbers.md               clean numbers: build backwards, stay exact, the wrong-method test, recipes
│   ├── implementation.md        theory → code that mirrors the math
│   ├── assessment.md            checks, mistake repair, retrieval and spacing
│   └── modes.md                 goal × depth: triggers, prefixes, output shapes
├── templates/html-lesson/       design system v3 + runtime (book typography, quiet figures, TOC, KaTeX, step-by-step derivations, SVG plotting, handles, tweens, play/step, self-tests)
├── scripts/check_html.py        headless-browser verification: JS errors, math, widget self-tests, overflow, screenshots, prose lint
├── scripts/lint_prose.py        flags references to slides/notes, machine-writing tells, figurative and vague language, compressed derivations, terms used before definition, messy numbers, figures without an insight, legend-style captions
├── scripts/claim_audit.py       extracts every checkable claim, exercise answer and figure insight into a ledger to verify before delivery
├── scripts/figure_review.py     screenshots every figure alone, in each of its states, for a visual review
├── scripts/nice_numbers.py      builds and checks hand-friendly numbers: integer eigenpairs, exact data sets, Bayes counts, the wrong-method test
├── examples/                    style-calibration sessions
├── showcase/                    finished lessons
└── tests/                       rubric, generated lessons, evaluation report
```

The skill went through several rounds of testing with fresh Claude instances, and was revised each round from their output and their critiques of the instructions. The full record is in [`tests/evaluation.md`](tests/evaluation.md).

## Contributing

Lessons that fall short are the most useful contribution. If `explain-like-a-professor` compresses, skips a step, picks a bad example, or ships a broken widget, [open an issue](https://github.com/mahdi13830510/explain-like-a-professor/issues) with the prompt and the part that went wrong. See [CONTRIBUTING.md](CONTRIBUTING.md).

If it helped you finally understand something, a ⭐ helps other people find it.

## License

[MIT](LICENSE). Inspired by the teaching of 3Blue1Brown, StatQuest, Welch Labs, Reducible and Computerphile; not affiliated with any of them.
