Exam prep: closed book, mostly calculation with a few short "explain why" answers, exam in two days, so this is a two-session plan. I'm assuming you want it here in chat rather than as a PDF or HTML page; say so if you'd prefer a printable version.

## The plan

You have two study days, which is too short for a proper spaced schedule but long enough to fix the two things you named and then test yourself once under exam conditions.

| When | What | Time |
|---|---|---|
| Today | Part 1 (eigenvectors) and Part 2 (diagonalizability) below: read, and do the small questions inside them | 40 min |
| Today | Practice Set 1, closed notes, writing a confidence rating 1–5 next to each answer before you check | 60 min |
| Today | Mark it with the solutions, fill in the error log, do the identify-the-method drill | 30 min |
| Tomorrow | Warm-up: the five morning questions at the end, from memory | 5 min |
| Tomorrow | Redo every problem in your error log without looking at the solution (send me the log and I'll write fresh versions) | 30 min |
| Tomorrow | Mini-mock, 40 minutes, timed, closed book; then mark it | 60 min |
| Tomorrow | Write your own one-page sheet of the mistakes you still make, and stop | 15 min |
| Exam morning | The five recall questions again | 5 min |

One thing I'll say once: a full night's sleep before the exam protects what you learn in these two days better than an extra late hour of practice.

You said you can do determinants, so I'll use them freely. Everything else gets built here.

---

## Part 1: Finding eigenvectors without messing it up

### What you are actually looking for

A matrix moves almost every vector off its own line: feed in a direction, and what comes out points somewhere else. An eigenvector is a nonzero vector that the matrix does not turn. It comes out on the same line, only stretched, shrunk or flipped, and the stretch factor is the eigenvalue:

```
A v = λ v,   v ≠ 0
```

Here A is n×n, v is an n-vector, and λ is a number. The condition v ≠ 0 matters, because v = 0 satisfies A·0 = λ·0 for every λ and would tell us nothing.

So the question an exam asks, "find the eigenvalues and eigenvectors", is really: which directions survive the matrix unturned, and by how much does each one get stretched?

### Why the determinant shows up

We can't solve Av = λv directly because both λ and v are unknown. The trick is to move everything to one side:

```
A v = λ v
A v − λ v = 0
A v − λ I v = 0          λv = λIv, so that both terms are "matrix times v"
(A − λI) v = 0           factor out v on the right
```

The third line is the one people skip. You cannot write (A − λ)v, because A is a matrix and λ is a number, and you can't subtract a number from a matrix. Writing λ as λI turns it into the matrix that scales every vector by λ, and λI has λ only on the diagonal. That is why, in A − λI, you subtract λ from the diagonal entries and leave every other entry alone.

Now the last line says: v is a nonzero vector that the matrix A − λI sends to zero. An invertible matrix only sends 0 to 0, so A − λI must be singular, and that happens exactly when its determinant is zero:

```
det(A − λI) = 0          (the characteristic equation)
```

This is what fixes the eigenvalues. And it gives you the one check that catches most eigenvector mistakes: **for a correct eigenvalue, A − λI is singular, so row reducing it must leave at least one row of zeros.** If you row reduce and get only the solution v = 0, you have not discovered that "there's no eigenvector"; you have made an error, either in λ or in A − λI.

### The procedure, on a real example

Take

```
A = [ 4  1 ]
    [ 2  3 ]
```

Characteristic equation:

```
det(A − λI) = det [ 4−λ   1  ]
                  [  2   3−λ ]
            = (4−λ)(3−λ) − 1·2
            = λ² − 7λ + 12 − 2
            = λ² − 7λ + 10
            = (λ − 5)(λ − 2)        so λ = 5 or λ = 2
```

Two quick checks before going on. The sum of the eigenvalues equals the trace (sum of the diagonal): 5 + 2 = 7 = 4 + 3. Their product equals the determinant: 5 · 2 = 10 = 4·3 − 1·2. For a 2×2 matrix this is not a coincidence, since the characteristic polynomial is always λ² − (trace)λ + det, so you can write it down without expanding anything.

Eigenvector for λ = 5. Subtract 5 from the diagonal only:

```
A − 5I = [ −1   1 ]        row 2 = −2 × row 1, so the rows are dependent: good
         [  2  −2 ]
```

The single equation is −x + y = 0, so y = x, and every eigenvector is a multiple of v₁ = (1, 1).

Eigenvector for λ = 2:

```
A − 2I = [ 2  1 ]          the rows are equal: good
         [ 2  1 ]
```

2x + y = 0, so y = −2x, and v₂ = (1, −2).

Now verify, because it costs ten seconds and an exam answer you've verified can't be wrong:

```
A(1, 1)  = (4 + 1, 2 + 3)  = (5, 5)   = 5·(1, 1)     ✓
A(1, −2) = (4 − 2, 2 − 6)  = (2, −4)  = 2·(1, −2)    ✓
```

So this matrix stretches the (1, 1) direction by 5 and the (1, −2) direction by 2, and turns every other direction toward the (1, 1) line.

### What the mistakes look like

Suppose you subtract 5 from every entry, not just the diagonal. You get [[−1, −4], [−3, −2]], whose determinant is 2 − 12 = −10. It's invertible, so row reduction gives only v = 0. That's the alarm going off. The rule "a correct λ always leaves a zero row" turns this mistake from a lost answer into something you notice and fix.

The other common mistakes:

- Reading an eigenvector off a row of A − λI. The row (−1, 1) is perpendicular to the eigenvector here, not equal to it. You want the vectors the matrix kills, not its rows.
- Reporting "v = (x, x)" with no numbers, or v = (0, 0). Give one specific nonzero vector per independent direction (or say "all nonzero multiples of (1, 1)").
- In a 3×3 matrix, finding one eigenvector for a repeated eigenvalue when there are two free variables. Count free variables: each one gives its own eigenvector.

A shortcut for 2×2 that is safe once you trust the zero-row check: if A − λI has a nonzero first row (p, q), then (q, −p) is an eigenvector, because p·q + q·(−p) = 0. For A − 5I above, the row (−1, 1) gives (1, 1). If the first row is all zeros, use the second row instead.

Try one before reading on. For the same A, does the vector (2, 2) count as an eigenvector? What about (1, 0)? (Answers: (2, 2) yes, eigenvalue 5, since any nonzero multiple of an eigenvector is one; (1, 0) no, A(1, 0) = (4, 2) is not on the line through (1, 0).)

### A 3×3 one, where the eigenspace is a plane

```
C = [ 4  1  0 ]
    [ 2  3  0 ]
    [ 2  1  2 ]
```

The third column has two zeros, so expand det(C − λI) along it:

```
det(C − λI) = (2 − λ) · det [ 4−λ   1  ]        cofactor expansion down column 3;
                            [  2   3−λ ]         the two zeros kill the other terms
            = (2 − λ)(λ² − 7λ + 10)              the same 2×2 as before
            = (2 − λ)(λ − 2)(λ − 5)
```

So λ = 2 appears twice (its algebraic multiplicity is 2, meaning it is a double root) and λ = 5 once. Check: 2 + 2 + 5 = 9 = trace, 2·2·5 = 20 = det C.

For λ = 2:

```
C − 2I = [ 2  1  0 ]       all three rows are the same equation 2x + y = 0
         [ 2  1  0 ]       one pivot, two free variables (x and z)
         [ 2  1  0 ]
```

Write the solution in terms of the free variables: y = −2x, and z is unrestricted, so

```
(x, y, z) = x·(1, −2, 0) + z·(0, 0, 1)
```

Two independent eigenvectors for the same eigenvalue: every vector in the plane they span gets multiplied by 2. That plane is the eigenspace of λ = 2, and its dimension (here 2) is called the geometric multiplicity. You find it as n minus the rank of C − λI, which is 3 − 1 = 2.

For λ = 5:

```
C − 5I = [ −1   1   0 ]      R1: −x + y = 0           → y = x
         [  2  −2   0 ]      R2 = −2 R1 (no new information)
         [  2   1  −3 ]      R3: 2x + y − 3z = 0 → 3x − 3z = 0 → z = x
```

So v = (1, 1, 1). Check: C(1, 1, 1) = (5, 5, 5) ✓.

Now change one entry. Replace the bottom row (2, 1, 2) by (1, 1, 2). The characteristic polynomial doesn't change, because the expansion down column 3 never touched those two entries; the eigenvalues are still 2, 2, 5. But now

```
C′ − 2I = [ 2  1  0 ]      2x + y = 0
          [ 2  1  0 ]
          [ 1  1  0 ]      x + y = 0      together: x = y = 0, z free
```

and the eigenspace of λ = 2 has shrunk to a line, spanned by (0, 0, 1). Same eigenvalues, one fewer eigenvector. That difference is exactly what diagonalizability is about.

---

## Part 2: When is a matrix diagonalizable?

### The problem it solves

Suppose you need A¹⁰. Multiplying ten times is slow, and powering the entries (4¹⁰, 1¹⁰, …) is wrong. But for a diagonal matrix, powers are free: diag(5, 2)¹⁰ = diag(5¹⁰, 2¹⁰), because a diagonal matrix just scales each coordinate separately, and scaling ten times multiplies the scale factors.

Eigenvectors give us a way to make any suitable matrix look diagonal. In the 2×2 example, A scales (1, 1) by 5 and (1, −2) by 2. If we describe vectors by how much of (1, 1) and how much of (1, −2) they contain, then A just multiplies the first amount by 5 and the second by 2. In those coordinates A is diag(5, 2). Diagonalizing means writing this change of coordinates down.

### The formula, built from Av = λv

Put the eigenvectors as the columns of a matrix P, and the eigenvalues, in the same order, on the diagonal of D:

```
P = [ 1   1 ]      D = [ 5  0 ]
    [ 1  −2 ]          [ 0  2 ]
```

Multiplying A by P multiplies A by each column of P, and each column is an eigenvector:

```
AP = [ Av₁  Av₂ ]                column j of AP is A times column j of P
   = [ 5v₁  2v₂ ]                each vᵢ is an eigenvector
   = P D                          multiplying P by D on the right scales column j of P by D's j-th entry
```

So AP = PD. If P is invertible, multiply both sides on the right by P⁻¹:

```
A = P D P⁻¹
```

Read right to left, this says: P⁻¹ converts a vector into eigenvector coordinates, D scales each coordinate, P converts back. And powers telescope, because every inner P⁻¹P cancels:

```
A^k = (PDP⁻¹)(PDP⁻¹)…(PDP⁻¹) = P D^k P⁻¹
```

The one condition hidden in this derivation is "if P is invertible". P is n×n with eigenvectors as columns, and it's invertible exactly when those n eigenvectors are linearly independent. That is the whole definition:

**A (n×n) is diagonalizable if and only if it has n linearly independent eigenvectors.**

Everything else you've been told about diagonalizability is a way of checking that one condition.

### Checking the condition

Each eigenvalue contributes as many independent eigenvectors as its eigenspace has dimensions (its geometric multiplicity). Eigenvectors from different eigenvalues are automatically independent of each other (Practice Problem 7 asks you to prove this for two). So the test is:

```
A is diagonalizable  ⇔  the geometric multiplicities add up to n
```

You also need one fact that limits what can happen, which I'll state without proof: for every eigenvalue, 1 ≤ geometric multiplicity ≤ algebraic multiplicity. An eigenvalue that is a single root therefore always contributes exactly one eigenvector, and only repeated eigenvalues can fall short.

That gives a practical routine:

1. Find the eigenvalues and their algebraic multiplicities.
2. If they are all different (n distinct eigenvalues), stop: A is diagonalizable. This condition is sufficient but not necessary.
3. Otherwise, for each repeated eigenvalue λ, compute n − rank(A − λI). If that equals the algebraic multiplicity for every repeated λ, A is diagonalizable. If any one falls short, it isn't.

In Part 1, C had λ = 2 with algebraic multiplicity 2 and geometric multiplicity 2: diagonalizable, with P = [(1, −2, 0), (0, 0, 1), (1, 1, 1)] as columns and D = diag(2, 2, 5). C′ had the same eigenvalues but geometric multiplicity 1 for λ = 2: only two independent eigenvectors in ℝ³, so not diagonalizable.

### The 2×2 repeated-eigenvalue case

Take

```
A = [ 5  −1 ]       trace 6, det 5 + 4 = 9, so λ² − 6λ + 9 = (λ − 3)² = 0
    [ 4   1 ]
```

λ = 3 twice. Then A − 3I = [[2, −1], [4, −2]], rank 1, so the eigenspace is the line through (1, 2), and that's all. Not diagonalizable. Geometrically, A slides everything along the (1, 2) direction as it scales, and no second direction stays on its own line.

There's a short argument worth knowing for "explain why" questions: if a 2×2 matrix with a double eigenvalue λ were diagonalizable, then D = diag(λ, λ) = λI, and A = P(λI)P⁻¹ = λPP⁻¹ = λI. So a 2×2 matrix with a repeated eigenvalue is diagonalizable only if it is already λI. Any other entry anywhere, and it isn't.

### Three confusions to clear before the exam

Diagonalizable and invertible are unrelated. Invertible means no eigenvalue is 0; diagonalizable means enough eigenvectors. The matrix [[5, −1], [4, 1]] above has det 9, so it's invertible, and it is not diagonalizable. The matrix [[3, 6], [1, 2]] has eigenvalues 5 and 0, distinct, so it is diagonalizable, and it is singular.

Repeated eigenvalues do not mean "not diagonalizable". C above had a repeated eigenvalue and was diagonalizable. Repeated means "you must check".

Complex eigenvalues. A real matrix like [[3, 1], [−1, 3]] has characteristic polynomial λ² − 6λ + 10, eigenvalues 3 ± i. It is not diagonalizable over ℝ (no real eigenvectors at all) but is diagonalizable over ℂ. Use whichever convention your course uses; if the question says "over ℝ", complex eigenvalues mean no.

One named result that some courses expect you to quote: every real symmetric matrix (Aᵀ = A) is diagonalizable, with real eigenvalues and perpendicular eigenvectors (the spectral theorem). In an exam you can cite it by name; you won't usually be asked to prove it.

Quick question before the practice set: a 3×3 matrix has eigenvalues 1, 2 and 7. Without computing any eigenvectors, is it diagonalizable? (Yes: three distinct eigenvalues, three independent eigenvectors.)

---

## Practice Set 1 (about 60 minutes, closed notes)

Work every problem before looking at any solution. Next to each answer, write how sure you are from 1 (guess) to 5 (certain). The marks and times are my estimate of a typical exam weighting.

**1.** [5 marks, 6 min] Find the eigenvalues and an eigenvector for each eigenvalue of
```
A = [ 1  2 ]
    [ 3  0 ]
```

**2.** [4 marks, 4 min] True or false, with a reason or counterexample for each:
(a) Every invertible matrix is diagonalizable.
(b) Every diagonalizable matrix is invertible.

**3.** [8 marks, 10 min] For
```
A = [ 5  −3 ]
    [ 6  −4 ]
```
find an invertible P and diagonal D with A = PDP⁻¹, find P⁻¹, and use them to compute A⁴.

**4.** [4 marks, 5 min] Is
```
A = [ 7  −4 ]
    [ 1   3 ]
```
diagonalizable? Justify.

**5.** [10 marks, 12 min] The two matrices below differ in one entry.
```
A = [ 4  3  −3 ]        B = [ 4  3  1 ]
    [ 0  2   2 ]            [ 0  2  2 ]
    [ 0  1   3 ]            [ 0  1  3 ]
```
For each: find the eigenvalues with their algebraic multiplicities, a basis of each eigenspace, and decide whether it is diagonalizable.

**6.** [5 marks, 6 min] Find the 2×2 matrix that has eigenvalue 3 with eigenvector (1, 2) and eigenvalue −1 with eigenvector (1, 1).

**7.** [4 marks, 5 min] Explain why: if v₁ and v₂ are eigenvectors of A for eigenvalues λ ≠ μ, then v₁ and v₂ are linearly independent.

**8.** [6 marks, 8 min] For which real values of a is
```
A = [  a  1 ]
    [ −1  3 ]
```
diagonalizable over ℝ?

**9.** [3 marks, 3 min] Explain why 0 is an eigenvalue of A if and only if A is not invertible.

### Identify-the-method drill (5 min, don't solve)

For each, write only the method and the first line you'd write.

(a) Compute A¹⁰ for a 2×2 matrix A with distinct eigenvalues.
(b) Show that (1, 1, 1) is an eigenvector of a given 3×3 matrix.
(c) Given that 2 is an eigenvalue of a 3×3 matrix, find a basis of its eigenspace.
(d) A 4×4 matrix has eigenvalues 1, 3, 3, 6. Is it diagonalizable?
(e) Find the eigenvalues of a 2×2 matrix as fast as possible.
(f) A 3×3 matrix has a column with two zeros. Find its characteristic polynomial.

&nbsp;

*(Stop here until you've attempted everything.)*

&nbsp;

---

## Solutions to Set 1

**1.** Key insight: the characteristic polynomial of a 2×2 is λ² − (trace)λ + det.

```
trace = 1, det = 0 − 6 = −6
λ² − λ − 6 = (λ − 3)(λ + 2)          λ = 3, λ = −2
A − 3I = [ −2   2 ]   → −2x + 2y = 0 → v = (1, 1)
         [  3  −3 ]
A + 2I = [ 3  2 ]     → 3x + 2y = 0  → v = (2, −3)
         [ 3  2 ]
check: A(1, 1) = (3, 3) ✓    A(2, −3) = (2 − 6, 6) = (−4, 6) = −2·(2, −3) ✓
```

Common wrong path: subtracting 3 from every entry gives [[−2, −1], [0, −3]], det 6 ≠ 0, so only v = 0. If that happened to you, the zero-row check was the thing to use. Self-explanation prompt: why must A + 2I have dependent rows before you even row reduce it?

**2.** (a) False. [[5, −1], [4, 1]] has det 9 (invertible) but a double eigenvalue 3 with a one-dimensional eigenspace, so it isn't diagonalizable. (b) False. [[3, 6], [1, 2]] has eigenvalues 0 and 5, distinct, so it is diagonalizable, but det = 0. The point a marker looks for: invertibility is about whether 0 is an eigenvalue; diagonalizability is about whether there are enough eigenvectors. Neither implies the other.

**3.** Key insight: A⁴ = PD⁴P⁻¹, and only D gets raised to the power.

```
trace 1, det −20 + 18 = −2:  λ² − λ − 2 = (λ − 2)(λ + 1)
A − 2I = [ 3  −3 ]  → v = (1, 1)         A + I = [ 6  −3 ]  → v = (1, 2)
         [ 6  −6 ]                               [ 6  −3 ]
P = [ 1  1 ]   D = [ 2   0 ]   det P = 2 − 1 = 1,  P⁻¹ = [  2  −1 ]
    [ 1  2 ]       [ 0  −1 ]                             [ −1   1 ]
D⁴ = diag(16, 1)
P D⁴   = [ 16  1 ]
         [ 16  2 ]
A⁴ = P D⁴ P⁻¹ = [ 32 − 1   −16 + 1 ] = [ 31  −15 ]
                [ 32 − 2   −16 + 2 ]   [ 30  −14 ]
```

Marks: 2 eigenvalues, 2 eigenvectors, 1 P⁻¹, 3 for A⁴ with working. Common wrong paths: computing P⁻¹D⁴P gives [[31, 30], [−15, −14]] (the transpose here, a coincidence of this P; in general it's just wrong); raising each entry to the 4th power gives [[625, 81], [1296, 256]]. Check: A·A = [[7, −3], [6, −2]], and squaring that gives [[31, −15], [30, −14]] ✓. Self-explanation prompt: why must the order of the columns of P match the order of the entries of D?

**4.** Trace 10, det 21 + 4 = 25, so λ² − 10λ + 25 = (λ − 5)²: λ = 5 twice. A − 5I = [[2, −4], [1, −2]] has rank 1, so the eigenspace is one-dimensional, spanned by (2, 1). Only one independent eigenvector in ℝ², so not diagonalizable. The fast justification: a 2×2 matrix with a repeated eigenvalue is diagonalizable only if it equals 5I, and this one doesn't.

**5.** Key insight: same characteristic polynomial, different eigenspaces. The eigenvalues alone can't decide this question.

Both matrices have first column (4, 0, 0), so expand down column 1:

```
det(A − λI) = (4 − λ) · det [ 2−λ   2  ] = (4 − λ)(λ² − 5λ + 6 − 2)
                            [  1   3−λ ]
            = (4 − λ)(λ² − 5λ + 4) = (4 − λ)(λ − 1)(λ − 4)
```

λ = 4 (algebraic multiplicity 2), λ = 1 (multiplicity 1), for both A and B. Check: 4 + 4 + 1 = 9 = trace.

Matrix A:
```
A − 4I = [ 0   3  −3 ]     every row is a multiple of (0, 1, −1): one equation y = z
         [ 0  −2   2 ]     free variables x and z
         [ 0   1  −1 ]     eigenspace basis: (1, 0, 0), (0, 1, 1)     geometric mult. 2
A − I  = [ 3  3  −3 ]      y + 2z = 0 → y = −2z
         [ 0  1   2 ]      3x + 3y − 3z = 0 → x = z − y = 3z
         [ 0  1   2 ]      basis: (3, −2, 1)
```
Geometric multiplicities 2 + 1 = 3: A is diagonalizable, with P having columns (1, 0, 0), (0, 1, 1), (3, −2, 1) and D = diag(4, 4, 1).

Matrix B:
```
B − 4I = [ 0   3  1 ]      rows 2, 3: y = z;  row 1: 3y + z = 0 → 4z = 0
         [ 0  −2  2 ]      so y = z = 0, x free
         [ 0   1 −1 ]      basis: (1, 0, 0)          geometric mult. 1
B − I  = [ 3  3  1 ]       y = −2z;  3x = −3y − z = 5z
         [ 0  1  2 ]       basis: (5, −6, 3)
         [ 0  1  2 ]
```
Check: B(5, −6, 3) = (20 − 18 + 3, −12 + 6, −6 + 9) = (5, −6, 3) ✓. Geometric multiplicities 1 + 1 = 2 < 3: B is not diagonalizable.

Common wrong path: concluding "repeated eigenvalue, so not diagonalizable" for both, or "same eigenvalues, so same answer". Self-explanation prompt: in B − 4I, which entry change turned a free variable into a pivot?

**6.** Key insight: build it backwards, A = PDP⁻¹.

```
P = [ 1  1 ]   D = [ 3   0 ]    det P = 1 − 2 = −1,  P⁻¹ = −1·[  1  −1 ] = [ −1   1 ]
    [ 2  1 ]       [ 0  −1 ]                              [ −2   1 ]   [  2  −1 ]
PD = [ 3  −1 ]
     [ 6  −1 ]
A = PD P⁻¹ = [ −3 − 2    3 + 1 ] = [ −5  4 ]
             [ −6 − 2    6 + 1 ]   [ −8  7 ]
check: A(1, 2) = (−5 + 8, −8 + 14) = (3, 6) ✓    A(1, 1) = (−1, −1) ✓
```

Common wrong path: P⁻¹DP gives [[−5, −4], [8, 7]], which fails the check. Checking Av = λv on the given vectors is how you catch it in the exam.

**7.** Suppose c₁v₁ + c₂v₂ = 0. We show c₁ = c₂ = 0.

```
c₁v₁ + c₂v₂ = 0                      (1) assumption
c₁λv₁ + c₂μv₂ = 0                    (2) apply A to (1), use Av₁ = λv₁, Av₂ = μv₂
c₂(μ − λ)v₂ = 0                      (2) − λ·(1)
c₂ = 0                               μ − λ ≠ 0 and v₂ ≠ 0 (eigenvectors are nonzero)
c₁v₁ = 0 → c₁ = 0                    back in (1), v₁ ≠ 0
```

Marks usually go to: applying A, subtracting to eliminate v₁, and saying explicitly where λ ≠ μ and v₂ ≠ 0 are used. In words: a combination of the two would have to be stretched by λ and by μ at once, which is impossible unless it's zero.

**8.** Key insight: decide by the discriminant, then treat the repeated case separately.

```
det(A − λI) = (a − λ)(3 − λ) + 1 = λ² − (a + 3)λ + (3a + 1)
discriminant = (a + 3)² − 4(3a + 1) = a² − 6a + 5 = (a − 1)(a − 5)
```

If a < 1 or a > 5, the discriminant is positive: two distinct real eigenvalues, diagonalizable. If 1 < a < 5, it is negative: complex eigenvalues, not diagonalizable over ℝ. If a = 1 (λ = 2 twice) or a = 5 (λ = 4 twice), A is not λI (the off-diagonal 1 and −1 are there), so not diagonalizable. Answer: a < 1 or a > 5.

Common wrong path: answering "a ≠ 1, 5" (forgets the complex range), or "a ≤ 1 or a ≥ 5" (assumes repeated real eigenvalues are fine).

**9.** 0 is an eigenvalue ⇔ there is v ≠ 0 with Av = 0·v = 0 ⇔ A sends a nonzero vector to zero ⇔ A is not invertible. Equivalently: 0 is a root of det(A − λI) exactly when det(A − 0·I) = det A = 0.

### Drill answers

(a) Diagonalize, A¹⁰ = PD¹⁰P⁻¹; first line: the characteristic polynomial. (b) Just multiply A(1, 1, 1) and see whether the result is a multiple of (1, 1, 1); no characteristic polynomial needed. (c) Row reduce A − 2I and read the free variables. (d) Can't tell yet: compute 4 − rank(A − 3I) and see if it's 2. (e) λ² − (trace)λ + det = 0. (f) Expand det(A − λI) along that column.

### Error log

Fill one row per problem you got wrong, or got right with confidence 1–2.

| Problem | Topic | Error type | What fixes it | Retest |
|---|---|---|---|---|
| | | concept / method / slip / misread | | tomorrow |

A wrong answer you were confident about (4–5) is the most important row in the table: it means a misconception, not a slip. Send me the table tomorrow and I'll write a new problem for each row.

---

## What to memorise, and how to rebuild it if you forget

Closed book means everything below must come from your head. The second column is the fastest way to regenerate each fact if it slips.

| Fact | Rebuild it from |
|---|---|
| det(A − λI) = 0 gives the eigenvalues | Av = λv → (A − λI)v = 0 with v ≠ 0 → A − λI singular |
| 2×2: λ² − (trace)λ + det = 0 | expand det [[a−λ, b], [c, d−λ]] once |
| Σλ = trace, Πλ = det (with multiplicities) | use it as a check on every eigenvalue answer |
| Eigenspace of λ = null space of A − λI; its dimension is n − rank(A − λI) | a correct λ always leaves a zero row |
| Diagonalizable ⇔ n independent eigenvectors ⇔ geometric multiplicities sum to n | AP = PD needs P invertible |
| 1 ≤ geometric ≤ algebraic multiplicity | only repeated eigenvalues can fall short |
| n distinct eigenvalues ⇒ diagonalizable (not ⇐) | Problem 7's argument |
| A = PDP⁻¹, columns of P in the same order as D | AP = PD column by column |
| A^k = PD^kP⁻¹ | the inner P⁻¹P pairs cancel |
| 2×2 with repeated λ: diagonalizable only if A = λI | D = λI forces A = PλIP⁻¹ = λI |
| [[a, b], [c, d]]⁻¹ = (1/(ad − bc))·[[d, −b], [−c, a]] | multiply it out to check |
| Real symmetric ⇒ diagonalizable (spectral theorem) | cite by name |

---

## Mini-mock for tomorrow (40 minutes, 36 marks, closed book)

Do this under exam conditions: timer on, no notes, no checking until the time is up. Then send me your working and I'll mark it with method marks. Final answers are at the very bottom for self-checking if you can't.

**M1.** [10 marks]
```
A = [ 14   −5 ]
    [ 30  −11 ]
```
(a) Find the eigenvalues and eigenvectors of A. (b) Write A = PDP⁻¹. (c) Compute A³ using (b).

**M2.** [12 marks]
```
A = [  3   0  0 ]
    [  1   4  1 ]
    [ −2  −2  1 ]
```
Find the eigenvalues with their algebraic and geometric multiplicities. If A is diagonalizable, give P and D; if not, explain why not.

**M3.** [8 marks]
(a) If Av = λv, show that v is an eigenvector of A² and find its eigenvalue.
(b) If A is invertible and Av = λv, show that λ ≠ 0 and that v is an eigenvector of A⁻¹. What is its eigenvalue?
(c) True or false, with reason: "A 3×3 matrix with eigenvalues 1, 2, 2 cannot be diagonalizable."

**M4.** [6 marks] For which real k is
```
A = [ 2  k ]
    [ 1  2 ]
```
diagonalizable over ℝ?

---

## Five questions for the morning of the exam

Answer these from memory, out loud or on paper, before you leave.

1. Why do you subtract λ only from the diagonal?
2. You row reduce A − λI and get only the zero vector. What does that tell you?
3. What exactly has to be true for a 3×3 matrix with eigenvalues 4, 4, 1 to be diagonalizable, and how do you check it?
4. Why is A^k = PD^kP⁻¹?
5. Give a matrix that is invertible but not diagonalizable, and one that is diagonalizable but not invertible.

&nbsp;

&nbsp;

---

### Mini-mock final answers (only after you've finished)

M1: λ = 4 with (1, 2), λ = −1 with (1, 3); P = [[1, 1], [2, 3]], D = diag(4, −1), P⁻¹ = [[3, −1], [−2, 1]]; A³ = [[194, −65], [390, −131]].
M2: λ = 3 (algebraic 2, geometric 2: basis (−1, 1, 0), (−1, 0, 1)), λ = 2 (basis (0, 1, −2)); diagonalizable, P with those columns, D = diag(3, 3, 2).
M3: (a) λ²; (b) 1/λ; (c) false, e.g. diag(1, 2, 2); it depends on whether λ = 2 has a two-dimensional eigenspace.
M4: k > 0 (k = 0 gives a repeated eigenvalue with A ≠ 2I; k < 0 gives complex eigenvalues).
