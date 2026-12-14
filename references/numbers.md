# Choosing Numbers for Examples and Problems

A worked example or a practice problem exists to make an idea visible. The numbers in it are part of the design: badly chosen numbers bury the idea under arithmetic, and too-convenient ones hide it. Aim for numbers that are **concrete, exact and hand-friendly, chosen so the idea shows and a mistake can't pass for the right answer**.

Compare, for the same eigenvalue exercise:

- ✗ A = [[0.73, 1.28], [2.41, 0.19]]: the student spends ten minutes on the quadratic formula and learns nothing about eigenvectors.
- ✗ A = [[1, 0], [0, 1]]: every vector is an eigenvector; nothing to see.
- ✗ A = [[2, 1], [1, 2]]: clean, but symmetric, so a transposed matrix gives the same answer and the error goes unnoticed.
- ✓ A = [[4, 1], [2, 3]]: eigenvalues 5 and 2, eigenvectors (1, 1) and (1, −2). Every step is integer arithmetic, and the matrix is generic enough that the structure is real.

Big is fine when it stays exact: 32 432 × 324 is tedious but straightforward, while 324.32423 / 23 423 never ends. What matters is that every intermediate value is one a student can write down exactly.

## Why this matters

- Arithmetic the idea doesn't need is extraneous load: it uses working memory the concept needs (cognitive load theory, Sweller, van Merriënboer & Paas, 1998). No study compares "nice" and "ugly" numbers in worked examples directly; this is the reasonable inference, and it matches how problem authors work. Constructing integer matrices with integer eigenvalues is described as reverse-engineering "a nice A for students to practice on without getting bogged down in computation" (Towse & Campbell, 2016).
- Number choice changes understanding, not just speed. Bayes problems stated as whole-number counts ("10 out of every 1,000… 8 of those 10 test positive… 95 of the other 990 test positive", answer 8/(8+95)) made correct Bayesian answers several times more common than the same problem stated in percentages (Gigerenzer & Hoffrage, 1995; later work finds the effect is smaller than first claimed, but it is real).
- Too-special examples teach the wrong thing. Teachers illustrating "the x-coordinate comes first" with the point (1, 1) leave students unable to see which is which (Rowland, Thwaites & Huckstep, 2003). In a documented case a student guessed the wrong formula L² + W² for a grid problem whose correct count is L(W+1) + W(L+1), and the guess matched on *both* the teaching example (3×6) and the test case (10×15), because both pairs happen to satisfy (L − W)² = L + W (Zazkis, Liljedahl & Chernoff, 2008). A 4×5 grid would have exposed it: 41 versus 49.

## The rules

**1. Build backwards from the answer.** Choose the result and every intermediate value first, then construct the inputs that produce them. That's how exact problems are made without faking anything: A = PDP⁻¹ with det P = ±1 for integer eigenvalues; f′ chosen in factored form for integer critical points; residuals orthogonal to x for an exact regression slope; whole-number counts for Bayes. Random integers almost never work: almost no random integer matrix has integer eigenvalues (Martin & Wong, 2009).

**2. Every intermediate value stays hand-friendly:** integers, simple fractions (denominators up to about 12, or powers of 2 or 10), perfect squares under roots, decimals that terminate within two or three places. At most one irreducible constant (π, e, √2, ln 3) per problem, carried symbolically to the end.

**3. Concrete, not trivial.** Avoid 0, 1, −1, identity and diagonal matrices, equal values, p = ½ and symmetric matrices, unless the point of the example is that special case. Give different roles different values, so the student can always tell which number is which. A special value is fine when it's there on purpose (it's the optimum, the boundary case being taught, or one step in a sequence that moves past it) and the wrong-method test still passes.

**4. Run the wrong-method test.** Name the two or three likeliest mistakes for this problem (transpose; p vs 1 − p; n vs n − 1; power rule off by one; AB vs BA; dropping 1/√d; forgetting the Jacobian) and check that each gives a *different* answer from the right one. If one coincides, change the numbers. Apply the test to what the question asks for: if it asks for a whole matrix, a mistake that matches one entry but differs elsewhere is still caught; if it asks for one entry, that entry must differ. Better still, each mistake gives its own wrong answer, so the answer tells you which mistake was made (the principle behind diagnostic multiple-choice items: Sadler, 1998; Haladyna, Downing & Rodriguez, 2002). `scripts/nice_numbers.py distinct "right" "wrong1" "wrong2"` does the check.

**5. The numbers should still mean something.** Hand-friendly is not a licence for meaningless data. A 2×2 matrix that is a real shear, a probability that is a plausible test accuracy, a learning rate in a plausible range: realistic in role and scale, clean in digits. `examples-guide.md` still applies.

**6. Vary across a sequence.** One small generic example to see the mechanism; then one with larger numbers, which pushes the student to use the structure instead of counting (Zazkis et al., 2008); then, deliberately and labelled as such, the boundary case (a zero eigenvalue, p = ½, a singular matrix) and what it shows.

**7. Verify by computation before presenting.** Run every example and every problem through code with exact arithmetic (Python `fractions`, SymPy `Rational`, never floats), or `scripts/nice_numbers.py`. Present the hand calculation, not the script. Never call a result clean, or an answer correct, that you haven't computed.

**8. State conventions that change the numbers:** population vs sample SD, g = 9.8 vs 10 (label 10 as an approximation), log base (bits vs nats), degrees vs radians. Choose data that is clean under the convention you state; {2, 4, 4, 4, 5, 5, 7, 9} has population SD exactly 2, but sample SD ≈ 2.14.

**9. Recipes are for worked examples; problems get fresh numbers.** The examples in the table below are fine for a worked example. For practice and exam problems, generate new ones (`nice_numbers.py` with a different `--seed`, or your own backwards construction), so a student who has seen one problem set hasn't seen the next.

## Honesty

- **Illustrative numbers are labelled once** where they're introduced: "suppose a test catches 90% of cases…", "a hypothetical 1,000 patients".
- **Real data is never cleaned.** Measurements, published results and dataset values are used as they are, rounded only for display with the rounding stated. If real figures are rounded to make an example easier, say so ("rounded to 1% and 10% to keep the counts whole").
- **Quote real figures exactly** and say where they're from. The numbers in a famous problem are that problem's numbers, not facts about the world.
- **Messy quantities stay exact until the end.** Keep √2, π, ln 3, 8/103 symbolic through the working; round once, at the end, to the precision the inputs justify, and show both forms ("8/103 ≈ 7.8%"). Long iterative computations are run in code and reported to 3–4 significant figures (`math-teaching.md`, "Numerical experiments").

## Recipes

Every example below has been checked with exact arithmetic.

| Area | Need | Recipe | Example |
|---|---|---|---|
| Linear algebra | integer eigenpairs | A = PDP⁻¹ with det P = ±1 (or all λ congruent mod det P); P may be anything, it's A that must not be symmetric | P = [[1,1],[1,2]], D = diag(2,5) → A = [[−1,3],[−6,8]]; [[4,1],[2,3]] → λ = 5, 2 with (1,1), (1,−2) |
| | integer inverse | det = ±1 | [[2,3],[1,2]]⁻¹ = [[2,−3],[−1,2]] |
| | integer LU | multiply a chosen unit-lower L and integer upper U | L = [[1,0,0],[2,1,0],[−1,3,1]], U = [[2,1,1],[0,3,1],[0,0,4]] → A = [[2,1,1],[4,5,3],[−2,8,6]] |
| | integer lengths | Pythagorean triples and quadruples | (3,4)→5, (5,12)→13, (8,15)→17; (1,2,2)→3, (2,3,6)→7, (4,4,7)→9 |
| | rational orthogonal | scaled triples | (1/5)[[3,−4],[4,3]]; (1/3)[[1,2,2],[2,1,−2],[2,−2,1]] |
| | Gram–Schmidt / QR | make v₂·v₁ a multiple of ‖v₁‖² | v₁ = (1,2,2), v₂ = (3,0,3): coefficient 9/9 = 1, u₂ = (2,−2,1), R = [[3,3],[0,3]] |
| | SVD | integer AᵀA with square eigenvalues; not symmetric | [[12,−3],[4,12]] → σ = 13, 12 |
| | AB ≠ BA | two non-commuting, non-symmetric matrices | [[2,1],[1,2]]·[[1,2],[0,1]] = [[2,5],[1,4]], reversed: [[4,5],[1,2]] |
| Calculus | integer critical points | choose f′ factored, integrate | f′ = 3(x−1)(x−3) → f = x³ − 6x² + 9x: max (1, 4), min (3, 0) |
| | exact integrals | antiderivative with integer values at the limits | ∫₀² (3x² + 2x) dx = 12 |
| Optimisation | clean gradient descent | quadratic, step a simple fraction of 1/curvature | (x − 3)², η = ¼: 11 → 7 → 5 → 4 → 7/2 (gap halves) |
| | conditioning | different curvatures per axis | x² + 4y², η = 1/10 from (8, 4): x × 4/5, y × 1/5 each step |
| | instability edge | η = 2/L | x² + 4y², η = ¼: y = 10, −10, 10, … forever |
| Numerics | Newton's method | √2 from 1, exact rationals | 3/2, 17/12, 577/408 (errors ≈ 0.086, 0.0025, 2.1×10⁻⁶) |
| Probability | Bayes | whole-number counts out of 1,000 or 10,000 | 10 in 1,000; 8 of them positive; 95 of the other 990 positive → 8/103 |
| | binomial | p = 1/3 or 1/4 (½ hides p vs 1 − p) | n = 4, p = ¼: P(X = 1) = 4·(¼)(¾)³ = 27/64 |
| Statistics | mean and SD | deviations summing to 0 with Σd² = k²·n (population) or k²·(n − 1) (sample) | {2,4,4,4,5,5,7,9}: mean 5, population SD 2; {8,8,10,12,12}: sample SD 2 |
| | exact regression line | residuals sum to 0 and are orthogonal to x | x = 1…5, y = (4,3,7,11,10) → ŷ = 2x + 1 |
| | χ² test | margins giving whole expected counts | N = 100, rows 40/60, columns 50/50: E = 20, 20, 30, 30; O = 25, 15, 25, 35 → χ² = 25/6 |
| ML | softmax | logits = ln of small integers | (0, ln 2, ln 3) → (1/6, 1/3, 1/2); (0, ln 2, ln 5) → (1/8, 1/4, 5/8) |
| | entropy, cross-entropy | probabilities 1/2ᵏ | H(½, ¼, ⅛, ⅛) = 7/4 bits; −log₂ ¼ = 2 bits |
| | sigmoid | z = ±ln 3 | σ(ln 3) = ¾, σ(−ln 3) = ¼, σ′(ln 3) = 3/16 |
| | backprop | small distinct weights, none 0 or ±1 in the path | x = 2, w₁ = 3, ReLU, w₂ = −1, target −2, L = ½(y − t)²: h = 6, y = −6, L = 8, ∂L/∂w₂ = −24, ∂L/∂w₁ = 8 |
| | attention | d = 4 or 16 so √d is 2 or 4 | dot products (2, 4, 4) / √4 = (1, 2, 2) |
| Physics | projectile | 3-4-5 velocity, g = 10 labelled as approximate | v₀ = 50 m/s, cos θ = ⅘: vₓ = 40, v_y = 30, peak at 3 s, 45 m high, range 240 m |
| | with g = 9.8 | make v_y a multiple of 9.8 | v_y = 19.6 m/s: peak at 2 s, 19.6 m |
| Complex numbers | integer moduli | Gaussian-integer squares | (2 + i)² = 3 + 4i, \|3 + 4i\| = 5 |
| Number theory | toy RSA | small p, q, inverse mod φ | p = 5, q = 11, n = 55, φ = 40, e = 3, d = 27; 2 → 8 → 2 |
| Algorithms | logarithms | n = 2ᵏ | n = 1,024: 10 halvings |

## Coincidences to avoid

| Numbers | What they hide |
|---|---|
| x = 1 | powers and exponents: n·xⁿ and n·xⁿ⁻¹ both give n |
| 2 and 2 | 2 + 2 = 2 × 2 = 2²: which operation was used |
| symmetric matrices | transposes: Aᵀ = A, AᵀA = AAᵀ |
| diagonal or commuting matrices | AB ≠ BA; what eigenvectors actually do |
| p = ½ | p vs 1 − p |
| equal logits, equal weights, equal group sizes | softmax at work; pooled vs unpooled formulas |
| symmetric data | mean vs median |
| large n | n vs n − 1 |
| a weight or gradient of 1 | the chain rule's multiplication |
| square matrices | shape errors (use 2×3 or 3×2 when shapes matter) |
| (1, 1), (a, a) | which coordinate or variable plays which role |

## The helper script

`scripts/nice_numbers.py` builds and checks these with exact arithmetic (no dependencies):

```
check "EXPR" …                    exact value; is it an integer, a terminating decimal, or repeating? (vectors as tuples)
distinct "RIGHT" "WRONG" …        the wrong-method test (exit 1 if a mistake gives the right answer)
eig 3 -2                          integer matrix with these eigenvalues and integer eigenvectors (rejects symmetric, triangular, giveaway ones)
inv --n 3                         integer matrix whose inverse is also integer
norm --dim 3                      integer vectors with integer length
data --n 8 --mean 5 --sd 2 [--sample]   integer data with this exact mean and SD
regress --slope 2 --intercept 1   (x, y) data with this exact least-squares line and non-zero residuals
bayes --prior 0.01 --sens 0.9 --fpr 0.05   whole-number frequency table, smallest population that keeps counts whole, cleaner nearby rates
softmax 1 2 3                     logits whose softmax is exactly 1/6, 2/6, 3/6
roots 1 3 --crit                  a cubic with these integer critical points (without --crit: these roots)
```

For anything it doesn't cover (SVD, QR, χ², integrals), build the example backwards and verify it with SymPy or `fractions` in a quick script.
