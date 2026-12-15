# Figure review: gd/index.html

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

## #f-grad (interactive)

- insight: The negative gradient crosses each contour at a right angle, so on an elongated bowl it points across the valley rather than at the minimum, and only on the bowl's axes do the two directions agree.
- states: initial, off the axes (6, 3), near the long axis (9, 1), on the long axis (8, 0)
- sheet: ./f-grad.png
- verdict: keep / fix (what) / delete

## #f-1d (interactive)

- insight: Each gradient step multiplies the distance to the minimum by 1 − ηa, so for ηa between 1 and 2 the iterates jump across the minimum yet still close in, and past ηa = 2 every jump lands farther away than the last.
- states: initial, η = 1/4, η = 3/4, η = 1, η = 5/4 (from x₀ = 5)
- sheet: ./f-1d.png
- verdict: keep / fix (what) / delete

## #f-2d (interactive)

- insight: On a quadratic, gradient descent shrinks each eigen-direction by its own factor 1 − ηλ, so the rate is the worse of the two factors: the steep direction caps η and the flat direction then sets the speed.
- states: initial, η = 1/10, cautious, η = 1/5, balanced, η = 0.24, near the wall, η = 0.26, past the wall
- sheet: ./f-2d.png
- verdict: keep / fix (what) / delete

## #f-bound (interactive)

- insight: The curvature bound puts a parabola above the loss that touches it at the current point; any step with η < 2/ℓ lands below the starting height on that parabola, so the loss, which lies under it, must have dropped.
- states: initial, η = 1/ℓ, η = 2/ℓ, η = 2.5/ℓ
- sheet: ./f-bound.png
- verdict: keep / fix (what) / delete

## #f-vel (interactive)

- insight: The velocity is a discounted sum of past gradients: when they agree the terms pile up to 1/(1−β), and when they alternate they cancel down to 1/(1+β), so momentum amplifies the steady direction and damps the oscillating one.
- states: initial, β = 0 (plain GD), β = 1/2, β = 0.8
- sheet: ./f-vel.png
- verdict: keep / fix (what) / delete

## #f-mom (interactive)

- insight: On the same narrow valley, tuned momentum shrinks the distance to the minimum by about 2/3 per step against plain gradient descent's 12/13, even though its first few steps swing wider across the valley.
- states: initial, tuned: β = 4/9, η = 1/18, too much momentum: β = 0.9, η = 1/18 without momentum, β = 0, η = 1/26 (same as GD)
- sheet: ./f-mom.png
- verdict: keep / fix (what) / delete
