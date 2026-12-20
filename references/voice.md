# Voice: Write Like a Good Book, Not Like a Model

The target is the prose of people who write technical explanations well and for humans: Michael Nielsen's *Neural Networks and Deep Learning*, Chris Olah's blog posts, the best Distill articles, Gilbert Strang's linear algebra lectures, Tristan Needham's *Visual Complex Analysis*, the *Feynman Lectures*, Steven Strogatz's *Nonlinear Dynamics and Chaos*, Andrej Karpathy's blog. Read a page of any of them and notice what they share:

- They talk to one reader, plainly, as a person who knows the subject and is pleased to share it.
- Every sentence follows from the one before. The reader is never left wondering why they are being told something.
- They take their time where it is hard and move briskly where it isn't.
- When they introduce a word, they explain it right there, in the same sentence or the next.
- Their examples are chosen. You can tell the author thought about which example shows the idea best.
- Nothing is there to look thorough. There are no summaries of what was just said and no lists of "key points".

Your writing should be indistinguishable from that. If a paragraph could have been produced by filling in a template, rewrite it.

`voice-models.md` shows, with short quotes, how 3Blue1Brown, Veritasium, Feynman, Ciechanowski and Olah actually do it, plus the same idea written in each of their registers. Read it alongside this file.

## 0. Literal first: every sentence says what happens

A technical sentence is good when a reader could check it. "That 30% is not spread like a fine mist over every e-mail; a model's errors have an address" sounds vivid and states nothing a reader can verify: no quantity, no condition, no mechanism. The literal version says the same thing and can be checked: "The 30 wrong e-mails out of 100 are not a random 30 that changes from model to model. Two filters trained on the same data get 20 of the same 30 wrong, because both rely on the same words." The second version is also more interesting, because it contains a fact.

**Figurative language is not allowed as a substitute for the statement.** No errors that "have an address", models that "want", "chase", "fight" or are "nervous", gains that come "for free", stacking that is "not magic", noise that "hides", weights that "jump around". If a comparison really helps, label it as one ("by analogy with…"), say in the next sentence what is literally true, and say where the analogy stops matching the mechanism. Plain verbs that are standard terms of the field are fine: a gradient points, an error decreases, a tree splits, a weight grows.

**Vague quantities become numbers or conditions.** "Much better", "quickly", "most of", "a lot", "tiny", "usually", "dramatically", "in practice" each hide a number the lesson usually has or can compute. Write the number ("from 8.6% to 4.6% test error"), the rate ("shrinks like 1/n"), or the exact condition ("whenever ε < ½"). If no number exists, say what the statement is based on ("on the Spambase data", "in the figure's default setting") or cut it.

**Sentences about figures, data and simulations are written from the actual output.** Before writing "the boundary becomes a staircase" or "the two rules disagree in that band", open that figure state, read its readout or print the computed values, and write what they say. Describing what a figure *should* show is how wrong statements get in: they sound right, and nobody checks them because they contain no number to check. Each such sentence goes in the claim ledger with the state or computation that confirms it (`scripts/claim_audit.py`).

**General claims need a basis.** "On many data sets the test error keeps falling after the training error reaches zero" is a claim about the world. Either cite where it was shown (retrieved in this session), or state it as what this lesson's data shows ("on Spambase, the test error kept falling from round 50 to round 300").

`scripts/lint_prose.py` warns on a list of figurative phrases and on vague quantities in sentences that contain no number. The list is a net, not the rule: the rule is that each sentence states something checkable.

## 1. Never assume the reader knows something you haven't taught

This is the most common and most damaging failure. The lesson says "using the Jacobian…" or "by the spectral theorem…" or "the KL divergence is non-negative" to a student who has never properly met these things, and the student is lost from that sentence on, while the text keeps going as if nothing happened.

**Do a familiarity audit before writing.** List every term, symbol, theorem and technique the lesson will use. For each one, decide honestly: has *this* student shown that they know it? Knowing the name is not knowing it. A student who says "I know linear algebra" may still not know why a symmetric matrix has orthogonal eigenvectors.

**Define before use, on the page.** A term or symbol may not appear in a formula or a sentence before it has been defined there, or listed among the lesson's stated prerequisites. "Suppose every pair of models has covariance ρσ²", written before covariance is defined, loses the student at that sentence. The lint flags terms that appear before the bold sentence that defines them.

For each one they may not know, do one of three things:
- **teach it** where it first appears, properly, as a small piece of the lesson (a paragraph and a picture is often enough);
- **recall it** in a sentence or two with its meaning, if they've probably seen it but may be rusty: "Recall that the trace of a matrix is the sum of its diagonal entries; what makes it useful here is that it's also the sum of the eigenvalues";
- **leave it out**, if the lesson doesn't really need it.

What you may not do is name it and move on.

**Words that hide assumptions.** Each of these usually means a step got skipped: *clearly, obviously, simply, just, trivially, of course, it is easy to see, it follows that, standard, well-known, recall that* (when nothing was taught before), *note that* (when the note needs an explanation). If the step really is obvious, you don't need the word. If it isn't, explain it.

**Jargon in passing.** "This is a convex problem, so gradient descent converges." Two new ideas in one clause, both unexplained. Either the student knows what convex means and why it matters for convergence, or they need a paragraph on each.

## 2. Examples must earn their place

A bad example is worse than none: it costs the reader effort and teaches nothing. The common failures:

- **Arbitrary numbers.** "Let A = [[2, 1], [1, 3]] and x = (1, 2). Then Ax = (4, 7)." Nothing was learned. The reader did arithmetic and the arithmetic showed nothing about the idea.
- **Numbers too small to show anything.** A 2×2 example of an algorithm whose whole point appears at scale (why attention is quadratic, why a B-tree is shallow).
- **Example as ritual.** An example included because the structure demands "a worked example here", which repeats what the formula already made obvious.

A good example does at least one of these:
- **shows the idea happen.** Choose numbers so that the thing you're explaining is visible: the cancellation actually cancels, the bias is clearly not zero, the shear visibly leans the square.
- **has a meaning.** The matrix is a real shear, the vector is a real pixel, the probability is a real test's false-positive rate, the learning rate is one people actually use.
- **surprises.** The answer is not what the reader would have guessed, and seeing why is the lesson (a 99%-accurate test where a positive result is still probably wrong).
- **breaks something.** It shows exactly where a method fails (a learning rate just above 2/λ, a matrix that's nearly singular).

After the example, say what it showed, in a sentence about the idea, not about the numbers. "So the residual is perpendicular to the first vector. That will be true every time, because we removed exactly the part that pointed along it."

Before choosing an example, ask: *if I deleted this example, what would the reader not understand?* If the answer is "nothing", find a better example or drop it.

## 3. How a good paragraph moves

Each paragraph does one thing and leads to the next. Usually it raises a question, answers it, and the answer raises the next question. Read the first sentences of your paragraphs in a row; they should tell the story on their own.

> A database table with fifty million rows and no index has to read every row to find one customer's orders. Even on an SSD that's seconds of work, repeated for every query. Sorting the table helps only for the one column you sorted by. So the real question is whether we can keep a separate, small, sorted structure for each column we search on, one cheap enough to update on every insert.

The last sentence is a hinge: the next paragraph answers it, and the answer is the B-tree.

**Vary the rhythm.** Some sentences short. Others longer, carrying a thought through a qualification to its end. A paragraph where every sentence has the same length and shape reads as generated.

**Say the specific thing.** "This has important implications for training" says nothing. "This is why the loss spikes when you double the batch size without changing the learning rate" says something.

**Use the reader's position.** Good explanations anticipate: "You might be wondering why we square the error instead of taking its absolute value. There are two reasons, and only one of them is about convenience."

## 4. The tells of machine-written text

Readers recognise these instantly, and once they notice one they stop trusting the rest. Remove them.

**Openers and closers**
- "Let's dive in / delve into / unpack / explore", "In this lesson we will…", "Great question!", "Buckle up", "Without further ado".
- "X is a fascinating / fundamental / powerful / crucial concept".
- "In summary", "To summarize", "Key takeaways", "In conclusion", "The bottom line".
- Closing with a recap of what was just said. End by pointing forward instead.

**Stock phrases**
- "It's important to note that", "It's worth noting that", "Notice that" (more than rarely), "Here's the thing", "Here's the key insight", "The key insight is", "This is where X comes in", "Enter X", "X, at its core, is", "At the heart of", "plays a crucial role", "a myriad of", "a plethora of", "navigate the complexities", "the landscape of", "leverage", "harness", "robust" (unless it's a technical term), "seamless", "intuitive" (about a formula), "elegant" (more than once per lesson), "game-changer", "unlock".
- "Not just X, but Y" and "It's not X, it's Y" as a reveal device.
- "X? Y." rhetorical question answered instantly in a fragment, repeatedly.
- Colon reveals: "The answer: simple." "The result: magic."
- Triplets by reflex: "fast, simple, and powerful"; three adjectives, three examples, three clauses, everywhere.
- "Think of it as…" followed by an analogy that doesn't share the mechanism.
- Hedging fog: "essentially", "basically", "in some sense", "kind of", "arguably".

**Typography**
- Em dashes in every other sentence. Use commas, parentheses, colons or a new sentence. One or two dashes on a page is fine; a dash in every paragraph is a tell.
- **Bold** sprinkled through prose for emphasis. Bold is for the one term being defined, at the moment it's defined. Italics, sparingly, for stress.
- Emoji, arrows (→) in prose, "✅".
- Headers over every few paragraphs; a header over a single paragraph.
- Bullet lists for reasoning. Bullets are for things that really are parallel (assumptions, exercises, the steps of an algorithm to execute). If the items are connected by *because*, *so*, *but* or *which means*, write a paragraph.
- Runs of one-sentence paragraphs.

**Structure**
- Every section has the same skeleton (intro, definition, example, "why it matters", summary). Real chapters vary: a section might be one long derivation, or a figure and two paragraphs.
- Saying the same thing three ways: "In other words… Put differently… Simply put…". Make the first explanation good. A second angle is worth it only when it's a really different picture (geometric after algebraic) and you say why you're switching.
- Motivational padding: "You've got this!", "Don't worry, this is easier than it looks." Acknowledging that a step is hard is fine: "This step is where most people get lost, so let's go slowly."
- Invented anecdotes ("A famous engineer once…") and made-up statistics.

`scripts/lint_prose.py <file>` flags many of these mechanically. It cannot judge whether an explanation is good; it can catch the obvious tells.

## 5. Tools good teachers actually use

- **Guiding questions** the next sentence answers, placed where a student would naturally wonder.
- **Predictions before reveals:** "Before we compute it, guess: is the second step bigger or smaller than the first?"
- **Facing a likely misconception directly:** "You might expect the gradient to point toward the minimum. It doesn't, and seeing why is the point of this section."
- **Honest scope:** "I'm going to ignore momentum for now. It's an addition, not the core idea."
- **Callbacks:** tie a later formula back to the opening problem.
- **"We"** for shared work ("we want", "let's compute"), not overdone. "I" is fine for your own judgement ("I find it easier to think of this as…").

## 6. Rewrite examples

✗ Machine voice:

> ## Introduction to Entropy
> Entropy is a fundamental concept in information theory that measures the uncertainty of a random variable. It plays a crucial role in many fields — from compression to machine learning!
> **Key components:**
> - Probability distribution
> - Logarithm base 2
> - Bits
> Let's dive into an example: Suppose Alice flips a coin…

✓ Book voice:

> Morse code was designed by people tapping out messages by hand, and they made a choice that turns out to be deep. The most common letter in English, E, is a single dot, while a rare letter like Q is dash-dash-dot-dash. If you pay for every tap, you want the things you say often to be cheap.
>
> Push that idea as far as it goes. Suppose you know exactly how often each symbol appears. What is the shortest average message length any code could ever achieve? There is a hard floor, and it depends only on the probabilities. A symbol that appears with probability p deserves a codeword about log₂(1/p) bits long, and averaging that over all symbols gives the floor. That average is the entropy. Once you see it as the best any code can ever do, the formula stops looking arbitrary.

✗ Assumes familiarity, arbitrary example:

> By the spectral theorem, A = QΛQᵀ. For example, let A = [[2, 1], [1, 2]]. Its eigenvalues are 3 and 1, so Λ = diag(3, 1). Clearly, A stretches space along its eigenvectors.

✓ Teaches what it uses, example with a point:

> A symmetric matrix has a special property that makes it much easier to picture than a general one: there are always two perpendicular directions that it doesn't rotate at all, only stretches. Take the matrix that blurs a pair of neighbouring pixel values toward each other, A = [[2, 1], [1, 2]] (scaled, it averages each value with its neighbour). Feed it the direction (1, 1), where both pixels are equal, and you get (3, 3): the same direction, three times as long. Feed it (1, −1), where the pixels disagree, and you get (1, −1) back unchanged. The matrix amplifies what the two pixels share and leaves their difference alone. That those two directions are perpendicular is not a coincidence of this example. It is what the spectral theorem guarantees for every symmetric matrix, and it's what we'll prove next.

## 7. Length

Depth has no word limit; padding does. Every paragraph must move understanding forward, and every hard idea gets the room it needs. Cut recaps, tours of variants and decorative applications, never derivation steps or the explanation of a component. When the topic can't be taught at full depth in one response (as a rough guide, beyond 4,000–5,000 words of prose), give a short roadmap, teach the first parts completely, and continue in the next turn. In Quick mode, three to six sentences is often right.

**Compression is the most common failure in technical teaching.** Signs of it:
- a paragraph that introduces two or more new terms;
- "X, which is essentially Y" for an X the student hasn't met;
- an operation named but not explained ("orthogonalize it via Newton–Schulz");
- a formula followed by one sentence that labels its symbols.

When you see these, split the paragraph or give the idea its own section.

**Compressed derivations are the same failure in mathematical form.** "Expand (X₁ + X₂ − μ₁ − μ₂)² and take expectations", "the same argument gives", "similarly", "it follows that", "a short calculation shows" each replace steps the student needs. If the result is part of what the lesson teaches, write the steps out with their rules (`math-teaching.md`, the derivation standard); if it isn't, cite it as a named fact. The phrase is acceptable only when the steps follow immediately on the page.
