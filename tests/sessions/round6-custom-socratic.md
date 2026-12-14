# Custom mode, question me as we go: diagonalization for an ML student

A fresh instance with only the skill files acted as the tutor; the student's turns were played by the evaluator.

---

**Student:** custom: diagonalization. I'm in an ML course and keep seeing eigen-stuff in PCA.

**Tutor:**

Diagonalization it is, and PCA is a good place to come at it from: the "eigen-stuff" there is diagonalization doing its job on a covariance matrix. Before I build the plan, four quick questions about how you'd like to learn it. Since we're in a terminal, the format will be chat (Unicode math, derivations in code blocks).

1. How do you want to learn this?
   a. Read it: a full lesson, explained start to finish (recommended)
   b. Question me as we go: a short piece, a question, then the next piece shaped by your answer
   c. Problems first: try a problem, then learn what it needed
   d. Practice only: problems with worked solutions, no lesson

2. How much math?
   a. Key equations derived step by step (recommended)
   b. Intuition first: only the equations that carry the idea
   c. Every formula justified (rigorous)

3. Examples from which world?
   a. Machine learning / data (PCA, covariance, Markov chains)
   b. Physics / engineering
   c. Everyday situations
   d. Whatever shows the idea best

4. How long is one sitting?
   a. No limit, in parts as needed (recommended)
   b. About 20 minutes
   c. About 45 minutes
   (This only sets where each part stops, never how deep anything goes.)

Reply in one line, like `1b 2a 3a 4a`, or say "just go" for the recommended options. Next I'll show you the map of what diagonalization is built from, and you'll mark what to emphasize, keep brief or skip.

---

**Student:** 1b 2a 3a 4c

**Tutor:**

Got it: question me as we go, key equations derived step by step, examples from ML and data, about 45 minutes a sitting.

Here's what diagonalization is built from, in the order each piece depends on the one before. Mark any line: emphasize / brief / skip (skip = you know it, or it's not in your course). Unmarked lines get the full treatment.

```
 1. A matrix as a transformation: what Av does to a vector, and Av as a mix of A's columns
 2. Change of basis: describing the same vector in different coordinates, and what P and P⁻¹ do
 3. Eigenvectors and eigenvalues: the directions A only stretches, Av = λv
 4. Finding them: why det(A − λI) = 0, then solving for each eigenvector
 5. Diagonalization A = PDP⁻¹: derived from AP = PD, read as "switch basis, scale, switch back"
 6. When it fails: too few eigenvectors (a shear), complex eigenvalues (a rotation)
 7. The payoff: Aᵏ = PDᵏP⁻¹, and what repeated application does (Markov chains, steady states)
 8. Symmetric matrices: real eigenvalues, perpendicular eigenvectors, A = QΛQᵀ (the spectral theorem)
 9. The covariance matrix: what each entry measures, and why it is always symmetric
10. PCA as diagonalizing the covariance: new axes with no correlation, eigenvalue = variance along its axis, keeping the top k
11. How PCA connects to the SVD (the way libraries actually compute it). Some ML courses don't cover this; your call
```

With your 45-minute sittings this will take about three parts, each at full depth for its marks: roughly 1–5, then 6–8, then 9–11. Each part goes one short piece and one question at a time.

Reply like "1 skip, 4 emphasize, 9 brief". Is anything your course covers missing from the list?

---

**Student:** 1 skip, 4 skip (I can compute eigenvalues fine), 7 brief, 10 emphasize, 11 skip. My course also does whitening, can you add that?

**Tutor:**

Whitening is a good addition. It's PCA plus one more step (after rotating onto the principal axes, you rescale each axis to unit variance), so it goes in as item 12, right after 10. Here's the setup:

> Question me as we go · key equations derived · ML/data examples · chat · 45-min parts · **emphasize** 10 · **brief** 7 · **skipped** 1, 4 (you know them), 11 (not needed) · **added** 12 whitening · Where 2 relies on item 1, I'll recall "Pc is a mix of P's columns" in one line, and where 3 and 6 need det(A − λI) = 0, I'll recall it the same way.

That works out to about three sittings: 2, 3, 5 first, then 6, 7, 8, then 9, 10, 12. You can change any of this whenever you like ("make 8 brief"). Do you want me to save this setup as a preset? Then `<name>: <topic>` would skip the first round next time.

### Change of basis

When you write a data point as x = (4, 5), the two numbers are instructions: go 4 along e₁ = (1, 0), then 5 along e₂ = (0, 1). Nothing forces those two directions on us, though. They're just the axes the data happened to be recorded in. PCA's whole move is to describe every point using directions picked from the data itself, so first we need to be able to describe one point in a different pair of directions.

Take two new directions, p₁ = (1, 1) and p₂ = (2, 3). Saying a point has coordinates c = (c₁, c₂) in this basis means it sits at c₁·p₁ + c₂·p₂. This is the one fact from item 1 we need: a matrix times a vector is a mix of the matrix's columns, weighted by the vector's entries. So if we put p₁ and p₂ in as columns,

```
P = [ 1  2 ]        x = c₁·p₁ + c₂·p₂ = P c
    [ 1  3 ]
```

then P converts new coordinates into standard ones. For example, c = (2, 1) means "two of p₁, one of p₂":

```
x = 2·(1, 1) + 1·(2, 3) = (2 + 2, 2 + 3) = (4, 5)
```

So (4, 5) and (2, 1) describe the same arrow, in two different languages. To go the other way, from standard coordinates to new ones, we undo P, which means applying P⁻¹. Here det P = 1·3 − 2·1 = 1, so the inverse comes out with integer entries:

```
P⁻¹ = [  3  −2 ]     P⁻¹ (4, 5) = (3·4 − 2·5, −1·4 + 1·5) = (2, 1)  ✓
      [ −1   1 ]
```

One point about direction is easy to get backwards. P goes from new to standard, and P⁻¹ goes from standard to new. In PCA, P⁻¹ is the step that turns a raw data point into its coordinates along the principal directions, which (after subtracting the mean) is what `pca.transform` returns. (For PCA, P will turn out to be orthogonal, so P⁻¹ is just Pᵀ. That's item 8.)

**Your turn.** A data point is recorded as x = (5, 7) in the standard axes. What are its coordinates in the basis p₁ = (1, 1), p₂ = (2, 3)? Then check your answer by rebuilding x from them.

---

**Student:** (19, 26)? I multiplied P by (5,7). no preset for now

**Tutor:**

No preset, that's fine. The profile line stays in force for this conversation either way.

Your multiplication is right: P·(5, 7) really is (19, 26). The problem is the direction. Multiplying by P treated the 5 and the 7 as amounts of p₁ and p₂, so what you computed was "where is the point that is 5 of p₁ plus 7 of p₂?" The question went the other way: the point is already given in standard coordinates, and we want to know how much of p₁ and p₂ it takes to reach it.

The rebuild check I asked for catches this straight away. If (19, 26) were the new coordinates, the point would be

```
19·p₁ + 26·p₂ = 19·(1, 1) + 26·(2, 3) = (19 + 52, 19 + 78) = (71, 97)
```

That's nowhere near (5, 7). It's worth getting into the habit, because it takes ten seconds and settles which way you went.

One dimension makes the direction easier to see. Suppose the only basis vector is p = 3, so a coordinate c stands for the point x = 3c. Going from coordinate to point means multiplying by 3, which is the job P does. Now someone hands you the point x = 12 and asks for its coordinate. You don't multiply by 3 (that would give 36). You divide, and get 4, because you're undoing the step that built the point. P⁻¹ is the 2-D version of "divide by 3": it undoes P, the way division undoes multiplication.

So the rule is: P takes new coordinates in and gives standard coordinates out. Whenever you start from a recorded point, you use P⁻¹.

**Try it again.** Using P⁻¹ = [[3, −2], [−1, 1]] from above, find the coordinates of x = (5, 7) in the basis p₁ = (1, 1), p₂ = (2, 3). Then rebuild x from your answer to confirm you land back on (5, 7).

---

**Student:** (1, 2), and 1·(1,1)+2·(2,3) = (5,7). got it.

**Tutor:**

That's right, and the rebuild is what makes it convincing. You didn't just apply a formula, you checked that 1 of p₁ and 2 of p₂ really do land on the recorded point. That's the right direction now: P⁻¹ when you start from a recorded point, P when you start from coordinates.

### Eigenvectors: the directions a matrix doesn't turn

Now let's bring in a matrix that does something to space. Here's one I built for this lesson (it doesn't mean anything yet, but in Part 3 the matrix will be a covariance):

```
A = [ −4   6 ]
    [ −9  11 ]
```

Feed it e₁ = (1, 0) and you get (−4, −9). The arrow started out pointing right and ended up pointing down and to the left, so A turned it as well as stretching it. Most vectors you try will behave like this. Now feed it the two basis directions from a moment ago:

```
A (1, 1) = (−4 + 6, −9 + 11)  = (2, 2)   = 2 · (1, 1)
A (2, 3) = (−8 + 18, −18 + 33) = (10, 15) = 5 · (2, 3)
```

Neither one turns at all. (1, 1) stays on its own line and doubles, and (2, 3) stays on its own line and grows five times. A direction that a matrix only stretches is called an **eigenvector**, and the stretch factor is its **eigenvalue**:

```
A v = λ v        v ≠ 0 (a vector, shape 2×1),  λ a scalar
```

In words: applying A to v gives the same thing as multiplying v by a plain number. We require v ≠ 0 because v = 0 satisfies the equation for every λ and would tell us nothing. Here the pairs are (1, 1) with λ = 2, and (2, 3) with λ = 5. Rewriting the equation as (A − λI)v = 0, a nonzero v can only exist when A − λI crushes some direction to zero, which is exactly when det(A − λI) = 0. That's the computation you already know. For this A it gives λ² − 7λ + 10 = (λ − 2)(λ − 5), which confirms the two eigenvalues.

Why should anyone care about two special directions? Because along them, A is no harder than multiplying by a number. If you can describe some other vector in terms of those directions, you know what A does to it without ever doing the matrix multiplication.

**Your turn.** Earlier we found that (4, 5) has coordinates (2, 1) in the basis p₁ = (1, 1), p₂ = (2, 3). Using only that fact and the two eigenvalues, predict A(4, 5) without multiplying by A. Then multiply directly to check.
