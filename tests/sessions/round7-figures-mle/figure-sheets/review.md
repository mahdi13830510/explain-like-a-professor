# Figure review: mle/index.html

Answer these for each sheet, honestly, before delivering:

1. **Cover the caption.** From the picture alone, could a student state the insight above? If not, the figure
   decorates. Make the insight the most visible thing in it, or delete it.
2. **The states.** Does going from one state to the next change exactly the thing the insight is about, and
   visibly (not one number in a corner)? Identical-looking states mean the control teaches nothing.
3. **Mechanism or result?** Does it show the thing *doing* the work (the residuals, the projection, the
   probability mass moving), or only an output curve? A result plot needs the mechanism figure before it.
4. **Can every mark be named?** Each curve, colour, dash and shaded region is labelled on the drawing or in a
   legend. Nothing overlaps, nothing is clipped, text is readable at this size.
5. **Controls.** Each control shows its symbol, its meaning and its current value; its range is the range where
   something interesting happens; the opening state already shows the idea.
6. **Would they miss it?** If this figure were deleted, would the lesson lose an insight? If not, delete it.

## #w-product (interactive)

- insight: The likelihood of p is the product of the probabilities p gives to the runs that actually happened, and this product is largest at p = 2/5, the observed failure fraction.
- states: initial, p = 1/5, p = 2/5, p = 4/5
- sheet: ./w-product.png
- verdict: keep / fix (what) / delete

## #w-slice (interactive)

- insight: The same table P(k failures | p) read down a column (p fixed) is a probability distribution over outcomes that sums to 1, while read along a row (data fixed) it is a likelihood over p whose area is 1/6, not 1.
- states: initial, column: p = 0.4, row: k = 2, row: k = 0
- sheet: ./w-slice.png
- verdict: keep / fix (what) / delete

## #w-log (interactive)

- insight: Taking the log changes the height of the likelihood but never where its peak is, and it turns a product that collapses toward 0 as n grows into a sum that keeps a clear peak.
- states: initial, n = 5, n = 20, n = 2000
- sheet: ./w-log.png
- verdict: keep / fix (what) / delete

## #w-pulls (interactive)

- insight: The maximum is where the failures' push k/p exactly balances the passes' push (n−k)/(1−p); their difference is the slope of the log-likelihood, and they cross at p = k/n.
- states: initial, p too small, balanced, p too large, no failures (k = 0)
- sheet: ./w-pulls.png
- verdict: keep / fix (what) / delete

## #w-poisson (interactive)

- insight: The rate that makes the observed counts least surprising is their average, 3: a smaller λ puts its probability to the left of the data, a larger one to the right.
- states: initial, λ too small, λ = mean = 3, λ too large
- sheet: ./w-poisson.png
- verdict: keep / fix (what) / delete

## #w-sigma (interactive)

- insight: The best σ balances two failures: a bell that is too narrow gives the far points almost no density, and one that is too wide spreads its density thin over every point; the balance is at σ = 2, the root-mean-square distance from the mean.
- states: initial, too narrow (σ = 0.8), best (σ = 2), too wide (σ = 5)
- sheet: ./w-sigma.png
- verdict: keep / fix (what) / delete

## #w-sharp (interactive)

- insight: With more data each likelihood narrows around the true p, so the estimates from different datasets crowd closer together, roughly in proportion to 1/√n.
- states: initial, n = 10, n = 160, n = 640
- sheet: ./w-sharp.png
- verdict: keep / fix (what) / delete
