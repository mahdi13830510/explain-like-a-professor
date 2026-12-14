*Setting: learn + rigorous (every formula gets a card saying what it is, where it comes from and what breaks). I'm assuming chat in the terminal as the format, since you're in Claude Code; say "HTML" or "PDF" if you'd rather have an interactive or printable version. Math is in Unicode because LaTeX doesn't render here.*

This is long, so it comes in two parts. Part 1 (this message) builds the Poisson distribution from scratch and then derives the maximum-likelihood estimate of its rate, which is the thing you asked for. Part 2 asks how much to trust that estimate: the variance of a Poisson count, the standard error of λ̂, a confidence interval, and how to tell when your data isn't Poisson at all. The variance waits for Part 2 because nothing in the estimation argument needs it; it only matters once we ask how wrong λ̂ might be.

### The problem: counting things that happen at random moments

A help desk logs every ticket as it arrives. Tickets don't come on a schedule. Someone's laptop breaks at 10:14, two people lose their passwords at 10:31 and 10:33, and then nothing happens for forty minutes. Suppose the manager wants to staff the desk and asks two questions. How many tickets should I expect in an hour? And how likely is a bad hour, say seven or more tickets?

The first question has a number behind it: some average rate at which tickets arrive. The second question needs much more than an average. It needs the whole shape of the uncertainty: the probability of 0 tickets, of 1, of 2, and so on. What we want is a formula P(X = k) for the number of events X in a fixed window, built from nothing but the assumption that events happen "at random at a steady rate". Then, given a log of real hourly counts, we want the best estimate of that rate.

You might think the second part needs no theory: average the counts and be done. It turns out the average *is* the answer for this model, but that's a result, not a definition, and the argument that produces it is the same one that gives non-obvious answers for almost every other model you'll meet. So we'll derive it properly.

What does "at random at a steady rate" mean precisely? Here are the three assumptions everything below rests on. They really are parallel conditions, so a list is the honest format:

- **Constant rate.** The expected number of events in any window is proportional to its length. If an hour averages λ events, a minute averages λ/60.
- **Independence.** What happens in one stretch of time tells you nothing about any other, non-overlapping stretch. A burst of tickets at 10:31 doesn't make 10:32 more or less likely to get one.
- **No simultaneous events.** In a short enough slice of time, the chance of two or more events is negligible compared with the chance of one.

These are assumptions about the world, not mathematics, and they can fail. A server outage makes tickets arrive in a flood (independence fails); lunchtime is quieter than 10 a.m. (constant rate fails). We'll come back to what each failure does to the formula.

### Step 1: chop time into slices, and count with a coin

Nobody knows yet how to write down the probability of k events in continuous time. But we do know how to handle a process that happens in discrete trials, each one a yes/no coin flip. So here is the trick that makes the whole derivation work: cut the hour into n equal slices, small enough that (by the third assumption) each slice contains either zero events or one, never more. Each slice is now a coin flip. Heads, a ticket arrived in that slice; tails, it didn't.

What's the probability of heads? By the constant-rate assumption, a slice of length 1/n hours expects λ/n events. If a slice can hold at most one event, its expected count equals its probability of holding one, so p = λ/n.

```
p = λ / n                                              (success probability per slice)
what     the chance that one slice of length 1/n hour contains an event
status   consequence of two assumptions: constant rate (expected count in a
         slice is λ·(1/n)) and no simultaneous events (count is 0 or 1, so
         expected count = probability of 1)
terms    λ  events per hour (a rate, units 1/hour); n  number of slices
         (dimensionless); p  a probability (dimensionless)
why      proportional to slice length, not some other function of it: that is
         exactly what "steady rate" means. Half the time, half the chance.
checks   units: (1/hour)·(hour/n) is dimensionless ✓;  λ = 2, n = 4 → p = 1/2;
         n = 100 → p = 1/50
breaks   for small n, p = λ/n can exceed 1 (λ = 2, n = 1 gives p = 2): the
         "at most one event per slice" assumption is false for fat slices.
         That's why we will send n → ∞.
```

With n independent slices, each heads with probability p, the number of heads is a binomial count. You've probably seen the binomial formula; here's where each piece comes from, because every piece survives into the Poisson formula in some form.

To get exactly k heads out of n flips, you need some particular set of k slices to be heads and the other n − k to be tails. One particular arrangement (say, the first k slices heads, the rest tails) has probability pᵏ(1 − p)ⁿ⁻ᵏ, because the flips are independent so their probabilities multiply. Every other arrangement with k heads has the same probability, because it uses the same factors in a different order. So we multiply by the number of arrangements, which is the number of ways to choose which k of the n slices are heads: C(n, k) = n! / (k!(n − k)!).

```
P(X = k) = C(n,k) · pᵏ · (1 − p)ⁿ⁻ᵏ                  (binomial, n slices)
what     probability of exactly k events among n slices
status   derived: independence (multiply probabilities) + counting the
         arrangements (C(n,k))
terms    k ∈ {0, 1, …, n} the count; C(n,k) number of ways to pick which
         k slices fire; pᵏ those k fire; (1 − p)ⁿ⁻ᵏ the rest don't
why      a product because the slices are independent; a count of
         arrangements because the question "exactly k" doesn't care which
         slices fired
checks   n = 4, p = 1/2, k = 0: (1/2)⁴ = 1/16 = 0.0625
breaks   without independence the probabilities don't multiply and the
         formula is simply wrong (bursty arrivals give more 0s and more
         large counts than it predicts)
```

Now substitute p = λ/n. The binomial with n slices is a model of the hour, but a crude one: with n = 4 it says you can never get five tickets, because there are only four slices to hold them. The real process has no such cap. The obvious repair is to slice more finely. So the question becomes: as n → ∞ with p = λ/n, does the binomial settle down to a fixed distribution, and what is it?

Figure 1 shows the answer happening before we derive it.

![Binomial approaching Poisson](round5-rigorous-figs/fig1_binomial_to_poisson.png)

*Figure 1 (`round5-rigorous-figs/fig1_binomial_to_poisson.png`). Watch P(0) in the top-right corner of each panel climb toward 0.1353 as the slices shrink; by n = 100 the two sets of bars are nearly indistinguishable.*

In the first panel the blue bars stop at k = 4 (there are only four slices) and are too tall in the middle. By n = 100 the shape has stopped changing. Something is converging, and the job now is to find out exactly what.

### Step 2: take the limit, one factor at a time

Write the binomial probability with p = λ/n and then sort its pieces into ones that depend on n and ones that don't. This regrouping is the heart of the derivation, so I'll do it slowly.

```
P(X = k) = [n! / (k!(n−k)!)] · (λ/n)ᵏ · (1 − λ/n)ⁿ⁻ᵏ          substitute p = λ/n
         = [n! / ((n−k)!·nᵏ)] · (λᵏ/k!) · (1 − λ/n)ⁿ⁻ᵏ        move nᵏ from (λ/n)ᵏ next to
                                                               the n!, and 1/k! next to λᵏ
         = [n! / ((n−k)!·nᵏ)] · (λᵏ/k!) · (1 − λ/n)ⁿ · (1 − λ/n)⁻ᵏ
                                                               aⁿ⁻ᵏ = aⁿ · a⁻ᵏ
```

Three factors depend on n. The fourth, λᵏ/k!, doesn't, and it will survive into the answer untouched. Take the other three in turn, holding k fixed (we're asking about, say, exactly 3 tickets, while the slices get finer).

The first factor is a counting factor. Written out, n!/(n − k)! = n(n − 1)(n − 2)⋯(n − k + 1), which is k numbers multiplied together. Divide each one by one of the k copies of n:

```
n! / ((n−k)!·nᵏ) = (n/n) · ((n−1)/n) · ((n−2)/n) ⋯ ((n−k+1)/n)     k factors over k copies of n
                 = 1 · (1 − 1/n) · (1 − 2/n) ⋯ (1 − (k−1)/n)
                 → 1 · 1 · 1 ⋯ 1 = 1        as n → ∞               each j/n → 0, and there
                                                                    are only k factors (k fixed)
```

For k = 2 and n = 10 this factor is 10·9/100 = 0.9; at n = 100 it is 0.99. What it measures is the difference between choosing k distinct slices and choosing k slices with repeats allowed. With a million slices, the chance that two of your k chosen slices coincide is negligible, so the distinction stops mattering.

The third factor, (1 − λ/n)⁻ᵏ, also goes to 1, and for the same kind of reason: λ/n → 0, so 1 − λ/n → 1, and a fixed power of something tending to 1 tends to 1. With λ = 2 and k = 2: at n = 10 it is (4/5)⁻² = 25/16, at n = 100 it is (49/50)⁻² ≈ 1.04. It was correcting for the k slices that fired not being available to stay quiet, and with millions of slices, k of them hardly matter.

The second factor, (1 − λ/n)ⁿ, is the interesting one, because here the two effects fight. The base 1 − λ/n goes to 1, which pushes toward 1. The exponent n goes to infinity, and a number slightly below 1 raised to a huge power pushes toward 0. Which wins? Neither, exactly, and that's where e comes from.

Before reading on, try predicting. With λ = 2, what is (1 − 2/n)ⁿ for n = 4? It's (1/2)⁴ = 1/16 = 0.0625. For n = 10 it is 0.8¹⁰ ≈ 0.107, and for n = 100 it is 0.98¹⁰⁰ ≈ 0.1326. Those are exactly the P(0) values in Figure 1, and that is no coincidence: with k = 0 the first and third factors are exactly 1, so P(0) *is* this factor. It is the probability that every single slice stays quiet. It is creeping up toward something near 0.135.

To find the limit, take its logarithm, which turns the exponent n into a multiplier we can handle:

```
ln[(1 − λ/n)ⁿ] = n · ln(1 − λ/n)                          ln(aⁿ) = n·ln a
               = n · (−λ/n + r(n))                         ln(1 + u) = u + (error smaller than u),
                                                           with u = −λ/n → 0
               = −λ + n·r(n)
               → −λ                                        the error r(n) shrinks faster than
                                                           1/n, so n·r(n) → 0
so (1 − λ/n)ⁿ → e⁻λ                                        exp is continuous, so we can undo
                                                           the log inside the limit
```

The second line uses one fact that deserves its justification. The function ln(1 + u) has slope 1 at u = 0 (its derivative is 1/(1 + u), which is 1 at u = 0), so near zero it looks like the line u. More precisely, the difference ln(1 + u) − u is of size about u²/2, the next term of its Taylor series, which is why n·r(n) is about n·λ²/(2n²) = λ²/(2n) and vanishes. So the fight between "base → 1" and "exponent → ∞" ends in a draw at a specific value: the base is short of 1 by λ/n, there are n factors, and the shortfalls compound to e⁻λ. For λ = 2, e⁻² ≈ 0.1353, which is the orange P(0) in every panel of Figure 1.

```
(1 − λ/n)ⁿ → e⁻λ                                          (the probability of a quiet window)
what     the probability that none of n tiny slices fires, in the limit
status   derived (limit above); it is a standard characterisation of e^x as
         lim (1 + x/n)ⁿ, here with x = −λ
terms    λ the rate × window length (dimensionless here: events per window)
why      e appears because we compound a tiny per-slice chance over many
         slices, the same structure as continuously compounded interest,
         run downward
checks   λ = 0 → 1 (no rate, certainly quiet) ✓; larger λ → smaller ✓;
         λ = 2: n = 4, 10, 100 give 0.0625, 0.107, 0.1326 → 0.1353 ✓
breaks   if the rate varies across the hour, each slice has its own pᵢ and
         the limit becomes e^(−∫λ(t)dt): the total expected count still
         appears, but only the total
```

### Step 3: the Poisson distribution

Put the four limits back together. The first factor → 1, the second → e⁻λ, the third → 1, and λᵏ/k! was never affected:

```
P(X = k) = λᵏ e⁻λ / k!,        k = 0, 1, 2, …              (Poisson pmf)
what     probability of exactly k events in a window whose expected count is λ
status   derived: the n → ∞ limit of the binomial with p = λ/n, valid under
         the three assumptions (constant rate, independence, no
         simultaneous events). This limit result is often called the law of
         small numbers or the Poisson limit theorem.
terms    X a random count (integer-valued); k a specific count; λ > 0 the
         expected count in the window (events per window, so for a rate
         r per hour and a window of t hours, λ = r·t)
why      e⁻λ: every slice outside the k events stays quiet (from Step 2);
         λᵏ: k independent events, each contributing a factor λ;
         1/k!: the k events are indistinguishable, so the k! orders in
         which they could be listed describe the same outcome
checks   λ = 3: P(0) = e⁻³ ≈ 0.050, P(1) = 3e⁻³ ≈ 0.149,
         P(2) = (9/2)e⁻³ ≈ 0.224, P(3) = (9/2)e⁻³ ≈ 0.224
breaks   negative k or non-integer k: zero probability, it's a count.
         Bursty events (dependence): real data has more 0s and more big
         counts than this formula allows (overdispersion, Part 2)
```

Look at that check line for λ = 3. Going from k to k + 1 multiplies the probability by λ/(k + 1), because one more factor of λ comes in on top and one more factor of k + 1 on the bottom. So the probabilities rise while λ/(k + 1) > 1 and fall once it drops below 1. With λ = 3 the ratio from 2 to 3 is exactly 3/3 = 1, which is why P(2) and P(3) tie. The most likely count sits just below the rate, and for an integer rate there are two most likely counts. That ratio, λ/(k + 1), is the cleanest way to sketch any Poisson distribution in your head.

There's something odd about this formula worth stopping on. It has only one parameter. A normal distribution needs a centre and a spread; the Poisson gets its whole shape from λ alone. That is because we fed it so little: a rate and "randomness". The shape is forced by those assumptions, which is both why it fits so many phenomena and why it fails so visibly when the assumptions don't hold.

A probability distribution has to add up to 1 over all possible values, and it isn't obvious that this one does. Infinitely many terms, each with an e⁻λ in it:

```
Σₖ₌₀^∞ λᵏ e⁻λ / k! = e⁻λ · Σₖ₌₀^∞ λᵏ/k!                    e⁻λ doesn't depend on k; factor it out
                   = e⁻λ · e^λ                              Taylor series: e^λ = 1 + λ + λ²/2! + λ³/3! + …
                   = 1
```

```
Σₖ P(X = k) = 1                                            (normalisation)
what     the probabilities of all possible counts add to 1
status   derived (above), using the Taylor series of e^λ, which converges
         for every real λ
why      this is where the k! earns its keep a second time: λᵏ/k! are
         exactly the terms of e^λ, so e⁻λ is precisely the constant that
         makes the total 1. If you met the formula cold, this would be the
         reason e⁻λ is there.
checks   λ = 3: e⁻³·(1 + 3 + 9/2 + 9/2 + 27/8 + 81/40 + …) → 1; the first
         eight terms already add to about 0.988
breaks   nothing, given λ > 0; it's an identity
```

Now the expected count. We built the model by saying the window averages λ events, so we had better get λ back. Getting it is a good test that nothing went wrong in the limit.

```
E[X] = Σₖ₌₀^∞ k · λᵏ e⁻λ / k!                               definition of expectation for a count
     = Σₖ₌₁^∞ k · λᵏ e⁻λ / k!                               the k = 0 term is 0·(…) = 0, drop it
     = Σₖ₌₁^∞ λᵏ e⁻λ / (k−1)!                               k/k! = 1/(k−1)! for k ≥ 1
     = λ · Σₖ₌₁^∞ λᵏ⁻¹ e⁻λ / (k−1)!                         pull out one factor of λ
     = λ · Σⱼ₌₀^∞ λʲ e⁻λ / j!                               relabel j = k − 1
     = λ · 1                                                 the sum is the normalisation above
     = λ
```

```
E[X] = λ                                                   (mean of a Poisson count)
what     the long-run average count per window
status   derived (above)
terms    E[X] in events per window, same units as λ
why      the key step is k/k! = 1/(k−1)!: multiplying by k shifts the
         whole distribution down one place, leaving a copy of itself times λ
checks   λ = 3: Σ k·P(k) computed numerically = 3.000 ✓
breaks   it doesn't, for a true Poisson; but it is the fact the estimator
         below leans on, so if the rate drifts during your sampling period,
         "λ" is only the average of the drifting rate
```

This is what makes λ interpretable: it isn't a mysterious shape parameter, it's literally the average count. Keep that in mind, because in a moment the maximum-likelihood argument will hand us an estimator, and the fact that it lands on the sample average will look much less like luck.

Checkpoint. Two short ones before we move on; I'll give answers in my next message.

1. *Compute.* A rate of 3 tickets per hour. Using only the ratio λ/(k + 1) and P(0) = e⁻³, write P(4) and P(5) as fractions times e⁻³. Which is bigger, and by what factor?
2. *Find the flaw.* A colleague says: "Tickets average 3 per hour, so per 20 minutes it's Poisson with λ = 3, just measured over a shorter window." What's wrong, and what is the right λ?

### Step 4: from data to λ: what does "best estimate" even mean?

Now flip the problem around. Before, we knew λ and asked how likely each count was. Now we have counts and want λ. Here is an illustrative log (made-up numbers, chosen so the arithmetic stays exact): tickets in each of 8 one-hour windows.

```
hour      1   2   3   4   5   6   7   8
tickets   2   5   0   3   7   1   4   2          total 24
```

Several numbers could claim to estimate the rate. The average is 24/8 = 3. The median is 2.5. The most common count is 2. Which one is right, and is "right" even a meaningful question? We need a principle that picks an estimator for us, rather than picking one because it looks sensible. The principle is maximum likelihood, and it starts from a simple question: *for each possible λ, how probable would this exact data set have been?*

If λ were 0.5, getting a 7 in one hour would be wildly improbable. If λ were 20, getting a 0 would be. Some value in between makes the data we actually saw least surprising. Maximum likelihood says: estimate λ by that value.

To make this a formula we need the probability of the whole data set, not just one count. That's where the independence assumption comes in a second time. Different hours are non-overlapping windows, so their counts are independent, so the probability of seeing all eight counts is the product of the eight individual probabilities.

```
L(λ) = Πᵢ₌₁ⁿ P(X = xᵢ ; λ) = Πᵢ₌₁ⁿ λ^xᵢ e⁻λ / xᵢ!              (likelihood function)
what     how probable the observed data x₁, …, xₙ would be if the rate were λ
status   definition (of L), plus one assumption: the n counts are
         independent draws from the same Poisson(λ)
terms    xᵢ the observed count in window i (fixed numbers now); n number of
         windows; λ the unknown, which is now the variable; L(λ) a function
         of λ, not a probability distribution over λ
why      a product, because the windows are independent; the same λ in
         every factor, because we assume the rate is the same in each window
checks   all counts 0, λ → 0: every factor → 1, so L → 1 (a zero rate
         makes all-zeros certain) ✓
breaks   if windows are correlated (a bad morning spills into the next
         hour) the product overstates how much the data pins down λ
```

That card's "status" line hides the most common confusion in this whole topic, so let me say it outright. L(λ) is computed from a probability formula, so it's tempting to read L(3) as "the probability that λ is 3". It isn't. L(3) is the probability of *the data* if λ were 3. As a function of λ it doesn't even integrate to 1. For our data, ∫L(λ)dλ over all λ comes out to some number that has nothing to do with 1. The likelihood ranks values of λ by how well they predicted what happened; turning that into a probability about λ needs a prior, which is Bayesian inference and a different lesson.

### Step 5: why we take the logarithm

Maximising a product of eight factors directly is painful: differentiating it needs the product rule seven times over. The logarithm fixes this, and it's allowed to, because of one fact: ln is strictly increasing, so whatever λ makes L biggest also makes ln L biggest. Maximising one is the same as maximising the other.

```
ℓ(λ) = ln L(λ) = Σᵢ [xᵢ ln λ − λ − ln(xᵢ!)]                         ln of a product = sum of lns;
                                                                   ln(λ^x) = x ln λ; ln(e⁻λ) = −λ
     = (Σᵢ xᵢ) ln λ − nλ − Σᵢ ln(xᵢ!)                               collect terms: Σ xᵢ ln λ factors,
                                                                   and −λ appears n times
```

```
ℓ(λ) = S·ln λ − nλ − C,   S = Σxᵢ,  C = Σ ln(xᵢ!)                 (log-likelihood)
what     the log of how probable the data would be under rate λ
status   derived from L by taking ln (a monotone transformation, so the
         maximiser is unchanged)
terms    S total number of events observed (24 here); n number of windows
         (8); C a constant that doesn't involve λ
why      log, not L itself: sums are easier to differentiate than products,
         and in practice a product of thousands of small probabilities
         underflows to 0 in floating point while the sum of logs doesn't.
         The two terms compete: S ln λ rewards large λ (it explains the
         events you saw), −nλ penalises large λ (it predicts events you
         didn't see)
checks   only S and n appear: the individual counts matter only through
         their total, so 2,5,0,3,7,1,4,2 and 3,3,3,3,3,3,3,3 give the same
         curve up to the constant C
breaks   a model that isn't Poisson gives a different ℓ, and nothing below
         carries over
```

That "checks" line is worth a second look, because it's a surprising fact about this model. Whether your 24 tickets came as a steady 3 per hour or as a lumpy 0 here and 7 there, the likelihood curve for λ has exactly the same shape. The Poisson model, by assumption, doesn't see lumpiness as information about the rate. (Statisticians call S a *sufficient statistic* for λ: once you know it, the rest of the data tells you nothing more about λ.) Whether lumpiness should be ignored is another matter: it's evidence the Poisson assumptions might be wrong, which is exactly what Part 2 will test.

Figure 2 plots ℓ for our data. The constant C is dropped by plotting ℓ(λ) − ℓ(3), so the height measures how much worse each λ explains the data than λ = 3 does.

![Log-likelihood](round5-rigorous-figs/fig2_loglik.png)

*Figure 2 (`round5-rigorous-figs/fig2_loglik.png`). The curve has a single peak; notice it falls off faster to the left of the peak than to the right.*

You can check two of those dots by hand. Because C cancels in a difference,

```
ℓ(3) − ℓ(2) = 24·ln(3/2) − 8·(3 − 2) = 24·(0.405…) − 8 ≈ 1.73
ℓ(3) − ℓ(4) = 24·ln(3/4) − 8·(3 − 4) = 8 − 24·(0.288…) ≈ 1.10
```

A log-likelihood gap of 1.73 means the data was e^1.73 ≈ 5.6 times more probable under λ = 3 than under λ = 2. The asymmetry is real too: λ = 4 is 1.10 down, λ = 2 is 1.73 down, so the data argues more strongly against a rate one below the peak than one above it. That's the curvature of ln λ showing through, and it's why confidence intervals for a rate are usually lopsided.

### Step 6: find the peak, and confirm it's a peak

At the top of a smooth hill the slope is zero. So differentiate ℓ with respect to λ and set the derivative to zero. (The derivative of a log-likelihood has a name, the **score**, but nothing here depends on the name.)

```
ℓ′(λ) = d/dλ [S ln λ − nλ − C]
      = S/λ − n                         d/dλ ln λ = 1/λ;  d/dλ (nλ) = n;  C doesn't involve λ

set ℓ′(λ̂) = 0:
      S/λ̂ − n = 0
      S/λ̂ = n                           add n to both sides
      λ̂ = S/n = (1/n) Σᵢ xᵢ             multiply both sides by λ̂/n (λ̂ > 0, so this is allowed)
```

```
λ̂ = (1/n) Σᵢ xᵢ = x̄                                          (maximum-likelihood estimate)
what     the rate that makes the observed counts most probable
status   derived: the unique solution of ℓ′(λ) = 0 for S > 0 (the second-
         derivative card below confirms it's a maximum)
terms    λ̂ an estimate (a number computed from data, events per window);
         x̄ the sample mean of the counts
why      the balance between the two competing terms: S/λ is how much
         raising λ helps explain the S events seen, n is how much it costs
         in predicted-but-unseen events across n windows. They balance where
         the predicted total nλ equals the observed total S. Not the median,
         not the mode: those come from other principles, and for this model
         the likelihood never looks at them
checks   our data: λ̂ = 24/8 = 3 tickets/hour. Units: (events)/(windows) ✓.
         The likely wrong answers are all different: median 2.5, mode 2,
         dividing by n − 1 gives 24/7 ≈ 3.43
breaks   S = 0 (all windows empty): ℓ = −nλ − C has slope −n < 0
         everywhere, so there is no interior peak; the maximum sits at the
         boundary λ̂ = 0, which says "events are impossible". Data with no
         events can't distinguish "rare" from "never", and λ̂ = 0 should be
         reported with an upper bound, not taken at face value
```

The "why" line has the real idea: the MLE sets predicted total equal to observed total. Under rate λ, eight windows predict 8λ tickets; we saw 24; matching them gives λ = 3. Earlier we proved E[X] = λ, so the model's mean and the parameter are the same thing, and matching the model's mean to the data's mean is exactly what the likelihood asks for. That isn't true for every model. For data uniformly spread on [0, θ], the likelihood is maximised by the largest observation, not by anything like an average. So the Poisson MLE landing on x̄ is a property of the Poisson, not a law of nature.

A zero slope only says we're at a flat spot; it could be a valley or a ledge. The second derivative settles which:

```
ℓ″(λ) = d/dλ [S/λ − n] = −S/λ²                       d/dλ λ⁻¹ = −λ⁻²; n is constant
```

```
ℓ″(λ) = −S/λ² < 0  for all λ > 0 when S > 0                     (concavity)
what     how sharply the log-likelihood bends
status   derived (above)
terms    S, λ as before; ℓ″ in units of 1/λ²
why      negative everywhere means ℓ is concave: the slope only ever
         decreases, so it can cross zero once at most, and where it crosses
         is the single global maximum. No other peak can hide elsewhere
checks   our data at λ̂ = 3: ℓ″ = −24/9 = −8/3. Plugging λ̂ = S/n in
         generally gives −n²/S = −n/λ̂, so more windows → sharper peak
breaks   S = 0: ℓ″ = 0, the curve is a straight line with no peak (the
         boundary case above)
```

That last check is a preview of Part 2. The sharpness of the peak, n/λ̂, measures how much the data pins λ down. Eight hours give a peak of sharpness 8/3; eighty hours at the same rate would give 80/3, a curve ten times as sharp. Turning "sharpness" into a standard error is the first thing Part 2 does.

One more property belongs here, because it's the first thing to ask of any estimator: on average, does it hit the target?

```
E[λ̂] = E[(1/n) Σᵢ Xᵢ] = (1/n) Σᵢ E[Xᵢ] = (1/n)·nλ = λ          linearity of expectation; E[Xᵢ] = λ
```

```
E[λ̂] = λ                                                      (unbiasedness)
what     averaged over all data sets the process could produce, λ̂ is
         centred on the true rate
status   derived (above); uses only E[Xᵢ] = λ, not independence
why      linearity of expectation lets the average pass through the sum
checks   holds for n = 1: a single hour's count is an unbiased (if noisy)
         estimate of λ
breaks   it says nothing about how far a single λ̂ lands from λ; that's
         variance, Part 2. And unbiasedness isn't preserved by
         transformations: 1/λ̂ (the estimated mean gap between tickets) is
         biased, and is infinite whenever some data set has S = 0
```

Here's where the formulas, put together, connect back to the help desk. From 8 hours with 24 tickets, λ̂ = 3, and the Poisson model with λ = 3 then answers the manager's second question: P(X ≥ 7) = 1 − Σₖ₌₀⁶ 3ᵏe⁻³/k! ≈ 0.034, about one hour in 30. (That plugs the estimate in as if it were the truth. Part 2 shows how much uncertainty that hides.)

### Does this work on real data?

The classic test case is Ladislaus Bortkiewicz's 1898 tabulation of soldiers in the Prussian cavalry killed by horse kicks, counted per army corps per year: 10 corps over 20 years, 200 corps-years in all ([table at the University of York's history-of-statistics pages](https://www.york.ac.uk/depts/maths/histstat/bortkiewicz.htm)). Here the "window" is one corps-year, and the events are deaths: rare, unrelated to each other, spread across many soldiers each with a small chance. That matches the three assumptions well.

```
deaths in a corps-year (k)     0     1     2     3     4      total
corps-years with k deaths    109    65    22     3     1       200
```

Apply the MLE exactly as derived. The total number of events is S = 0·109 + 1·65 + 2·22 + 3·3 + 4·1 = 65 + 44 + 9 + 4 = 122, over n = 200 windows, so λ̂ = 122/200 = 0.61 deaths per corps-year. The model then predicts 200·P(k) corps-years with k deaths: for k = 0 that's 200·e⁻⁰·⁶¹ ≈ 108.7.

![Horse kicks](round5-rigorous-figs/fig3_horsekicks.png)

*Figure 3 (`round5-rigorous-figs/fig3_horsekicks.png`). The predicted counts (computed here from λ̂ = 0.61) sit within a couple of corps-years of the observed ones at every k.*

One estimated number, the average, reproduces an entire distribution: 109 versus 108.7 for zero deaths, 65 versus 66.3 for one, 22 versus 20.2 for two. That's what a correct model with a well-estimated parameter looks like. It's also exactly what the help-desk example can't show you, because 8 made-up hours are too few to see a shape. Whether a fit this close is "good enough", rather than just looking good, is a question with a formal answer, and it's in Part 2.

### What breaks, and where

The derivation used each assumption at a specific line, so each failure has a specific symptom.

Independence was used twice: to multiply slice probabilities in the binomial, and to multiply window probabilities in the likelihood. Break it (tickets arrive in bursts after an outage) and the counts become more spread out than Poisson: too many quiet hours and too many terrible ones. The estimate λ̂ = x̄ is still a reasonable estimate of the average rate, since unbiasedness never used independence, but every statement about uncertainty will be too optimistic.

The constant rate was used in p = λ/n. Break it (busy mornings, quiet afternoons) and each hour has its own λ. The count in a fixed window is still Poisson as long as the events are independent, with λ replaced by the total expected count in that window (the e^(−∫λ(t)dt) remark in Step 2). But pooling hours with different rates into one λ̂ gives you the day's average rate, which may be the wrong number to staff for at 10 a.m.

No simultaneous events was used to make each slice a coin flip. Break it (a bus unloads 40 passengers at once, and you count passengers) and the counts come in clumps. The fix is to count clumps (bus arrivals) as the Poisson events and model clump size separately.

Checkpoint (answers in my next message, along with the earlier two):

3. *Derive.* Suppose the windows have different lengths: the desk logged xᵢ tickets in tᵢ hours, with the tᵢ not all equal, and the model is Xᵢ ~ Poisson(r·tᵢ) for an hourly rate r. Write ℓ(r) and show that the MLE is r̂ = (Σxᵢ)/(Σtᵢ). Then check it on: 6 tickets in 2 hours, 3 in 1 hour, 3 in 1 hour. Why is the answer *not* the average of the three per-hour rates 3, 3 and 3 here, even though it happens to equal 3? Change the second window to 1 ticket and compare the two approaches.
4. *Predict.* If you double the number of logged hours and the average stays at 3, what happens to the second derivative ℓ″ at the peak? What do you expect that to mean for how precisely λ is known?

When you're ready, say "Part 2" and we'll turn the sharpness of the likelihood peak into a standard error, build a confidence interval for the help-desk rate, compute the variance of a Poisson count (it's λ too, and that coincidence is the basis of the standard check for whether data is Poisson at all), and run that check on the horse kicks.

Sources:
- [Bortkiewicz on horse-kicks, University of York history of statistics pages](https://www.york.ac.uk/depts/maths/histstat/bortkiewicz.htm)
