*Summary depth, chat format (you're in a terminal and asked for one page). Say "teach me" if you want the full lesson, or "test me" for quiz-style problems.*

# The bias-variance tradeoff on one page

**The problem.** We fit a model to one training set, but we care about how it does on new data. The training set is a random sample: draw a different one and you get a different fitted model. A model's test error therefore has two sources you can control: it can be wrong *on average* over training sets, and it can *swing* from one training set to the next. Fixing one tends to worsen the other.

**The core idea.** At any input x, expected squared prediction error splits exactly into (systematic error)² + (sensitivity to the training sample) + (noise no model can remove), and model flexibility moves the first two in opposite directions.

### The one equation

Setup (these assumptions matter): y = f(x) + ε, where f is the true function, ε is noise with mean 0 and variance σ², independent of the training set. f̂ is the model fitted on a random training set D. Expectations are over D *and* the new noise, at a *fixed* input x.

```
E[(y − f̂(x))²]  =  (E[f̂(x)] − f(x))²  +  E[(f̂(x) − E[f̂(x)])²]  +  σ²
 expected test     Bias²                   Variance                  irreducible
 error at x        (wrong on average)      (spread across datasets)  noise
```

Why it holds (sketch): write y − f̂ = ε + (f − E f̂) + (E f̂ − f̂), square, take expectations. The three cross terms vanish because ε has mean 0 and is independent of D, and because E f̂ − f̂ has mean 0 by construction. This is an identity for squared loss only; for 0-1 classification loss there is no clean additive split like this.

### Key ideas: claim, why, when

1. **Bias comes from the model being too rigid.** If the model family cannot represent f (a line fitted to a curve), even its average over infinitely many training sets misses f. *Why:* averaging removes randomness, not a wrong shape. *When:* more data does not reduce bias; only a more flexible family (or better features) does.

2. **Variance comes from the model being too responsive to its sample.** A flexible model fits the particular noise in D, so it changes a lot when D changes. *Why:* each training noise value pulls the fit toward itself. *When:* more data does reduce variance. Example: k-nearest-neighbours with fixed training inputs predicts the average of k noisy labels, so its variance at x is σ²/k; its bias is the gap between f(x) and the average of f over those k neighbours, which grows as k grows and the neighbours get farther away.

3. **Flexibility trades one for the other.** Small k, high polynomial degree, deep unpruned trees, weak regularisation: low bias, high variance (overfitting). The reverse: high bias, low variance (underfitting). Adding a penalty λ (ridge, lasso) deliberately adds bias to cut variance. *When:* this is the *typical* pattern that gives the U-shaped test-error curve, not a theorem. Heavily overparameterised models (large neural nets) can show test error falling again past the point where they fit the training data perfectly ("double descent"), so don't treat the U-curve as a law.

4. **σ² is a floor.** No model, however good, gets expected squared error below σ² at x. *Why:* it is the variance of y around f(x) itself. Training error well below σ² is a strong sign you are fitting noise.

5. **A biased model can beat an unbiased one.** Total error is what counts, not bias alone. *When:* it wins when the variance it removes is larger than the squared bias it adds, which depends on the truth (see the example).

6. **Averaging models attacks variance.** Bagging and random forests average many high-variance trees fitted to resampled data. *Why:* averaging roughly independent errors shrinks their variance while leaving the average prediction, and hence the bias, about the same. Boosting, roughly, works the other way: it builds a flexible model out of rigid ones, reducing bias.

### A pen-and-paper example (illustrative numbers)

You want the true value at one input, f(x) = μ = 2. You get n = 4 noisy readings with σ² = 16, and compare two estimators: the plain average ȳ, and the shrunk version ½ȳ.

```
                    bias = E[est] − μ          variance              MSE = bias² + var
ȳ        (unbiased)  2 − 2 = 0                 σ²/n = 16/4 = 4        0 + 4 = 4
½ȳ       (shrunk)    ½·2 − 2 = −1              (½)²·4 = 1             1 + 1 = 2
```

Shrinking halves the error even though it is biased, because squaring the factor ½ cut the variance by 4 while adding only 1 of squared bias. (For predicting a new reading y, add σ² = 16 to both: 20 vs 18.) Now let the truth be μ = 4: the shrunk estimator's bias becomes −2, bias² = 4, MSE = 4 + 1 = 5, worse than the plain average's 4. Whether bias pays depends on how far the truth is from where you shrink towards, which is exactly why λ is tuned by cross-validation rather than fixed.

### How the ideas connect

Model flexibility → lowers bias, raises variance → their sum (plus σ²) is the test error → the best model sits where the drop in bias² stops paying for the rise in variance → you find that point with validation data, because training error only ever falls as flexibility grows.

### Common confusions

- *"Variance" is the spread of f̂(x) across different training sets at a fixed x*, not the spread of predictions across different x, and not the variance of the residuals on one fit.
- *"Low training error means low bias."* Training error mixes both and is optimistic; a model with near-zero training error can have high test error from variance.

Not on this page: the full derivation line by line, the decomposition for other losses, how cross-validation estimates test error, and double descent in detail.

### Recall questions (answers below, try first)

1. Which of the three terms does doubling the training set size shrink, and which does it leave alone?
2. In k-NN, what happens to bias and variance as k goes from 1 to n?
3. With μ = 2, σ²/n = 4 as above, what is the MSE of the estimator ¾ȳ?
4. Your model's training error is far below its validation error. Which term is the likely problem, and name two fixes.

<br><br><br>

<details><summary>Answers</summary>

1. Variance shrinks (σ²/n-type terms); bias is unchanged (it is a property of the model family); σ² is unchanged.
2. Bias rises (neighbours get farther from x, and at k = n every prediction is the global mean); variance falls (σ²/k).
3. Bias = ¾·2 − 2 = −½, bias² = ¼; variance = (¾)²·4 = 9/4; MSE = ¼ + 9/4 = 5/2. Better than ȳ (4), slightly worse than ½ȳ (2).
4. Variance (overfitting). Fixes: more data, stronger regularisation, a simpler model, or averaging (bagging).

</details>
