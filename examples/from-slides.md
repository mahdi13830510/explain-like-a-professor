# Example Session: Teaching From a Student's Slides (Deep mode, terminal formatting)

This shows the v2 behaviour for supplied material: the slides decide *what* is covered and *which notation* is used, and the lesson never narrates them. The slide text below is an illustrative excerpt of the kind of deck students share.

**Student:** *(attaches lecture slides)* I don't get slides 18–21, the softmax and cross-entropy part. Exam is next week.

> Slide 18 · Softmax
> • p_i = exp(z_i) / Σ_j exp(z_j)
> • Outputs sum to 1 → probability distribution
> Slide 19 · Cross-entropy loss
> • L = −log p_y
> Slide 20 · Gradient
> • ∂L/∂z_i = p_i − y_i  (nice!)
> Slide 21 · Numerical stability
> • subtract max(z) before exp

---

**What v1 tended to write** (the failure this example exists to prevent):

> ✗ "As slide 18 shows, softmax turns logits into probabilities. Slide 19 then defines the cross-entropy loss. The key insight on slide 20 is that the gradient is simply p − y, which the lecturer calls 'nice'. Finally, slide 21 notes that we subtract the max for stability."

Every sentence there points at the deck. The student already has the deck. What they're missing is everything the lecturer said out loud.

**What v2 writes:**

---

A digit classifier looks at a smudged handwritten digit and has to say which digit it is. Its last layer produces one number per class, a score that says "how much this looks like a 3", "how much like a 5", and so on. These scores are called **logits**, and they can be any real number: 2.0, −7, 0.1. Nothing forces them to be positive or to add up to anything.

But we want more than scores. We want the network to say "I'm 66% sure it's a 3", because then we can measure how wrong it was, and a loss needs exactly that. So the question is: how do you turn arbitrary real numbers into probabilities, which must be positive and sum to 1, without destroying their order?

Try the obvious thing first: divide each score by the total. With scores (2.0, 1.0, 0.1), that gives (0.65, 0.32, 0.03). It looks fine, until a score is negative. Scores (2, −1) would give (2, −1)/1 = (2, −1), which is a "probability" of 200% and another of −100%. Dividing by the total only works for positive numbers.

So first make every score positive, in a way that keeps their order, and then divide by the total. The exponential does both jobs: e^z is positive for every z, and a bigger z always gives a bigger e^z. That is softmax:

```
             exp(z_i)
  p_i  =  ─────────────          z_i : logit (score) of class i, any real number
           Σ_j exp(z_j)          p_i : predicted probability of class i, in (0, 1)
```

The numerator makes class i's score positive. The denominator is the same for every class: it's the total, so the p_i sum to 1.

Here are our three scores, for the classes "3", "5" and "8":

```
  z        =  (2.0,   1.0,   0.1)
  exp(z)   =  (7.389, 2.718, 1.105)     sum = 11.213
  p        =  (0.659, 0.242, 0.099)
```

Notice what the exponential did to the gaps. Scores 2.0 and 1.0 differ by 1, and their probabilities differ by a factor of e ≈ 2.7. A score gap translates into a *ratio* of probabilities, so softmax amplifies a lead. That's where the "soft" in its name comes from: it is a smooth version of "pick the maximum".

### How wrong was it?

Suppose the digit was actually a 5. The network gave the right answer 24% probability. We want a loss that is zero when the right class gets probability 1 and grows as that probability shrinks. Cross-entropy is the simplest such loss:

```
  L = −log p_y          y : the correct class
```

Here L = −log 0.242 ≈ 1.42. Had the digit been a 3, the loss would have been −log 0.659 ≈ 0.42. Why the logarithm, rather than, say, 1 − p_y? Because −log p_y punishes confident mistakes without limit. Giving the right class 1% costs log 100 ≈ 4.6. Giving it 0.01% costs about 9.2. A model that is sure and wrong should hurt much more than one that hedged, and 1 − p_y can never exceed 1.

### The gradient, and why it is so simple

To train, we need to know how the loss changes as each logit changes. The result is short enough to be suspicious: ∂L/∂z_i = p_i − y_i, where y_i is 1 for the correct class and 0 for the others. Let's derive it, because every step uses something you'll need again.

```
  L = −log p_y = −z_y + log Σ_j exp(z_j)          substitute softmax and use log(a/b) = log a − log b

  ∂L/∂z_i = −[i = y] + exp(z_i) / Σ_j exp(z_j)    derivative of −z_y is −1 only when i = y;
                                                   chain rule on log(Σ): (1/Σ) · exp(z_i)
          = p_i − y_i                              the fraction is exactly p_i; [i = y] is y_i
```

For our smudged 5:

```
  p − y  =  (0.659, 0.242, 0.099) − (0, 1, 0)  =  (0.659, −0.758, 0.099)
```

Read it as instructions for gradient descent, which moves each logit *against* its gradient. The "5" score goes up the most, because the probability it got was furthest from 1. The "3" score goes down a lot, because 0.659 was confidently wrong. The "8" score goes down only a little, since 0.099 was nearly right already. Each logit is pushed in proportion to how wrong its probability was. That's why the formula is worth remembering: it says the error signal is just "predicted minus true", the same shape as the gradient of squared error in linear regression.

### Why subtract the maximum?

Logits in a real network can be large. Suppose the scores were (1002.0, 1001.0, 1000.1). In 64-bit floating point, exp overflows past about e^709.8, so exp(1002) is infinity and the division gives infinity over infinity: NaN.

The way out comes from a property of softmax worth checking yourself: adding the same constant c to every logit doesn't change the output, because

```
  exp(z_i + c) / Σ_j exp(z_j + c)  =  e^c · exp(z_i) / (e^c · Σ_j exp(z_j))  =  p_i
```

So we may subtract any constant we like, and the safe choice is the largest logit. Then the biggest exponent is exp(0) = 1, nothing overflows, and the scores (1002.0, 1001.0, 1000.1) become (0, −1.0, −1.9), giving exactly the probabilities we computed above. Only the gaps between logits ever mattered.

---

**Try it.** (1) Before computing: if all three logits are equal, what does softmax output, and what is the loss? (2) Show that with two classes, softmax reduces to the logistic sigmoid σ(z₁ − z₂). (3) A classmate says: "the gradient for the correct class is always negative, so its logit always goes up." When does that fail to be true, or is it always true?

*Notes for calibration:* the slides' four topics are all covered, in their order and notation (z, p, y), which is what the student needs for the exam. Nothing points at a slide. The bullet "outputs sum to 1" became a question (how do we get probabilities at all?) and a failed first attempt. The "(nice!)" became a derivation and an interpretation. The stability bullet became an overflow you can see and the shift-invariance that fixes it.
