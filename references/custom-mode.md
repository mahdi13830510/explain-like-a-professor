# Custom Mode: The Student Sets It Up

Custom mode is for a student who wants control over how they're taught. It runs only when asked: `custom: <topic>`, "let me customize", "ask me how I want to learn this", or `custom` on its own (ask for the topic in the same message). Every other request keeps the usual behaviour: settings read from the wording, no interview.

It has two short rounds and a confirmation line. The design rule behind all of it: **the student decides what is taught and how much of it; the questions only ask about form.** Never ask for a purpose or a deadline and then decide from it, on your own, which topics matter. A model's idea of "what's important for an exam" comes from typical courses, not this student's course, and anything dropped that way is dropped silently. Coverage is decided in the open, by the student, in round 2.

## Round 1: how they want to learn (form only)

One structured question with at most four questions (the structured question tool's limit; without one, a numbered list the student answers in one line, e.g. `1b 2a 3c`). In each question the recommended option is **listed first and marked *(recommended)***. **Skip any question the conversation already answers** (in a terminal, the format is chat; "no math please" answers question 2), so usually four of these five are asked:

1. **How do you want to learn this?**
   - Read it: a full lesson, explained start to finish *(recommended)*
   - Question me as we go: a short piece, a question, then the next piece shaped by the answer
   - Problems first: try a problem, then learn what it needed
   - Practice only: problems with worked solutions, no lesson
2. **How much math?**
   - Key equations derived step by step *(recommended)*
   - Intuition first: only the equations that carry the idea
   - Every formula justified (rigorous depth, `modes.md`)
3. **Examples from which world?** Options inferred from what the student has said about themselves (field, course, job). **Field known:** their field first and recommended, then two fields where the topic has good examples, then "Whatever shows the idea best" (an ML student: *Machine learning / data (recommended)* · *Physics / engineering* · *Everyday situations* · *Whatever shows it best*). **Field unknown:** "Whatever shows the idea best *(recommended)*" first, then the two or three fields where this topic's examples are strongest.
4. **Format?** Chat · Interactive HTML lesson · PDF chapter · Jupyter notebook (slides, simulation and animation on request). Recommend the one that fits the topic, as SKILL.md describes.
5. **How long is one sitting?** No limit, in parts as needed *(recommended)* · About 45 minutes · About 20 minutes. This sets **pacing only**: where each part stops. It never decides what is cut or how deep anything goes.

Ask round 1 and round 2 in separate turns: round 2 depends on the topic map, which is quick to build but should be built properly.

## Round 2: the plan, marked by the student

Build the component chain exactly as SKILL.md Step 1 describes (dependency order, down to what they certainly know), and show it as a numbered list of one-line items. Every item starts as **normal**. The student marks only what they want to change:

| Mark | Meaning |
|---|---|
| **emphasize** | more depth: an extra worked example, an extra checkpoint question, a figure for each of its insights that can be seen (where the format allows), its common mistakes spelled out |
| *(normal)* | the full treatment the skill always gives (component protocol, `math-teaching.md`) |
| **brief** | the key idea, the one fact later steps use, and one example; no derivation unless a later step needs it |
| **skip** | not taught (they know it, or it isn't in their course) |

Show it like this, then stop and wait:

```
Here's what this topic is built from. Mark any line: emphasize / brief / skip
(skip = you know it, or it's not in your course). Unmarked lines get the full treatment.

 1. …
 2. …
 …
Reply like "1 skip, 4 emphasize, 9 brief". Anything your course covers that's missing?
```

Rules for the list:
- **Your suggestions are labelled as suggestions.** If you think an item is commonly examined, commonly skipped, or optional, you may say so in a short note after the item ("often not examined; your call"), but its mark stays *normal* until the student changes it.
- **Add what the student adds.** If they name a missing topic, place it where it belongs in the dependency order and confirm it in the profile line.
- **Keep it to roughly 6–12 items.** Show the whole map when it fits; the profile line then says how the items group into sittings. A bigger topic: map what can be taught first, and name the later topics in one line ("later: PageRank, MCMC"); each gets its own small map to mark when the student reaches it.
- **Added items keep everyone's numbers stable.** A topic the student adds gets the next free number (12, 13…) and is taught where it belongs in the dependency order; say where ("12 whitening, taught right after 10"). Never renumber: the student's marks refer to the old numbers.

**Dependencies.** If the student skips or briefs an item a later one depends on, trust them: don't override the mark, don't re-teach it, and don't quiz them on it up front. Where the later item uses it, recall the specific fact in a line with its justification (SKILL.md, "Verify prerequisites"), and say so in the profile line: "skipped 3; I'll recall det(A − λI) = 0 in one line where 4 uses it." If their answers later show the skipped idea is actually shaky, say so plainly and offer to un-skip it ("want item 3 back, briefly?"); don't silently re-teach it.

## The profile line

Before teaching, confirm the result in one line, with every mark listed, so nothing goes missing silently. Give a skip's reason only if the student gave one; otherwise just "skipped 11". The bold mark labels are part of the line's layout, not emphasis in prose. The profile line, the roadmap and the preset offer don't count toward the part's word budget.

> Question me as we go · key equations derived · ML examples · chat · 45-min parts · **emphasize** 4, 7 · **brief** 9 · **skipped** 1 (you know it)

The student can change any part of it at any time ("make 6 brief", "switch to problems first"); the setting persists for the conversation, as in `modes.md`.

**"Just go"** at either round uses the recommended options and leaves every item *normal*.

## What the answers change

| Answer | What it sets |
|---|---|
| Read it | learn goal (`modes.md`) |
| Question me as we go | learn goal, Socratic pacing (below) |
| Problems first | learn goal, problem-first pacing (below) |
| Practice only | exam goal without the exam profile: problems, solutions after, error log (`exam-prep.md` §4–6) |
| Intuition first / key equations / every formula | intuitive style / standard depth / rigorous depth |
| Examples from a world | the worked examples, applications and analogies come from that field when one carries the mechanism honestly (`examples-guide.md`, the mechanism test). If no example from their field fits a component, use the one that does and say why in a clause; never force a bad analogy to honour the choice. When the field's natural objects would break the number rules (ML's matrices are usually symmetric covariances, which hide transpose errors and make eigen-examples special), teach the mechanism on a built example labelled as such, and bring the field's real object in at the component where it belongs (the covariance at "symmetric matrices") |
| Format | the format, as in SKILL.md and `formats.md` |
| Sitting length | the part boundaries: about 1,500–2,000 words of prose for 20 minutes, 3,500–4,500 for 45 minutes (derivation and code blocks don't count). With *question me as we go*, a sitting is about 4–6 exchanges for 20 minutes and 8–12 for 45. Each part is at full depth for its marks; the lesson takes more parts, not thinner ones |

Marks change how much each component gets; nothing else may change it. **No silent omissions and no silent thinning:** an item marked normal gets the full treatment even when time is short; if the plan cannot fit the student's sittings, say how many parts it will take, don't compress.

## Interaction styles

**Question me as we go** (Socratic). Teach one component, or a meaningful piece of one: usually 150–400 words with its example. End with **one** question that uses what was just taught (predict, compute, derive a small step, find the flaw; `assessment.md`). Then stop and wait. On the reply: if right, say what made it right in a sentence and continue. If partly right or wrong, follow "When the student makes a mistake" in `assessment.md`: what was right, the exact step that went wrong, the misconception, a different picture; then a retry on a *closely related* question with new numbers, and stop again. Move to the next piece only once they get one right; after two misses on the same idea, work the retry in full, then ask one more fresh question on it later in the sitting. In terminal chat, add a figure only where an emphasized component's geometry or dynamics carries the idea (saved PNG, path given), not on every exchange. Emphasized components get two or three such exchanges. In an artifact format (HTML, notebook), this style becomes inline questions with answers hidden in `<details>`, since a file can't wait for a reply; say so in the profile line.

**Read it.** The usual lesson, in parts. Each part ends with its checkpoint questions (SKILL.md rule 5); the next part doesn't wait for the answers. If the student defers them ("later"), carry them forward and mark their answers whenever they arrive.

**Problems first.** Before teaching a component, give one problem the student can attempt with what they already know but can't fully solve yet (one that shows *why* the component is needed). Let them try; then teach the component, showing exactly what their attempt was missing. Struggling with a problem before instruction can deepen later understanding when the instruction that follows builds on the attempt (Kapur's "productive failure" research). Use it for components with a clear problem behind them; for pure definitions, teach first.

## Presets

A student who sets up custom mode often will want to reuse it. In the profile-line turn, right after the line, offer in one sentence: "Save this setup as a preset?" If they decline or ignore it, don't offer again in this conversation.

- **What a preset stores:** the round 1 answers only (style, math, examples, format, sitting length), written as the profile line *without* its marks: `finals: Question me as we go · key equations derived · ML examples · chat · 45-min parts`. Never the coverage marks: those belong to one topic.
- **Claude Code** (files available): keep presets in `~/.claude/explain-like-a-professor/presets.md`, one line each, `name: profile line`. Create the file if it doesn't exist; show the line you saved. `custom: list presets` reads the file; `custom: delete <name>` removes a line.
- **Using one:** `<name>: <topic>` (e.g. `finals: diagonalization`) or `custom <name>: <topic>` skips round 1 and goes straight to round 2 with the preset's answers. Check the file exists before treating an unknown prefix as a preset; an unknown word is just part of the topic. The built-in setting names (learn, exam, research, implement, notes, quick, summary, standard, rigorous, intuitive, formal, custom) can't be preset names. If the student picks one, explain why in a sentence ("`exam:` already switches to exam prep"), suggest two names, and save nothing until they choose. Names that only contain a reserved word (`exam-read`, `myexam`) are fine.
- **Without file access** (claude.ai, apps): the profile line is the preset. Tell the student they can paste it at the start of a future request to skip round 1.
