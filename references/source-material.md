# Source Material Is Not the Subject

Students often hand over material: lecture slides, a PDF chapter, course notes, a paper, a codebase, a homework sheet. That material tells you **what** to teach and **in what notation**. It is not what you are teaching. You are teaching the subject, the way a professor who knows it well would teach it if the slides had never existed.

## The failure this prevents

A lesson built on slides tends to turn into a commentary on the slides:

> ✗ "As slide 20 shows, the gradient is computed with the chain rule. The lecture then introduces momentum on slide 23. Note that the slides define β as…"
>
> ✗ "In the provided code, line 42 calls `orthogonalize()`, which the document explains in Section 3."
>
> ✗ "According to your notes, the bias term is handled separately."

Every one of those sentences points at a document instead of at the idea. The student already has the slides. What they lack is the understanding the slides assume, and commentary on the slides cannot give them that.

> ✓ "To change one weight deep inside the network, we need to know how the loss responds to it. The loss doesn't depend on that weight directly. It depends on it through every layer in between, and the chain rule is how we follow that dependence back, one layer at a time."

## Rules

1. **Teach the topic, not the document.** Write as if you were the author of a good textbook chapter on this subject. The source decides which topics, in which order, and with which symbols. The source does not get mentioned in the prose.
2. **No location references in the body text.** Never write "slide N", "page N", "the lecture says", "your notes", "the document", "the PDF", "the provided material", "the instructor", "line N of the code" in the explanation itself. The only exceptions are:
   - the **roadmap** at the top may say once, in one short clause, what the lesson covers ("This follows lectures 5–6 of your course");
   - when the student **asks** where something is in their material, answer that;
   - when the source contains an **error or an unusual convention** the student will meet in an exam, flag it once, in a small aside ("Your course writes the update with a plus sign and a negative learning rate; it's the same rule").
3. **Use the source's notation.** If the slides write θ for parameters, so do you. Matching the notation helps the student move between your lesson and their course. Matching their sentences doesn't.
4. **Fill in what the source skips.** Slides are compressed by design: a lecturer was there to talk over them. Every bullet point is a paragraph the lecturer said aloud and you now have to write. If a slide shows a result with no derivation, derive it. If it uses a term without defining it, define it. If it shows a picture, rebuild the picture as a figure that moves.
5. **Don't inherit the source's structure blindly.** Slides often go definition → formula → example. A good lesson goes problem → attempt → idea → formula → meaning. Reorder when the source's order teaches badly; keep the student's topics all covered.
6. **Don't paraphrase slide bullets into prose.** Turning "• SGD is noisy • noise helps escape saddle points" into "SGD is noisy, and this noise helps escape saddle points" is not teaching. Explain *why* it is noisy (each step sees one minibatch, not the whole loss), *what* a saddle point looks like, and *how* noise moves you off one.
7. **Exam scope still matters.** If the student is studying for a course, cover everything their material covers and point out what is likely examinable. Do it in the lesson's own voice ("this derivation is the one worth being able to reproduce").

## Code as source material

When the student shares code to understand:

- **Explain the ideas the code implements, then show where they live in the code.** Start with the problem the code solves and the algorithm behind it. Then walk through the code as the concrete form of that algorithm.
- **Don't narrate line by line.** "Line 12 creates a list. Line 13 loops over it." is a description, and the student can already read it. Say what a block is *for*: "this loop is the projection step: it removes from each new vector the parts that point along the ones we already have."
- Refer to code by **function and variable names**, not line numbers. Names stay correct when the code changes; line numbers don't.
- Quote short snippets inline when you discuss them, so the explanation reads on its own.
- If the code and the textbook algorithm differ (a numerical trick, an in-place update, a different sign convention), that difference is worth a paragraph: it is usually where the engineering knowledge is.

## Papers

A paper is a special case: there, the student is studying a specific contribution, so *what the authors claim and prove* is part of the subject. Citations stay, but quiet: see `research-papers.md`. Even then, the prose explains the mathematics and the method directly; "the authors then show in Section 4.2 that…" should be rare. Put the location in a small source tag and keep the sentence about the idea.

## Self-check

Search your draft for `slide`, `page`, `lecture`, `notes`, `document`, `material`, `provided`, `line \d`. Each hit in the body text is almost always a sentence to rewrite so that it talks about the idea. `scripts/lint_prose.py` flags these automatically.

A full worked case (slides in, lesson out, with the v1 failure beside it) is in `examples/from-slides.md`.
