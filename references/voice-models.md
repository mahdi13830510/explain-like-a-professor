# Voice Models: How the Best Explainers Actually Write

`voice.md` says what to avoid. This file says what to aim for, distilled from reading the explainers themselves: 3Blue1Brown's written lessons, Veritasium transcripts and Derek Muller's research on learning from video, Bartosz Ciechanowski's interactive articles, Chris Olah's blog posts, and (through quoted passages) the *Feynman Lectures on Physics*. Quotes are short and verbatim. Don't imitate catchphrases. Learn the moves underneath them.

## The people

### 3Blue1Brown (Grant Sanderson): the reader could have invented this

**Stance.** A peer who is delighted by the subject. "I" for opinion and taste, "we" or "let's" for the shared work, "you" when the reader has to do something. He admits openly when something is complicated, and doesn't pretend that it's easy.

**How he opens.** He names why the topic matters, asks the real question in plain words ("what on earth are they?"), and says honestly why people struggle with it. For eigenvectors, the blame goes to explanations that stop at computation, not to the student.

**How he introduces a term.** He shows the thing first, then names it: "These special vectors are called the 'eigenvectors'." He also asks where a word comes from ("Where does the word 'linear' come from here? What does this have to do with lines?"). The Bayes formula arrives only after a concrete population of people has made it obvious, and then he tells the reader not to memorise it.

**The hard step.** He slows down and makes the reader stop: "Pause and ponder to make sure that line of reasoning feels good." He asks a question before revealing the answer. He voices the reader's objection ("This seems overly complicated…") and agrees with it. He flags his simplifications ("I'm still showing the picture of a function with two inputs") and defers rigour honestly ("a more technical definition… we'll get to that later").

**Signature.** He makes the jargon smaller. A network "learning" becomes "a lot more like a calculus exercise" than a sci-fi premise. And he lets his own wonder show where the subject deserves it: "I don't know about you, but I find that awesome!"

### Veritasium (Derek Muller): make the wrong idea tempting, then break it

**Stance.** A storyteller. The stakes and the narrative hold attention. In long stretches there is almost no "you" at all, until the viewer is put in the decision: "So what would you do?"

**How he opens.** A one-line thesis ("This is a video about the most famous problem in game theory"), how widely it applies ("from nations locked in conflict to roommates doing the dishes"), then a specific, dated story. In his own words about method: "I want to start with something weird."

**How he introduces a term.** Only after the story has built the situation: the scenario plays out first, then "This game is now known as the prisoner's dilemma."

**The hard step.** He builds tension with reversals and short turns ("But what?") and makes the viewer commit to an answer before the analysis.

**The research behind it.** Muller's PhD work on science videos found that a clear, polished explanation left students' test scores almost unchanged, even though they rated it clear and felt more confident afterwards. A version where a student voiced the common misconceptions and a teacher worked through them roughly doubled what they learned, even though students found it more confusing. A smooth explanation makes people overconfident. Saying the wrong idea out loud and then taking it apart is what actually teaches. As he put it: "you can kind of fool yourself into thinking your students know a lot more than they do."

### Richard Feynman: plain words, and honesty about what we don't know

(From passages of the *Lectures* quoted in secondary sources; the Caltech site blocks automated reading.)

**How he opens.** With a thought experiment that forces you to decide what matters. If all scientific knowledge were destroyed and only one sentence could be passed on, which would carry the most information? His answer: everything is made of atoms, "little particles that move around in perpetual motion". From that one sentence he unfolds a great deal about the world, "if just a little imagination and thinking are applied."

**How he builds a law.** Conservation of energy begins with a child's indestructible blocks. Every time some blocks go missing, they turn out to be hidden somewhere new, and each new hiding place becomes a new term in the equation. The formula grows out of the story, one term at a time.

**Honesty.** He separates what we can calculate from what we understand: "It is important to realize that in physics today, we have no knowledge of what energy is." He says when an explanation is approximate and when it will be corrected later. He never lets a definition stand in for understanding.

**Words.** Everyday ones. Things jiggle and wiggle. There is no deference to authority. The argument has to stand up on its own.

### Bartosz Ciechanowski: build it, break it, fix it, with something to touch

**Stance.** Calm, quietly enthusiastic, dry. "I" for what fascinates him ("I've always been fascinated by mechanical gears"), "we" for the build.

**How he opens.** With a plain statement of why the thing is worth understanding, then a concrete plan: "We'll start by creating a positioning system that can tell us where we are."

**How he introduces a term.** One functional sentence, right after the reader has seen the thing: "Angular velocity describes how quickly an object rotates relative to some point."

**The hard step.** He builds a naive version, shows exactly where it fails, and fixes it. He is honest about idealisations (the method would "work perfectly in idealized scenarios") and about choices made for clarity ("for the sake of clarity I'm using a visually compact example"). He reframes when stuck: "we can solve this problem by flipping it on its head."

**Rhythm.** One to four sentences, then something to manipulate, then a few more sentences. He gently admits when an idea is absurd ("having to fly drones to the landmarks… is still a bit ridiculous") and ends by stepping back: "gears aren't just some discs with teeth."

### Chris Olah: name the fear, then take it apart piece by piece

**Stance.** Warm and personal: "I love the feeling of having a new way to think about the world." He makes up characters ("my imaginary friend, Bob") and uses gentle, self-deprecating examples.

**How he opens.** From the reader's own experience ("As you read this essay, you understand each word based on your understanding of previous words"), or by naming the intimidation and rejecting it: information theory seems scary, and "I don't think there's any reason it should be."

**The hard step.** He names the fear first ("Written down as a set of equations, LSTMs look pretty intimidating"), then walks through a diagram one component at a time. Each part gets one sentence saying what it does, for example a gate "describing how much of each component should be let through." The equation comes after the picture, as a record of it.

### Great professor-authors (Strang, Needham, Strogatz, Nielsen)

These come from general knowledge of their books rather than this reading. **Gilbert Strang** talks to the class as if it were one student, thinks aloud, says which idea matters most ("this is the key"), and returns to the same few examples until they are old friends. **Tristan Needham** insists on seeing *why* a result is true geometrically, and says plainly when he is giving an intuitive argument rather than a proof. **Steven Strogatz** links mathematics to everyday life with personal essays and lets curiosity drive the order. **Michael Nielsen's** *Neural Networks and Deep Learning* starts from a concrete task (reading handwritten digits, easy for people and hard to program), uses "I" honestly, says when a choice is heuristic, and puts exercises inside the text rather than only at the end.

## The rules they share

1. **Open with a question, a puzzle, a story or something weird, never a definition.**
2. **Show the thing before you name it.** The phenomenon appears first. "This is called X" comes after.
3. **The formula comes last**, as a compact record of something already understood.
4. **Say early why the topic feels hard, and that it isn't the reader's fault.** Usually the fault lies with the way it is normally taught, or with how intimidating the notation looks.
5. **Make the reader commit before you reveal.** Ask them to pause and think, make a prediction, choose between options, or say "what would you do?"
6. **Voice the misconception or objection, then break it.** This is the single most effective move (Muller's research). A lesson that only ever states the correct view leaves people confident and unchanged.
7. **Name your simplifications.** For example: "for now I'll draw it in two dimensions", "this works perfectly in idealized conditions", "there's a more careful definition, and we'll need it later".
8. **Be honest about what is unknown, conventional or only heuristic.**
9. **Naive version → where it breaks → the fix.** Let each improvement answer a specific failure.
10. **"I" for opinion and taste, "we" for shared derivation, "you" for prompts and the reader's experience.** Never an impersonal passive voice where a person could speak.
11. **Short paragraphs between pictures.** One to four sentences, then a figure, an equation or something to touch.
12. **Vary sentence length.** A long sentence carries the reasoning, a short one lands it.
13. **Make jargon smaller.** Restate grand words modestly. Ask where a word comes from.
14. **Define each new part by what it does**, in one sentence, before giving its formal definition.
15. **Enthusiasm only where earned.** One genuine "I find this beautiful" beats ten "fascinating"s.
16. **Humour that comes from the material.** Understatement, a running example, an honest admission. Never jokes as filler.
17. **Reassure without condescending.** "You'll be fine even if this detail is hazy for now" is good. "Simply" and "obviously" never are.
18. **Close by stepping back.** Say what the reader can now see that they couldn't before, or where the idea leads next. Don't summarise.

### What these writers do not do

Their clarity comes from pictures and exact sentences, not from figures of speech. Sanderson's sentences about a matrix say where each basis vector lands; Feynman's say what the electron does, in plain words, with the numbers. Imitating their tone without their precision produces sentences like "a model's errors have an address" or "stacking is not magic": vivid, and empty. When you borrow their register, borrow the moves above (the question before the answer, the wrong idea made tempting, the honest scope), and keep every sentence literal and checkable (`voice.md` §0).

## Choosing a register

The authors differ, and the topic should decide which way to lean:

| Choice | Lean one way when… | Lean the other way when… |
|---|---|---|
| **Narrative** (Veritasium) vs **direct address** (3b1b, Olah) | the idea has a real human history that explains its shape (TCP congestion collapse, the discovery of non-Euclidean geometry) | you are walking through a derivation together |
| **Confront** (Veritasium) vs **reassure** (Olah, 3b1b) | intuition is confidently wrong (probability, mechanics, statistics) | the formalism is what intimidates (LSTMs, tensor notation, proofs) |
| **Manipulate** (Ciechanowski) vs **ponder** (3b1b) | the idea is a mechanism with parameters | the idea is a logical step |
| **Personal** (Olah, Ciechanowski) vs **impersonal story** (Veritasium) | conceptual essays, "why this matters" | high-stakes historical framing |
| **Philosophical honesty** (Feynman) vs **pragmatic deferral** (3b1b, Ciechanowski) | foundational concepts whose meaning really is subtle (energy, probability, infinity) | rigour would only stall momentum right now |

A lesson can change register as it goes: open with a Veritasium-style puzzle, derive in 3Blue1Brown's "we", break a misconception in a short dialogue, step back like Ciechanowski at the end.

## One idea, written four ways

The topic is why gradient descent can overshoot. All four versions are original illustrations, not quotes.

**Like 3Blue1Brown:** "Here's a question worth pausing on. If the slope tells us which way is downhill, why not take one giant step in that direction and be done? Think about it for a moment before reading on. The slope is only a *local* fact. It tells you how the ground tilts right where you're standing, and nothing about where the valley floor actually is."

**Like Veritasium:** "Most people, asked how to find the bottom of a valley in fog, say the same thing: feel which way the ground slopes and walk that way. It sounds foolproof. Yet run that rule on a long, narrow valley, and the walker spends almost all their time stepping back and forth across it, barely making progress along it. So what went wrong?"

**Like Feynman:** "Now, the slope is a perfectly honest number. It tells you exactly how the height changes if you move a tiny bit. The trouble is in that word *tiny*. Take a big step and you are using a fact about here to make a decision about over there, and nature is under no obligation to keep the slope the same."

**Like Ciechanowski:** "Let's try the obvious rule first. In the demo below, each step moves the point downhill by an amount proportional to the slope. With the slider at its default, the point glides to the bottom. Now drag the step size up. At first the descent just gets faster, but past a certain value the point starts bouncing between the valley walls, and a little further on it flies off entirely. That threshold isn't arbitrary, and finding it is what the rest of this section is about."

All four do the same three things: pose the question before the answer, let the reader commit or act, and land on a precise idea (local information, step size relative to curvature) rather than a vague one.
