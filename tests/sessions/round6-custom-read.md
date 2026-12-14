# Custom mode, read it in 20-minute parts: Markov chains

A fresh instance with only the skill files acted as the tutor; the student's turns were played by the evaluator.

---

**Student:** custom: Markov chains

**Tutor:**

Custom mode for Markov chains. First, a few questions about how you'd like to learn it. Since we're in a terminal, the lesson will be in chat, so I've left out the format question.

1. **How do you want to learn this?**
   a. Read it: a full lesson, explained start to finish *(recommended)*
   b. Question me as we go: a short piece, a question, then the next piece shaped by your answer
   c. Problems first: try a problem, then learn what it needed
   d. Practice only: problems with worked solutions, no lesson

2. **How much math?**
   a. Key equations derived step by step *(recommended)*
   b. Intuition first: only the equations that carry the idea
   c. Every formula justified

3. **Examples from which world?**
   a. Whatever shows the idea best *(recommended, since I don't know your field yet)*
   b. Computer science / machine learning (PageRank, text generation, MCMC)
   c. Physics / engineering (random walks, queues, reliability)
   d. Economics / finance (credit ratings, market regimes)

4. **How long is one sitting?** (This only decides where each part stops, never what gets cut.)
   a. No limit, in parts as needed *(recommended)*
   b. About 45 minutes
   c. About 20 minutes

Answer in one line, e.g. `1a 2a 3b 4a`, or say "just go" for the recommended options. Once I have your answers I'll show you the map of what Markov chains are built from, so you can choose what to emphasize, keep brief or skip.

---

**Student:** 1a 2a 3b 4c

**Tutor:**

Got it: a full lesson to read, key equations derived step by step, examples from CS and machine learning, in chat, in parts of about 20 minutes each.

Here's what this topic is built from. Mark any line: emphasize / brief / skip
(skip = you know it, or it's not in your course). Unmarked lines get the full treatment.

 1. Conditional probability and the law of total probability (the two rules every later step uses)
 2. The problem: predicting the next state of a system whose history keeps growing (sequences of states, what a "state" is)
 3. The Markov property: the next step depends only on the current state, and what that assumption costs you
 4. The transition matrix and state diagram: why each row sums to 1, reading a chain off a picture
 5. Moving a distribution forward one step: πₜ₊₁ = πₜP, derived from the law of total probability
 6. Many steps at once: Pⁿ and the Chapman–Kolmogorov equations
 7. Stationary distributions: solving π = πP, and what "stationary" does and doesn't mean
 8. Irreducibility and periodicity: the two ways a chain can fail to settle down
 9. The convergence theorem: when every starting point ends at the same π, and how fast (often stated without proof in a first course; your call)
10. Absorbing states and hitting times: expected steps until something happens (not in every course; your call)

Later parts, once this map is done: PageRank as a Markov chain, then MCMC (detailed balance and Metropolis–Hastings), which needs items 7–9 first.

At about 20 minutes a sitting, this map takes roughly four or five parts at full depth. Marking lines brief or skip shortens it; I won't shorten it any other way.

Reply like "1 skip, 4 emphasize, 9 brief". Anything your course covers that's missing?

---

**Student:** 1 brief, 10 skip

**Tutor:**

> Read it · key equations derived · CS/ML examples · chat · 20-min parts · **brief** 1 · **skipped** 10 (absorbing states and hitting times) · everything else full treatment

At 20 minutes a sitting this is four parts: Part 1 is items 1–3 (the problem and the Markov property), Part 2 is items 4–5 (the transition matrix and pushing a distribution forward), Part 3 is items 6–7 (many steps, stationary distributions), Part 4 is items 8–9 (when and how fast a chain settles). PageRank and MCMC come after that if you want them.

Want me to save this setup as a preset? Give it a name (say, `mc-style`) and next time `mc-style: <topic>` will skip the first round of questions.

---

## Part 1: The problem a Markov chain solves

### Two rules we'll lean on (item 1, brief)

Everything in this topic is built from two rules of probability, so here they are with the one fact each that later steps use.

**Conditional probability**, P(A | B), is the probability of A once you know B happened. You get it by zooming into the cases where B is true and asking what fraction of them also have A:

```
P(A | B) = P(A and B) / P(B)          definition (needs P(B) > 0)
```

The fact we'll use is this equation rearranged: P(A and B) = P(A | B) · P(B). A joint probability can always be built as "probability of the condition, times probability of the event given the condition".

The **law of total probability** says that if B must take exactly one of the values b₁, b₂, …, then you can find P(A) by splitting into those cases, working each one out, and weighting each by how likely the case is:

```
P(A) = Σ_b P(A | B = b) · P(B = b)
```

It's true because the cases don't overlap and together cover everything, so P(A) = Σ_b P(A and B = b), and each term is rewritten with the rearranged rule above.

Here's an example we'll keep using. Picture a small documentation site with three pages: Home (H), Docs (D) and Blog (B). These numbers are made up for illustration. Out of every 100 visitors, 60 land on Home, 30 on Docs and 10 on Blog. From Home, 40% click through to Docs next; from Docs, 70% go to another Docs page; from Blog, 20% go to Docs. What fraction of visitors are on Docs after one click?

Before reading on, it's tempting to average the three click-through rates: (0.4 + 0.7 + 0.2)/3 = 13/30 ≈ 0.433. That treats the three starting pages as equally common, which they aren't. Total probability weights each case by how many visitors are in it:

```
P(next = D) = P(D | H)·P(H) + P(D | D)·P(D) + P(D | B)·P(B)     total probability
            = 0.4·0.6 + 0.7·0.3 + 0.2·0.1
            = 0.24 + 0.21 + 0.02
            = 0.47
```

In counts: 24 of the 60 Home visitors, 21 of the 30 Docs visitors and 2 of the 10 Blog visitors, so 47 of 100. Keep this calculation in mind. In Part 2 it turns into one row of a matrix product, and that product is how a Markov chain moves forward in time.

### The problem: a history that keeps growing (item 2)

Now suppose you want to predict where a visitor goes *next*, to prefetch the page or to recommend one. You have logs of millions of sessions. What exactly should you estimate?

Each session is a sequence of pages: X₀ is the landing page, X₁ the page after the first click, X₂ after the second, and so on. Each Xₜ is a random variable whose value is one of the three pages. The possible values are called the **states**, and the set of them, {H, D, B}, is the **state space**. A sequence of random variables indexed by time like this is called a **stochastic process**, which is just a name for "a random quantity that evolves step by step".

The most honest model of a visitor would say that the next click can depend on everything they've done so far. Someone who went Home → Blog → Docs might behave differently from someone who went Docs → Docs → Docs, even though both are now on Docs. To write the probability of a whole session down without assuming anything, we apply the rearranged conditional-probability rule over and over, peeling off the last step each time:

```
P(x₀, x₁, x₂, x₃)
  = P(x₃ | x₀, x₁, x₂) · P(x₀, x₁, x₂)                         P(A and B) = P(A | B)·P(B)
  = P(x₃ | x₀, x₁, x₂) · P(x₂ | x₀, x₁) · P(x₀, x₁)             same rule on P(x₀, x₁, x₂)
  = P(x₃ | x₀, x₁, x₂) · P(x₂ | x₀, x₁) · P(x₁ | x₀) · P(x₀)     same rule on P(x₀, x₁)
```

(I'm writing P(x₀, x₁) as shorthand for P(X₀ = x₀, X₁ = x₁).) This is the **chain rule of probability**, and it's always true: no assumptions went in. It's also the source of the trouble. Look at the factors. Each one conditions on a longer history than the one before.

How many numbers would you need to store to use it? Take the last factor at step 10: P(X₁₁ | X₀, …, X₁₀). The history is 11 pages long, each one of 3 values, so there are 3¹¹ = 177,147 different histories, and for each you need a probability for each of the three next pages (two free numbers, since the three sum to 1). That's 354,294 numbers for one step of one tiny site. A real site with 1,000 pages has 1,000¹¹ = 10³³ histories of that length.

Storage is the smaller problem. The real failure is estimation. To learn P(next page | this exact 11-page history) from logs, you need many sessions that followed that exact history. Almost every long history appears zero or one time in any log, so almost every entry of the table would be a guess. The fully general model is expensive, and with real data it can't even be learned. What we need is an assumption that cuts the dependence on the past down to something small enough to estimate, while still letting the past matter somehow.

### The Markov property (item 3)

The bluntest assumption that does this is: the next state depends on the past *only through the current state*. Once you know which page the visitor is on now, knowing how they got there tells you nothing more about where they'll go next. Formally:

```
P(Xₜ₊₁ = j | Xₜ = i, Xₜ₋₁ = iₜ₋₁, …, X₀ = i₀) = P(Xₜ₊₁ = j | Xₜ = i)      for every t and every history
```

This is the **Markov property**, and it is an assumption, not a theorem: nothing forces real visitors to obey it. A process that satisfies it is a **Markov chain**.

Feed it into the chain rule and every long conditional collapses to a one-step one:

```
P(x₀, x₁, x₂, x₃)
  = P(x₃ | x₀, x₁, x₂) · P(x₂ | x₀, x₁) · P(x₁ | x₀) · P(x₀)     chain rule (always true)
  = P(x₃ | x₂)         · P(x₂ | x₁)     · P(x₁ | x₀) · P(x₀)     Markov property, applied to each factor
```

A session's probability becomes the probability of where it started, times one "where do you go from here" number per click.

We usually add a second, separate assumption: that the one-step probabilities are the same at every time, so P(Xₜ₊₁ = j | Xₜ = i) doesn't depend on t. This is called **time-homogeneity**. The Markov property says "only the present matters"; homogeneity says "the rules don't change with the clock". They're independent of each other. A chain whose click rates differ between a visitor's first click and their tenth can be Markov without being homogeneous. Everything in this course will assume both unless I say otherwise.

With both assumptions, the whole model for our site is: three starting probabilities, plus, for each of the 3 current pages, a distribution over the 3 next pages. That's 3 × 2 = 6 free transition numbers, against 354,294 for one step of the general model. And each of the 6 is estimable: to learn P(next = D | now = H) you count every click made from Home, in every session, at every position.

Here's what a path probability looks like. Using the illustrative rates above plus one more, that 10% of clicks from Docs go to Blog, what is the probability that a visitor who lands on Home goes Home → Docs → Docs → Blog?

```
P(X₁ = D, X₂ = D, X₃ = B | X₀ = H)
  = P(D | H) · P(D | D) · P(B | D)          Markov + homogeneous: one factor per click
  = 0.4 · 0.7 · 0.1
  = 0.028
```

About 3 in every 100 visitors who land on Home follow that exact path. What the calculation shows is that a path's probability depends only on which *transitions* it uses, never on what came before each transition. That's the whole content of the assumption, and it's why we can describe a Markov chain by a table of transitions, which is Part 2.

### What the assumption costs, and how to buy it back

The most common misreading of the Markov property is "the future is independent of the past". It isn't. Where a visitor lands still tells you a lot about where they'll be two clicks later; P(X₂ = B | X₀ = H) is generally not equal to P(X₂ = B). The past influences the future, but only by passing through the present. Given the present, the past adds nothing.

Whether that's true depends on what you call the state, and this is where the assumption genuinely fails. Take a bigram text model, the simplest language model: the state is the current word, and the next word is drawn from P(next word | current word). Ask it to continue "The keys to the cabinet ___". The current word is "cabinet", singular, so it will tend to favour "is". The right word is "are", because the subject was "keys", four words back. Information that matters has been thrown away, and no amount of data fixes that, since the model's state can't hold it.

The fix is to put more into the state. Let the state be the last k words instead of one. The new process is still a Markov chain (the next block of k words depends only on the current block), so all the machinery we're about to build still applies. For this sentence k = 2 isn't enough, since "the cabinet" still hides "keys"; you'd need the last four words, "keys to the cabinet". The price is the state space: with a vocabulary of V words there are Vᵏ states instead of V, so each extra word of memory multiplies the count by V. So the Markov property isn't really a claim about the world; it's a claim about whether your choice of state carries everything relevant. Choosing the state is the modelling decision, and the trade between memory and estimability is the same one we saw with the 354,294 numbers.

---

Before Part 2, try this. You fit the three-page model to real logs and find that visitors who reached Docs *from Blog* go back to Blog 40% of the time, while visitors who reached Docs *from Home* go to Blog only 5% of the time.

(a) Which assumption does this break, the Markov property or time-homogeneity? Say why in one sentence.
(b) Redefine the state so that the process is a Markov chain again. How many states does your new chain have, and what does one transition look like, say from the state you're in after Home → Docs?

Reply with your answers (or "next" to skip to Part 2), and I'll go through them before we build the transition matrix.

---

**Student:** yes save it, call it exam. I'll do the questions later.

**Tutor:**

About the preset: I can't use the name `exam`, because `exam:` is already a built-in prefix (it switches to exam-prep mode), so `exam: eigenvalues` would never reach your preset. Pick another name, such as `finals` or `deepread`, and I'll save it straight away. Nothing is saved yet.

No problem about the questions. They'll keep, and the answers are easier to see once you have the matrix below. Here's Part 2.

---

## Part 2: The transition matrix, and moving a whole population forward

### Putting the one-step rules in a table (item 4)

By the end of Part 1 the whole model of our site was "where you start" plus, for each current page, "where you go next". That's nine numbers P(Xₜ₊₁ = j | Xₜ = i), one for each pair (current page i, next page j). Nine numbers indexed by a pair want to live in a grid, with one row for each page you're on and one column for each page you go to. Here it is, with the illustrative rates from Part 1 filled in, plus the ones we hadn't needed yet:

```
                to:  H     D     B
from H           [  0.1   0.4   0.5  ]
from D           [  0.2   0.7   0.1  ]
from B           [  0.5   0.2   0.3  ]
```

This is the **transition matrix** P. Its entry Pᵢⱼ is the probability of moving to state j on the next step, given that you're in state i now:

```
Pᵢⱼ = P(Xₜ₊₁ = j | Xₜ = i)          definition; the same for every t (time-homogeneity)
```

For n states, P is an n × n matrix of numbers between 0 and 1. Read a row and you see one page's outgoing behaviour: from Blog, half the clicks go to Home, a fifth to Docs and the remaining 30% stay on Blog (a link to another post).

Add up each row: 0.1 + 0.4 + 0.5 = 1, 0.2 + 0.7 + 0.1 = 1, 0.5 + 0.2 + 0.3 = 1. That isn't a coincidence of these numbers. Row i is the conditional distribution of the next state given that you're in i, and from i the chain must go *somewhere* (staying put counts as going somewhere). So the probabilities over all destinations add to 1. A matrix with non-negative entries whose rows all sum to 1 is called a **stochastic matrix** (more precisely, row-stochastic). Every transition matrix is one, and any stochastic matrix defines a Markov chain.

Now add up a column. Column D gives 0.4 + 0.7 + 0.2 = 1.3. There's no rule that columns sum to 1, because a column mixes probabilities from three *different* conditional distributions, one per starting page. A column sum above 1 does carry information, though: lots of traffic flows into Docs and relatively little flows out (only 30% of Docs clicks leave Docs). Keep an eye on that 1.3; it's a first hint of where visitors pile up, and we'll see that happen in a moment.

The same chain can be drawn as a picture, and the picture is often how chains are given to you in the first place:

Figure: `round6-custom-figs/markov-part2-diagram.png`

*Each circle is a state and each arrow is a possible step, labelled with its probability. The arrows leaving any one circle add to 1.*

This is the **state diagram**. The translation is mechanical in both directions: the arrow from i to j with label p means Pᵢⱼ = p, a loop on a state is a diagonal entry Pᵢᵢ, and a *missing* arrow means that entry is 0. Our chain happens to have every arrow, which is why the drawing is crowded. Real web graphs are the opposite: a page links to a handful of others out of millions, so nearly every entry of P is 0. That sparsity is what makes it possible to compute with chains as big as the web, which we'll come back to with PageRank.

The path probability from Part 1 reads straight off either form. Home → Docs → Docs → Blog follows three arrows, so its probability is the product of their labels: P_HD · P_DD · P_DB = 0.4 · 0.7 · 0.1 = 0.028. A path is a walk along arrows, and its probability is the product of the arrow labels along the way.

### Moving a whole distribution forward one step (item 5)

A single path answers a question about one visitor. The more useful question is about all of them at once: if I know what fraction of visitors are on each page now, what fractions will be on each page after the next click? That's what you need to size a cache for each page or to forecast load.

We already answered it for one page. In Part 1, with 60, 30 and 10 out of 100 visitors on Home, Docs and Blog, the fraction on Docs after one click came from the law of total probability:

```
P(X₁ = D) = P(X₀ = H)·P_HD + P(X₀ = D)·P_DD + P(X₀ = B)·P_BD
          = 0.6·0.4 + 0.3·0.7 + 0.1·0.2 = 0.47
```

Look at which entries of P it used: P_HD, P_DD, P_BD, which is the *D column*. Each term multiplies "how many visitors are on page i" by "what fraction of page i's visitors move to D". So the new probability of page j is the current distribution weighted against column j.

To write this for every page at once, store the current distribution as a row vector, πₜ = (P(Xₜ = H), P(Xₜ = D), P(Xₜ = B)), so π₀ = (0.6, 0.3, 0.1). Then for each destination j:

```
πₜ₊₁(j) = P(Xₜ₊₁ = j)
        = Σᵢ P(Xₜ₊₁ = j | Xₜ = i) · P(Xₜ = i)       law of total probability, splitting on the current state
        = Σᵢ Pᵢⱼ · πₜ(i)                              definitions of Pᵢⱼ and πₜ
        = Σᵢ πₜ(i) · Pᵢⱼ                              reorder the product
```

The last line is exactly the rule for the j-th entry of a row vector times a matrix: entry j of πP is the row πₜ dotted with column j of P. So all three equations at once are

```
πₜ₊₁ = πₜ P              (1 × n) = (1 × n)(n × n)
```

That's the central equation of this part. In words: to find where the population will be, take where it is now and push each state's share along that state's outgoing arrows. Each state's mass πₜ(i) gets split according to row i of P, and each destination collects whatever lands on it.

The shapes explain why π sits on the *left*. P's rows are indexed by "from" and its columns by "to", and the sum has to run over "from", the index we condition on. A row vector times P sums over P's row index, which is what we want. Write it the other way round, Pπᵀ with π as a column, and you'd be computing Σⱼ Pᵢⱼ πₜ(j), which weights each *destination* by how many people are currently *at* that destination. That quantity means nothing. In our example it gives (0.23, 0.34, 0.39), which adds up to 0.96, not 1, so it isn't even a distribution. That's a quick test worth remembering: if a pushed-forward distribution doesn't sum to 1, you multiplied on the wrong side. (Some books use the opposite convention, with columns as "from"; then their matrix is our Pᵀ and they write Pᵀ-times-column-vector. Same chain, transposed bookkeeping.)

Will πₜ₊₁ always be a valid distribution? Its entries are sums of products of non-negative numbers, so they're non-negative. And their total is

```
Σⱼ πₜ₊₁(j) = Σⱼ Σᵢ πₜ(i) Pᵢⱼ          substitute the formula
           = Σᵢ πₜ(i) Σⱼ Pᵢⱼ           swap the order of the two finite sums
           = Σᵢ πₜ(i) · 1              each row of P sums to 1
           = 1                          πₜ is a distribution
```

The third line is where "rows sum to 1" earns its keep: no probability is created or lost in a step, only moved.

Now the full step for our site, every entry from the formula:

```
π₁(H) = 0.6·0.1 + 0.3·0.2 + 0.1·0.5 = 0.06 + 0.06 + 0.05 = 0.17
π₁(D) = 0.6·0.4 + 0.3·0.7 + 0.1·0.2 = 0.24 + 0.21 + 0.02 = 0.47
π₁(B) = 0.6·0.5 + 0.3·0.1 + 0.1·0.3 = 0.30 + 0.03 + 0.03 = 0.36

π₁ = (0.17, 0.47, 0.36)        sum = 1 ✓
```

Home lost most of its visitors (60 → 17), because only 10% of Home's clicks stay on Home, while Blog more than tripled (10 → 36), mostly fed by Home's 0.5 arrow. Nothing about π₁ is special; we can apply the same rule to it, and again to the result. Since each step is "multiply by P", t steps from the start is π₀ multiplied by P t times. Here are the first few steps (run in code, exact values rounded to 3 decimals):

```
t     Home    Docs    Blog
0     0.600   0.300   0.100
1     0.170   0.470   0.360
2     0.291   0.469   0.240
3     0.243   0.493   0.264
4     0.255   0.495   0.250
8     0.250   0.500   0.250
```

Figure: `round6-custom-figs/markov-part2-distribution.png`

*The share of visitors on each page after each click, starting from the 60/30/10 split. Watch the early swings die out.*

Something is happening that nothing we've derived so far predicts. The distribution swings around for the first few clicks and then stops moving, settling at what looks like exactly (1/4, 1/2, 1/4). Docs ends up with half of all visitors, which is the pile-up that column sum of 1.3 hinted at. Is that settled point a property of the chain, or of where we started? Why does it exist, and does every chain have one? Those are Parts 3 and 4: the stationary distribution, and the conditions under which every chain settles down.

The limits of this step are worth saying now. The equation πₜ₊₁ = πₜP is exact for a Markov chain, but it inherits both assumptions from Part 1. If visitors' behaviour depends on where they came from (your Part 1 question), the true page shares will drift away from these predictions. And if click rates change over time, say during a product launch, no single P describes every step.

---

Try this before Part 3. Suppose a newsletter goes out linking only to a new blog post, so this time every visitor lands on Blog: π₀ = (0, 0, 1).

(a) Without doing any arithmetic, what is π₁? Why does it have to be that row of P?
(b) Compute π₂ by hand.
(c) Predict: after many clicks, will this population end up at the same split as the 60/30/10 population did, or somewhere different? Give your reason before checking.

Your Part 1 questions are still open too, whenever you want them.

---

**Student:** ok call it deepread

**Tutor:**

Saved. This line is now in your presets file:

```
deepread: Read it · key equations derived · CS/ML examples · chat · 20-min parts
```

It keeps only how you like to learn, not today's marks on the Markov chain map, since those were specific to this topic. Next time, `deepread: <topic>` skips the first round of questions and goes straight to the topic map for you to mark. `custom: list presets` shows your saved presets and `custom: delete deepread` removes this one.

The Part 2 questions about the newsletter visitors who all land on Blog are still waiting, along with the ones from Part 1. Answer them whenever you like, or say "next" for Part 3 on stationary distributions.
