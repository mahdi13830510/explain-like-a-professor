#!/usr/bin/env python3
"""Build hand-friendly numbers for worked examples and problems by working backwards from the answer,
and check that a calculation stays exact. Pure Python (fractions); no dependencies.

Usage:
  nice_numbers.py check "EXPR" [...]       exact value of each expression; terminating or not; digits a student must carry
  nice_numbers.py distinct "RIGHT" "WRONG1" "WRONG2" ...   the wrong-method test: warns if a likely mistake gives the right answer
                                          (vectors and matrices as tuples: "(3*5-2*7, -5+7)" "((1,2),(3,4))")
  nice_numbers.py eig 3 -2 [--seed N]       integer matrix with exactly these eigenvalues and integer eigenvectors (not symmetric, not triangular)
  nice_numbers.py inv [--n 2|3] [--seed N]  integer matrix with det = ±1, so its inverse is an integer matrix too
  nice_numbers.py norm [--dim 2|3] [--max 20]   integer vectors whose length is an integer
  nice_numbers.py data --n 8 --mean 5 --sd 2 [--sample] [--seed N]   integer data set with this exact mean and SD
  nice_numbers.py regress [--n 5] [--slope 2] [--intercept 1] [--seed N]   (x, y) data whose least-squares line is exactly this, with non-zero residuals
  nice_numbers.py bayes --prior 0.01 --sens 0.9 --fpr 0.05 [--pop 1000]   natural-frequency table; smallest population that keeps every count whole
  nice_numbers.py softmax 1 2 3             logits ln(w) whose softmax is exactly w/Σw (and the entropy if dyadic)
  nice_numbers.py roots 2 -1 [--crit]       polynomial with these integer roots; --crit: these are the critical points of a cubic instead

Every generator prints a verification line computed exactly. Present the hand calculation to the student, never the script.
"""
import argparse, ast, math, operator, random, sys
from fractions import Fraction as F
from itertools import product

# ── exact arithmetic ────────────────────────────────────────────────────────────

OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv,
       ast.Pow: operator.pow, ast.USub: operator.neg, ast.UAdd: operator.pos}

def exact(expr: str) -> F:
    """Evaluate + − × ÷ ** and parentheses over exact fractions (decimals are read exactly: 0.1 is 1/10)."""
    def ev(n):
        if isinstance(n, ast.Expression): return ev(n.body)
        if isinstance(n, ast.Constant) and isinstance(n.value, (int, float)): return F(str(n.value))
        if isinstance(n, ast.BinOp) and type(n.op) in OPS:
            a, b = ev(n.left), ev(n.right)
            if isinstance(n.op, ast.Pow):
                if b.denominator != 1: raise ValueError("non-integer power is not exact; keep it symbolic (√, e, ln)")
                return a ** int(b)
            return OPS[type(n.op)](a, b)
        if isinstance(n, ast.UnaryOp) and type(n.op) in OPS: return OPS[type(n.op)](ev(n.operand))
        if isinstance(n, (ast.Tuple, ast.List)): return tuple(ev(e) for e in n.elts)     # vectors and matrices, compared entry by entry
        raise ValueError(f"unsupported: {ast.dump(n)[:60]}")
    return ev(ast.parse(expr.replace("×", "*").replace("÷", "/").replace("^", "**").replace("−", "-"), mode="eval"))

def terminating(q: F) -> bool:
    d = q.denominator
    for p in (2, 5):
        while d % p == 0: d //= p
    return d == 1

def describe(q) -> str:
    if isinstance(q, tuple):
        flat = lambda t: [y for x in t for y in (flat(x) if isinstance(x, tuple) else [x])]
        msg = "(" + ", ".join(str(x) if not isinstance(x, tuple) else "(" + ", ".join(map(str, x)) + ")" for x in q) + ")"
        bad = [x for x in flat(q) if x.denominator != 1 and not (terminating(x) and len(f"{float(x):.12f}".rstrip("0").split(".")[1]) <= 3)]
        return msg + ("  (every entry clean)" if not bad else f"  ({len(bad)} entr{'y' if len(bad) == 1 else 'ies'} not clean: {', '.join(map(str, bad))})")
    if q.denominator == 1: return f"{q.numerator}  (integer)"
    if terminating(q):
        s = f"{float(q):.12f}".rstrip("0"); places = len(s.split(".")[1])
        tag = "clean" if places <= 3 else f"terminates, but {places} decimal places: consider other numbers"
        return f"{q} = {s}  ({tag})"
    return f"{q} ≈ {float(q):.6g}  (repeating decimal: keep it as the fraction {q}, or change the inputs)"

def cmd_check(a):
    for e in a.expr:
        try: print(f"{e}  →  {describe(exact(e))}")
        except (ValueError, ZeroDivisionError, SyntaxError) as err: print(f"{e}  →  error: {err}")

def cmd_distinct(a):
    vals = []
    for e in a.expr:
        try: vals.append(exact(e))
        except (ValueError, ZeroDivisionError, SyntaxError) as err: raise SystemExit(f"{e}: {err}")
    right = vals[0]; print(f"right   {a.expr[0]}  →  {describe(right)}"); bad = False
    for e, v in zip(a.expr[1:], vals[1:]):
        same = v == right; bad |= same
        print(f"{'SAME ' if same else 'wrong'}   {e}  →  {describe(v)}" + ("   ← this mistake gives the right answer: change the numbers" if same else ""))
    dup = {v for v in vals[1:] if vals[1:].count(v) > 1 and v != right}
    if dup: print("note: two different mistakes give the same wrong answer, so the answer can't tell them apart")
    sys.exit(1 if bad else 0)

# ── small exact matrix helpers ──────────────────────────────────────────────────

def mul(A, B): return [[sum(A[i][k] * B[k][j] for k in range(len(B))) for j in range(len(B[0]))] for i in range(len(A))]

def det(A):
    n = len(A)
    if n == 1: return A[0][0]
    if n == 2: return A[0][0] * A[1][1] - A[0][1] * A[1][0]
    return sum((-1) ** j * A[0][j] * det([r[:j] + r[j + 1:] for r in A[1:]]) for j in range(n))

def inverse(A):
    n = len(A); M = [[F(x) for x in r] + [F(int(i == j)) for j in range(n)] for i, r in enumerate(A)]
    for c in range(n):
        p = next(r for r in range(c, n) if M[r][c] != 0); M[c], M[p] = M[p], M[c]
        M[c] = [x / M[c][c] for x in M[c]]
        for r in range(n):
            if r != c: M[r] = [x - M[r][c] * y for x, y in zip(M[r], M[c])]
    return [[int(x) if x.denominator == 1 else x for x in r[n:]] for r in M]

def fmt(A): return "[" + "; ".join(" ".join(f"{str(x):>3}" for x in r) for r in A) + "]"

def unimodular(n, rng, bound=4):
    """Random integer matrix with det ±1, built from elementary row operations; rejects diagonal, triangular and symmetric ones."""
    for _ in range(20000):
        A = [[int(i == j) for j in range(n)] for i in range(n)]
        for _ in range(rng.randint(2, 2 * n + 1)):
            i, j = rng.sample(range(n), 2); k = rng.choice([-2, -1, 1, 2])
            A = [[A[r][c] + (k * A[j][c] if r == i else 0) for c in range(n)] for r in range(n)]
        if rng.random() < .3: A[0] = [-x for x in A[0]]
        flat = [abs(x) for r in A for x in r]
        if max(flat) > bound: continue
        lower = all(A[i][j] == 0 for i in range(n) for j in range(n) if j > i); upper = all(A[i][j] == 0 for i in range(n) for j in range(n) if j < i)
        sym = all(A[i][j] == A[j][i] for i in range(n) for j in range(n))
        if not (lower or upper or sym) and abs(det(A)) == 1: return A
    raise SystemExit("no matrix found; raise --bound")

def cmd_inv(a):
    rng = random.Random(a.seed); A = unimodular(a.n, rng, a.bound)
    print(f"A = {fmt(A)}   det A = {det(A)}\nA⁻¹ = {fmt(inverse(A))}\ncheck A·A⁻¹ = {fmt(mul(A, inverse(A)))}")

def cmd_eig(a):
    lam = [int(x) for x in a.values]; n = len(lam); rng = random.Random(a.seed)
    if len(set(lam)) < n: print("note: repeated eigenvalues; the matrix will be diagonalizable but the example may hide the geometry")
    if any(abs(x) <= 1 for x in lam): print("note: eigenvalues 0, ±1 make some steps look trivial; prefer values like 2, 3, −2 unless 0 or 1 is the point")
    for _ in range(200):
        P = unimodular(n, rng, a.bound); D = [[lam[i] if i == j else 0 for j in range(n)] for i in range(n)]
        A = mul(mul(P, D), inverse(P))
        zeros = sum(x == 0 for r in A for x in r)
        basis_col = any(sum(P[r][c] != 0 for r in range(n)) == 1 for c in range(n))   # an eigenvector like (0, 1, 0) gives the answer away
        if (max(abs(x) for r in A for x in r) <= a.max_entry and zeros <= n - 2 and not basis_col
                and all(A[i][j] != A[j][i] or i == j for i in range(n) for j in range(n))): break
    else:
        print("note: no example met every condition; raise --max-entry or try another --seed")
    print(f"A = {fmt(A)}")
    print(f"eigenvalues {lam}; eigenvectors are the columns of P = {fmt(P)}")
    print(f"check: trace A = {sum(A[i][i] for i in range(n))} = Σλ = {sum(lam)};  det A = {det(A)} = Πλ = {math.prod(lam)}")
    for i in range(n):
        v = [P[r][i] for r in range(n)]; Av = [sum(A[r][c] * v[c] for c in range(n)) for r in range(n)]
        print(f"  A·{v} = {Av} = {lam[i]}·{v}")

# ── vectors, data, regression ───────────────────────────────────────────────────

def cmd_norm(a):
    seen = []
    for v in product(range(0, a.max + 1), repeat=a.dim):
        if sorted(v) != list(v) or v.count(0) > 0 or len(set(v)) == 1: continue
        s = sum(x * x for x in v); r = math.isqrt(s)
        if r * r == s and math.gcd(*v) == 1: seen.append((r, v))
    for r, v in sorted(seen)[:a.limit]: print(f"|{v}| = √{r*r} = {r}")
    print("(primitive, all components non-zero and not all equal; permute and flip signs freely)")

def cmd_data(a):
    rng = random.Random(a.seed); n = a.n; target = a.sd ** 2 * (n - 1 if a.sample else n)
    if target != int(target): raise SystemExit("sd² × (n or n−1) must be an integer")
    target = int(target); lim = math.isqrt(target)
    for _ in range(200000):
        d = [rng.randint(-lim, lim) for _ in range(n - 1)]; last = -sum(d)
        d.append(last)
        if sum(x * x for x in d) == target and len(set(d)) >= max(3, n // 2):
            xs = sorted(a.mean + x for x in d)
            if a.min is not None and xs[0] < a.min: continue
            var_kind = "sample (÷ n−1)" if a.sample else "population (÷ n)"
            print(f"data = {xs}")
            print(f"check: Σx = {sum(xs)}, mean = {sum(xs)}/{n} = {F(sum(xs), n)};  Σ(x−x̄)² = {target};  {var_kind} variance = {F(target, n - 1 if a.sample else n)}, SD = {a.sd}")
            return
    raise SystemExit("none found; try another n, sd or --sample")

def cmd_regress(a):
    rng = random.Random(a.seed); n = a.n; xs = list(range(1, n + 1))
    for _ in range(200000):
        e = [rng.randint(-2, 2) for _ in range(n)]
        if sum(e) == 0 and sum(x * r for x, r in zip(xs, e)) == 0 and any(e):
            ys = [a.intercept + a.slope * x + r for x, r in zip(xs, e)]
            mx, my = F(sum(xs), n), F(sum(ys), n)
            b = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
            print(f"x = {xs}\ny = {ys}\nleast squares: slope = {b}, intercept = {my - b * mx}; residuals = {e} (sum 0, orthogonal to x)")
            return
    raise SystemExit("none found")

# ── probability, softmax, polynomials ───────────────────────────────────────────

def cmd_bayes(a):
    p, s, f = F(a.prior), F(a.sens), F(a.fpr)
    need = math.lcm(p.denominator, (p * s).denominator, ((1 - p) * f).denominator)
    pop = a.pop or 10 ** max(0, math.ceil(math.log10(need)))
    while any(x.denominator != 1 for x in (pop * p, pop * p * s, pop * (1 - p) * f)): pop *= 10
    sick = pop * p; tp = sick * s; fp = (pop - sick) * f
    print(f"out of {pop}: {sick} have it → {tp} test positive, {sick - tp} negative")
    print(f"           {pop - sick} don't → {fp} test positive, {pop - sick - fp} negative")
    post = tp / (tp + fp)
    print(f"P(has it | positive) = {tp}/({tp}+{fp}) = {describe(post)}")
    if post.denominator > 12:
        alts = []
        for k in range(1, 41):                                   # false-positive rates 0.5 % … 20 %
            f2 = F(k, 200); fp2 = (pop - sick) * f2
            if fp2.denominator == 1 and (tp / (tp + fp2)).denominator <= 12: alts.append((abs(f2 - f), f2, tp / (tp + fp2)))
        for _, f2, q in sorted(alts)[:3]: print(f"  for a cleaner posterior: --fpr {float(f2):g} gives {q} (keep it only if the rate is still realistic)")

def cmd_softmax(a):
    w = [F(x) for x in a.weights]; z = sum(w)
    print("logits: " + ", ".join(f"ln {x}" if x != 1 else "0 (= ln 1)" for x in w))
    print("softmax: " + ", ".join(f"{x}/{z}" + (f" = {x / z}" if (x / z).denominator != z else "") for x in w))
    ps = [x / z for x in w]
    if all(q.numerator == 1 and q.denominator & (q.denominator - 1) == 0 for q in ps):
        H = sum(q * (q.denominator.bit_length() - 1) for q in ps)
        print(f"entropy = Σ p·log₂(1/p) = {H} bits exactly (every p is 1/2^k)")
    print("tip: equal ratios of exp(z) are what matter; adding a constant to every logit changes nothing")

def poly_from_roots(rs):
    c = [1]
    for r in rs: c = [x - r * y for x, y in zip(c + [0], [0] + c)]
    return c

def show_poly(c):
    n = len(c) - 1; terms = []
    for i, k in enumerate(c):
        if k == 0: continue
        p = n - i; v = "" if p == 0 else ("x" if p == 1 else f"x^{p}")
        terms.append(f"{'+' if k > 0 else '−'} {abs(k) if abs(k) != 1 or p == 0 else ''}{v}")
    return " ".join(terms).lstrip("+ ")

def cmd_roots(a):
    rs = [int(x) for x in a.values]
    if a.crit:
        d = [3 * k for k in poly_from_roots(rs)]               # f'(x) = 3·Π(x − r)
        f = [F(d[0], 3), F(d[1], 2), F(d[2], 1), 0]            # integrate; constant 0
        L = math.lcm(*[x.denominator for x in f]); f = [int(x * L) for x in f]
        print(f"f(x) = {show_poly(f)}" + (f"   (scaled by {L} to clear fractions)" if L > 1 else ""))
        print(f"f'(x) = {show_poly([L * x for x in d[:3]])}, zero at x = {rs}")
        for r in rs: print(f"  f({r}) = {sum(k * r ** (3 - i) for i, k in enumerate(f))}")
    else:
        c = poly_from_roots(rs); print(f"p(x) = {show_poly(c)}   roots {rs}")

# ── CLI ─────────────────────────────────────────────────────────────────────────

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); sp = ap.add_subparsers(dest="cmd", required=True)
    p = sp.add_parser("check"); p.add_argument("expr", nargs="+"); p.set_defaults(fn=cmd_check)
    p = sp.add_parser("distinct"); p.add_argument("expr", nargs="+"); p.set_defaults(fn=cmd_distinct)
    p = sp.add_parser("eig"); p.add_argument("values", nargs="+"); p.add_argument("--seed", type=int); p.add_argument("--bound", type=int, default=3); p.add_argument("--max-entry", type=int, default=12); p.set_defaults(fn=cmd_eig)
    p = sp.add_parser("inv"); p.add_argument("--n", type=int, default=2); p.add_argument("--seed", type=int); p.add_argument("--bound", type=int, default=4); p.set_defaults(fn=cmd_inv)
    p = sp.add_parser("norm"); p.add_argument("--dim", type=int, default=3); p.add_argument("--max", type=int, default=12); p.add_argument("--limit", type=int, default=12); p.set_defaults(fn=cmd_norm)
    p = sp.add_parser("data"); p.add_argument("--n", type=int, default=8); p.add_argument("--mean", type=int, default=5); p.add_argument("--sd", type=int, default=2); p.add_argument("--sample", action="store_true"); p.add_argument("--min", type=int); p.add_argument("--seed", type=int); p.set_defaults(fn=cmd_data)
    p = sp.add_parser("regress"); p.add_argument("--n", type=int, default=5); p.add_argument("--slope", type=int, default=2); p.add_argument("--intercept", type=int, default=1); p.add_argument("--seed", type=int); p.set_defaults(fn=cmd_regress)
    p = sp.add_parser("bayes"); p.add_argument("--prior", required=True); p.add_argument("--sens", required=True); p.add_argument("--fpr", required=True); p.add_argument("--pop", type=int); p.set_defaults(fn=cmd_bayes)
    p = sp.add_parser("softmax"); p.add_argument("weights", nargs="+"); p.set_defaults(fn=cmd_softmax)
    p = sp.add_parser("roots"); p.add_argument("values", nargs="+"); p.add_argument("--crit", action="store_true"); p.set_defaults(fn=cmd_roots)
    a = ap.parse_args(); a.fn(a)

if __name__ == "__main__":
    main()
