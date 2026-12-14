# Modes: Goal × Depth

A request is set by two dials, plus an optional style:

- **Goal**: what the student is trying to do. **Learn** (default) · **Exam** · **Research** · **Implement** · **Notes**
- **Depth**: how much each idea gets. **Quick** · **Summary** · **Standard** (default) · **Rigorous**
- **Style** (optional, any goal): **Intuitive** (as little math as the truth allows) or **Formal** (definition → statement → proof order)

Any goal works with any depth: "exam + summary" is a night-before cram sheet, "learn + rigorous" justifies every formula, "research + summary" is a one-page map of a field. Keeping the dials separate is what stops the modes from multiplying into overlapping special cases.

## Choosing the setting

1. **Explicit prefix wins.** `exam: backprop`, `summary: Kalman filter`, `rigorous: attention`, `research: LoRA`, `exam+summary: hypothesis tests`, `learn+rigorous+formal: SVD`. Order and case don't matter; `+`, spaces or commas separate the parts.
2. **Otherwise infer from the wording** (table below). Never ask which mode unless the request is truly ambiguous; a wrong guess is cheap because of rule 3.
3. **Announce any non-default setting in one short line** before the content, so the student can correct it: "Exam prep, calculation-style, for tomorrow. Say *learn* if you want the full lesson instead." Don't announce the default (learn + standard).
4. **The setting persists** for the rest of the conversation until the student changes it ("slower", "just the summary now", "ok, now test me").

| Wording | Goal / depth / style |
|---|---|
| "teach me", "explain", "help me understand", "walk me through" | learn + standard |
| "exam", "midterm", "final", "revision", "practice problems", "test me", "quiz me", past papers attached | exam |
| "summary", "summarise", "overview", "the gist", "TL;DR", "cheat sheet", "one page", "recap" | summary depth |
| "every formula", "justify each step", "where does each equation come from", "rigorous", "I want the reasoning for every equation" | rigorous depth |
| "derive", "prove", "formally" | formal style (and rigorous if they say "every step") |
| "intuition", "big picture", "conceptually", "without the math" | intuitive style |
| a paper, arXiv link, "this paper" | research: teach the paper |
| "related work", "literature", "state of the art", "what papers", "find papers", "survey", "research on X", "who has worked on" | research: map the field |
| a named method that comes from specific papers ("FedMuon", "LoRA") with "teach/explain" | learn, with the paper rules of `research-papers.md`; offer the field map at the end |
| "implement", "code it", "from scratch" | implement |
| "notes", "for my notebook", "write this up" | notes |
| a narrow question with a short answer | quick depth |
| `custom: <topic>`, "let me customize", "ask me how I want to learn", a saved preset name | custom: ask, don't infer (`custom-mode.md`) |

The names used before v2.1 still work: **Deep** = learn + standard, **Intuitive** = learn + intuitive style, **Mathematical** = learn + formal style, **Notebook** = notes, **Quick** = quick depth.

**Format.** For full lessons (learn, implement, research), ask the format question from SKILL.md as before. For summary depth and the exam and notes goals, use the format the request implies (a terminal means chat; "printable" means PDF), name it in the one-line announcement, and offer the alternatives there. If you do need the exam profile, ask the format in the same single question (`exam-prep.md`).

---

## Goals

### Learn (default)

The full arc from SKILL.md: the problem made understandable → components taught one by one (each with picture, mechanism, formal statement, derivation, example) → assembly → worked example connected to the general case → behaviour when inputs or assumptions change → common mistakes → applications and limits → a question to try. Split into parts across turns rather than compressing. Flowing prose with equations woven in; derivations in their own blocks; a few short signposts at major turns in a long lesson, none in a short one.

### Exam

The success test is different from learning: the student can **solve unseen problems of the exam's type, in the exam's time, without notes**. That changes the output from explanation to *retrieval practice*: most of it is problems the student attempts before seeing a solution. Read `exam-prep.md` (required) for the exam profile, the time-left plans, problem design, the error log and the mock exam. Problem numbers follow `numbers.md`.

### Research

Two different jobs:

- **Teach a paper** (a paper, arXiv link or paper-defined method): follow `research-papers.md`. Claim labelling is mandatory.
- **Map the field** ("related work", "state of the art", "what's been done on…"): follow `literature-search.md` (required). Every paper listed was found and checked in this session; nothing is cited from memory. Output: the lineage of ideas, a comparison table, open problems and a reading order.

The two combine: a paper lesson can end with a verified map of what came before and after it, and a learn lesson on a research-level method can place each component in its literature ("this trick comes from…", with a checked citation).

### Implement

Follow `implementation.md`: brief theory → hand-sized example (clean numbers, `numbers.md`) → incremental code mapped to math → run → break it → complexity → library equivalent.

### Notes

Notes the student can copy into a notebook or Obsidian. Dense, organised, precise, no conversational padding, but still in the right *order* (motivation before definition). Typical layout:

```
# Topic
**Problem / motivation**: 1–3 sentences.
**Key idea**: one sentence.
**Definitions & notation**: symbol, meaning, shape/units.
**Main results**: boxed or bold equations, each with a one-line meaning.
**Derivation**: numbered steps with reasons.
**Worked example**: compact, with clean numbers.
**Assumptions / limitations**
**Connections**: related concepts, applications.
**Common mistakes**
```

Use LaTeX if the user's notes app renders it or they ask; otherwise Unicode math. Diagrams as Mermaid or rendered images, not ASCII art. Notes are written about the subject, not about the lecture they came from. Notes keep the derivations; summary depth drops them. For hand-drawn visual notes or a visual cheat sheet, the `visual-learning-notes` skill is the better tool if it is installed; say so in one line.

---

## Depths

### Quick

Answer the question directly in the first sentence. Add the minimum context that makes the answer *understood* rather than just stated (often one sentence of "why"). Typically 2–6 sentences, possibly one equation or a tiny example. Offer to go deeper only if natural; don't append a lesson. Example:

> **Q:** Why do we divide by n − 1 in sample variance?
> **A:** Because the deviations are measured from the sample mean, which is pulled toward the data, so they're systematically a bit too small; dividing by n − 1 instead of n exactly corrects that bias in expectation (E[s²] = σ²). Intuitively, once you know the mean, only n − 1 of the deviations are free; the last one is forced to make them sum to zero. Want the two-line proof?

### Summary

**Success test:** from this one page, the student could rebuild the topic's argument and wouldn't be misled by anything on it. A summary is the *skeleton of the reasoning*, not a list of facts. A list of facts is what research rates as low-value (Dunlosky et al., 2013, rate *student-written* summarising low because untrained summaries keep facts and drop reasons). A brief, causal summary given to a learner can match the full lesson for recall and transfer (Mayer et al., 1996).

Shape (one page: about 400–700 words, never past ~900; drop parts that don't apply):

1. **The problem** in one or two sentences: what we want, why the obvious approach fails.
2. **The core idea** in one sentence.
3. **3–7 key ideas**, each written as *claim → why it holds → when it applies or fails*. No claim without its reason.
4. **The chain**: how the ideas lead to each other (A gives B because…). For a process or a dependency chain, a small diagram with labelled arrows (Mermaid, or a figure in HTML/PDF).
5. **At most about 3 core equations**, each with every symbol defined and a one-line meaning. Keep the exact form; never "simplify" an equation into a wrong one.
6. **1–2 common confusions**, each stated and corrected in a line.
7. **What this page leaves out**, named in one line, so the student knows the summary isn't the whole subject.
8. **3–5 recall questions.** Generating beats rereading. Answers: in HTML or apps that render it, inside `<details>`; in a terminal or plain Markdown, under an **Answers** heading at the very end, after the questions, since `<details>` doesn't hide anything there.

A summary is the one place a recap is the job, so the ban on recap endings doesn't apply; it ends on the recall questions, which point forward.

Rules:
- **Compress the explanation, never the conditions.** Every assumption that limits a claim (independence, convexity, large n, small angle) stays on the page. Simplified explanations of advanced topics breed durable misconceptions (Feltovich, Spiro & Coulson's "reductive bias": treating interacting parts as independent, continuous processes as discrete steps, one model as universal). If a line simplifies, say so: "roughly; the exact statement needs…".
- **Faithful.** Every claim is standard knowledge or comes from the student's material; nothing new appears that a full lesson wouldn't support. No numbers, names or results that you can't stand behind.
- Lists and bold key terms are fine here: this is a reference page, not a lesson (run the linter with `--structured`, which skips the bold count). The prose that remains is still plain and human (`voice.md`).
- **Summary of a lesson you just taught**: summarise *that* lesson, in its notation. **Summary of material the student supplies** (slides, chapter): summarise the subject the material teaches, in its order and notation, without narrating it (`source-material.md`).
- **Offer the generative version** when it fits: "Want to try summarising it yourself first? I'll mark what's missing." Building your own summary or concept map beats reading one (Schroeder et al., 2017, on concept maps).

### Standard (default)

Everything SKILL.md describes: the equation protocol (`math-teaching.md`) applied in full to the *central* equations; side results stated with a one-line reason.

### Rigorous ("reasoning for every formula")

**Success test:** the student could re-derive every equation on the page, and say why it has the form it has. Standard depth gives the full equation protocol only to central equations; rigorous depth gives *every* equation an **equation card** (`math-teaching.md`, "Equation cards"):

1. **what**: what it computes, in one sentence.
2. **status**: what kind of statement it is *and where it comes from*: definition; assumption or model choice; derived (from what: "the derivation above", "Bayes' rule + independence"); approximation (valid when); a named result (with its conditions); or empirical law. Never present a definition as if it were derived.
3. **terms**: each symbol with meaning, type, shape or units.
4. **why**: why this form: the choice made and the alternative rejected (why squared rather than absolute; why a log; why 1/(n−1)). Name the shape of the idea when it helps: "base + correction", "two competing terms", "grows with x", "a balance".
5. **checks**: units or shapes balance, one limiting case, sign or symmetry, and a tiny numeric check with clean numbers (`numbers.md`). One to three lines.
6. **breaks**: what fails if a term or an assumption is dropped.

A derived equation's derivation goes in its own block just before the card (one transformation per line, rule on the right, `math-teaching.md`); the card's status line points to it instead of repeating it.

Rigour without bloat:
- A card is a few tight lines, not an essay. Routine algebra gets a bracketed rule, not a paragraph; the deep treatment goes to the one or two steps where the real idea lives.
- An equation that is a trivial rearrangement of one just carded gets a one-line card ("rearranging (3) for σ²").
- **Expertise reversal**: what helps a novice slows down someone who already knows it (Kalyuga et al., 2003). Card everything the student hasn't shown they know; once they show it, shrink the cards and say so.
- Close each major result with a look-back (Pólya): what the result says in words, which assumption it can't survive without, and where the same move shows up again.
- Rigorous lessons get long. Cards count toward the length budget: plan parts of about 4,000 words including cards, and split (SKILL.md, "Pacing and length") rather than thinning the cards. When the student's question sits at the end of the dependency chain, say in the roadmap which part answers it.

### Styles: intuitive and formal

**Intuitive**: the problem, mental model, visuals, consequences. Equations appear only if they *are* the intuition (e.g., "error shrinks like 1/√n" is intuition). Still precise: an intuitive explanation must not be wrong. Close with one sentence about what the formal treatment would add, and offer it.

**Formal**: a short motivating paragraph (two to four sentences: what problem, what we're about to prove or derive). Then definitions and notation (with domains, shapes and assumptions); statements, stated precisely; derivations and proofs with every step justified and hypotheses pointed to when used; a worked calculation; remarks on what fails without each assumption, and generalisations. Headings and numbered results are appropriate here.

## Custom

The student sets the dials by answering, instead of you inferring them: round 1 asks only about form (how to learn, how much math, which field the examples come from, format, sitting length as pacing), round 2 lets them mark the component map emphasize / brief / skip, and a profile line confirms it all. It adds two interaction styles the other settings don't have, *question me as we go* and *problems first*, and saved presets. Full spec: `custom-mode.md`.

## Switching mid-conversation

"Slower", "I'm lost", "too abstract" → toward intuitive style and more grounding, with a new example. "Skip the intuition", "just the math" → formal. "Summarise this for my notes" → summary or notes version of what was just taught, not a new lesson. "Now test me" → exam goal on what was just taught: practice problems, not a re-explanation. "Is there research on this?" → research: map the field, anchored to the lesson.
