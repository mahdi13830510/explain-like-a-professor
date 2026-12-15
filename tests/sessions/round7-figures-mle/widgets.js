/* Maximum likelihood estimation: the lesson's interactive figures.
   Colour roles for the whole lesson: red = a failure (and its factor p), teal = a pass (factor 1 − p),
   blue = the model's probabilities, purple = likelihood / log-likelihood, green = the maximum likelihood estimate,
   amber = slope. Ink = data. */

/* ---------- shared helpers ---------- */
const MLE = {
  C: () => ({ ink: L.css("--ink"), muted: L.css("--muted"), faint: L.css("--faint"), surface: L.css("--surface"), rule: L.css("--rule"),
              red: L.css("--red"), teal: L.css("--teal"), blue: L.css("--blue"), purple: L.css("--purple"), green: L.css("--green"), amber: L.css("--amber") }),
  /** axis titles outside the frame: x title under the bottom-right corner, y title above the top-left corner */
  titles(P, layer, xt, yt) {
    const w = P.X(P.xmax), b = P.Y(P.ymin), l = P.X(P.xmin), t = P.Y(P.ymax);
    if (xt) { const e = L.el("text", { x: w, y: b + 34, "text-anchor": "end", class: "svg-tick", fill: L.css("--muted") }, layer); e.textContent = xt; }
    if (yt) { const e = L.el("text", { x: l, y: t - 10, "text-anchor": "start", class: "svg-tick", fill: L.css("--muted") }, layer); e.textContent = yt; }
  },
  /** rebuildable plot: clears the svg and makes a fresh L.plot (for axes that change with a control) */
  replot(svg, opts) { svg.replaceChildren(); return L.plot(svg, opts); },
  lnFact(x) { let s = 0; for (let i = 2; i <= x; i++) s += Math.log(i); return s; },
  binom(n, k) { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return c; },
  /** Bernoulli log-likelihood with the 0·log 0 = 0 convention */
  bernLL(k, n, p) { return (k ? k * Math.log(p) : 0) + (n - k ? (n - k) * Math.log(1 - p) : 0); },
  dashV(P, x, y0, y1, color, layer) { return P.line(x, y0, x, y1, { stroke: color, "stroke-width": 1.75, "stroke-dasharray": "6 5" }, layer); },
  sup(n) { return String(n).replace("-", "−").replace(/[0-9−]/g, (c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c] || "⁻"); },
  sci(v) { if (v === 0) return "0"; const e = Math.floor(Math.log10(Math.abs(v))); const m = v / Math.pow(10, e);
           return m.toFixed(1) + "×10" + MLE.sup(e); },
};

/* ---------- 1. the likelihood is a product of the probabilities of what happened ---------- */
L.onReady(() => {
  const { $, n, clamp, fire, label, val, handle } = F;
  const fig = $("w-product"); if (!fig) return;
  const [s1, s2] = fig.querySelectorAll("svg");
  const runs = [1, 0, 0, 1, 0];                         // F P P F P
  const Lp = (p) => p * p * Math.pow(1 - p, 3);
  const A = L.plot(s1, { xmin: 0.4, xmax: 5.6, ymin: 0, ymax: 1.5, w: 420, h: 380, pad: 44, ticks: "edge" });
  const B = L.plot(s2, { xmin: 0, xmax: 1, ymin: 0, ymax: 0.04, w: 420, h: 380, pad: 44, ticks: "edge" });
  const la = A.layer(), ta = A.unclipped(), lb = B.layer(), tb = B.unclipped();
  const slider = $("w-product-p");
  let p = 0.7;
  const h = handle(B, L.css("--purple"), (x) => { fire(slider, clamp(Math.round(x * 100) / 100, 0.02, 0.98)); return [p, Lp(p)]; }, "guess p on the likelihood curve");

  function draw() {
    const c = MLE.C();
    la.clear(); ta.clear(); lb.clear(); tb.clear();
    // left: one bar per run, as tall as the probability the guess gives to what happened in that run
    runs.forEach((r, i) => {
      const x = i + 1, hgt = r ? p : 1 - p, col = r ? c.red : c.teal;
      L.el("rect", { x: A.X(x - 0.3), y: A.Y(hgt), width: A.X(x + 0.3) - A.X(x - 0.3), height: A.Y(0) - A.Y(hgt), fill: col, "fill-opacity": 0.8, rx: 3 }, la);
      val(A, x, hgt + 0.04, n(hgt, 2), col, ta, "middle");
      label(A, x, -0.13, r ? "F" : "P", col, ta, "middle");
    });
    const prodTxt = runs.map((r) => n(r ? p : 1 - p, 2)).join(" × ") + " = " + n(Lp(p), 4);
    val(A, 0.55, 1.05, prodTxt, c.purple, ta);
    F.legend(A, [{ label: "failure: height p", color: c.red, kind: "area", opacity: 0.8 },
                 { label: "pass: height 1 − p", color: c.teal, kind: "area", opacity: 0.8 }], "tr", ta);
    MLE.titles(A, ta, "run", "probability the guess gave to what happened");
    // right: the product of the five heights, as a function of p
    B.fn(Lp, { stroke: c.purple, "stroke-width": 2.5 }, lb);
    label(B, 0.03, 0.0375, "L(p) = p²(1 − p)³", c.purple, tb);
    B.line(p, 0, p, Lp(p), { stroke: c.faint, "stroke-width": 1, "stroke-dasharray": "2 3" }, lb);
    B.dot(p, Lp(p), 5, { fill: c.purple }, lb);
    // the empty side of the curve: up-left of the point when it is left of the peak, up-right when right of it
    const side = p < 0.37 ? -1 : 1;
    // rising part: below-right of the point is empty; falling part: above-right is empty
    val(B, p + 0.03, side < 0 ? Math.max(Lp(p) - 0.003, 0.0015) : Math.min(Lp(p) + 0.0022, 0.0372), "L = " + n(Lp(p), 4), c.purple, tb, "start");
    MLE.titles(B, tb, "guess p", "likelihood: product of the five heights");
    h.place(p, Lp(p), c.purple);
    fig._v = { p, L: Lp(p) };
  }
  L.slider(slider, (v) => { p = v; draw(); }, (v) => v.toFixed(2));
  L.onTheme.push(draw);
  const cases = { "p = 1/5": () => fire(slider, 0.2), "p = 2/5": () => fire(slider, 0.4), "p = 4/5": () => fire(slider, 0.8) };
  F.presets("w-product-cases", cases);
  L.figure("w-product", { states: cases });
  L.test("product figure: L(2/5) = 108/3125 and it beats its neighbours", () => {
    fire(slider, 0.4); const a = fig._v.L; fire(slider, 0.39); const b = fig._v.L; fire(slider, 0.41); const d = fig._v.L; fire(slider, 0.7);
    L.assert(Math.abs(a - 108 / 3125) < 1e-12, "L(0.4) should be 108/3125"); return a > b && a > d;
  });
});

/* ---------- 2. one table, read two ways ---------- */
L.onReady(() => {
  const { $, n, fire, label, val } = F;
  const fig = $("w-slice"); if (!fig) return;
  const [s1, s2] = fig.querySelectorAll("svg");
  const N = 5, pr = (k, p) => MLE.binom(N, k) * Math.pow(p, k) * Math.pow(1 - p, N - k);
  const A = L.plot(s1, { xmin: -0.025, xmax: 1.025, ymin: -0.5, ymax: 5.5, w: 420, h: 380, pad: 44, grid: false, axes: false });
  const la = A.layer(), ta = A.unclipped();
  let B, lb, tb, mode = "col", p = 0.4, k = 2;

  function draw() {
    const c = MLE.C(), sur = F.hex(c.surface), blu = F.hex(c.blue);
    la.clear(); ta.clear();
    for (let j = 0; j <= 20; j++) for (let kk = 0; kk <= N; kk++) {
      const q = j / 20, v = pr(kk, q);
      L.el("rect", { x: A.X(q - 0.025) + 0.5, y: A.Y(kk + 0.5) + 0.5, width: A.X(0.05) - A.X(0) - 1, height: A.Y(0) - A.Y(1) - 1,
                     fill: F.mix(sur, blu, Math.min(1, Math.pow(v / 0.6, 0.8))) }, la);
    }
    for (let kk = 0; kk <= N; kk++) val(A, -0.045, kk - 0.12, String(kk), c.muted, ta, "end");
    [0, 0.5, 1].forEach((q) => val(A, q, -0.95, String(q), c.muted, ta, "middle"));
    MLE.titles(A, ta, "p", "k failures in 5 runs");
    // the highlighted slice
    const hl = { fill: "none", stroke: c.ink, "stroke-width": 3, rx: 3 };
    if (mode === "col") L.el("rect", Object.assign({ x: A.X(p - 0.03), y: A.Y(5.55), width: A.X(0.06) - A.X(0), height: A.Y(-0.55) - A.Y(5.55) }, hl), ta);
    else L.el("rect", Object.assign({ x: A.X(-0.03), y: A.Y(k + 0.55), width: A.X(1.03) - A.X(-0.03), height: A.Y(0) - A.Y(1.1) }, hl), ta);

    // right panel: the slice on its own
    const c2 = c;
    if (mode === "col") {
      B = MLE.replot(s2, { xmin: -0.6, xmax: 7.2, ymin: 0, ymax: 1.1, w: 420, h: 380, pad: 44, ticks: "none", axes: false });
      lb = B.layer(); tb = B.unclipped();
      for (let kk = 0; kk <= N; kk++) val(B, kk, -0.06, String(kk), c2.muted, tb, "middle");
      val(B, 6.6, -0.06, "stack", c2.muted, tb, "middle");
      [0.5, 1].forEach((y) => val(B, -0.75, y - 0.012, String(y), c2.muted, tb, "end"));
      let sum = 0;
      for (let kk = 0; kk <= N; kk++) { const v = pr(kk, p); sum += v;
        L.el("rect", { x: B.X(kk - 0.32), y: B.Y(v), width: B.X(0.64) - B.X(0), height: B.Y(0) - B.Y(v), fill: c2.blue, "fill-opacity": 0.85, rx: 2 }, lb);
        if (v > 0.005) val(B, kk, v + 0.025, n(v, 2), c2.blue, tb, "middle"); }
      // the same six bars stacked: they reach exactly 1
      let acc = 0;
      for (let kk = 0; kk <= N; kk++) { const v = pr(kk, p);
        L.el("rect", { x: B.X(6.2), y: B.Y(acc + v), width: B.X(0.8) - B.X(0), height: Math.max(0, B.Y(acc) - B.Y(acc + v) - 1), fill: c2.blue, "fill-opacity": kk % 2 ? 0.55 : 0.85 }, lb);
        acc += v; }
      B.line(-0.6, 1, 7.2, 1, { stroke: c2.ink, "stroke-width": 1.25, "stroke-dasharray": "4 4" }, lb);
      val(B, 7.1, 1.04, "all six stacked: " + n(sum, 3), c2.ink, tb, "end");
      MLE.titles(B, tb, "k failures (p fixed at " + n(p, 2) + ")", "P(k | p): a probability distribution");
      fig._v = { mode, total: sum };
    } else {
      B = MLE.replot(s2, { xmin: 0, xmax: 1, ymin: 0, ymax: 1, w: 420, h: 380, pad: 44, ticks: "edge" });
      lb = B.layer(); tb = B.unclipped();
      const pts = []; for (let i = 0; i <= 200; i++) { const q = i / 200; pts.push([q, pr(k, q)]); }
      L.el("path", { d: F.path(B, [[0, 0], ...pts, [1, 0]], true), fill: c2.purple, "fill-opacity": 0.18, stroke: "none" }, lb);
      F.poly(B, pts, { stroke: c2.purple, "stroke-width": 2.5 }, lb);
      let area = 0; for (let i = 0; i < 2000; i++) area += pr(k, (i + 0.5) / 2000) / 2000;
      val(B, 0.97, 0.9, "shaded area = " + n(area, 3) + " = 1/6", c2.ink, tb, "end");
      val(B, 0.97, 0.83, "(the whole frame has area 1)", c2.muted, tb, "end");
      MLE.titles(B, tb, "p (data fixed at k = " + k + ")", "P(k | p) as a likelihood of p");
      fig._v = { mode, total: area };
    }
  }
  let ready = false;
  mode = F.seg("w-slice-mode", (v) => { mode = v; draw(); });
  L.slider($("w-slice-p"), (v) => { p = v; if (!ready) return; if (mode !== "col") $("w-slice-mode")._pick("col"); else draw(); }, (v) => v.toFixed(2));
  L.slider($("w-slice-k"), (v) => { k = v; if (!ready) return; if (mode !== "row") $("w-slice-mode")._pick("row"); else draw(); }, (v) => String(v));
  ready = true; draw();
  L.onTheme.push(draw);
  const cases = { "column: p = 0.4": () => { fire($("w-slice-p"), 0.4); $("w-slice-mode")._pick("col"); },
                  "row: k = 2": () => { fire($("w-slice-k"), 2); $("w-slice-mode")._pick("row"); },
                  "row: k = 0": () => { fire($("w-slice-k"), 0); $("w-slice-mode")._pick("row"); } };
  F.presets("w-slice-cases", cases);
  L.figure("w-slice", { states: cases });
  L.test("slice figure: columns sum to 1, rows have area 1/6", () => {
    cases["column: p = 0.4"](); const a = fig._v.total; fire($("w-slice-p"), 0.85); const b = fig._v.total;
    cases["row: k = 2"](); const r2 = fig._v.total; cases["row: k = 0"](); const r0 = fig._v.total; cases["column: p = 0.4"]();
    return Math.abs(a - 1) < 1e-9 && Math.abs(b - 1) < 1e-9 && Math.abs(r2 - 1 / 6) < 1e-4 && Math.abs(r0 - 1 / 6) < 1e-4;
  });
});

/* ---------- 3. the log keeps the peak where it is ---------- */
L.onReady(() => {
  const { $, n, label, val } = F;
  const fig = $("w-log"); if (!fig) return;
  const [s1, s2] = fig.querySelectorAll("svg");
  let N = 5;
  function draw() {
    const c = MLE.C(), K = 0.4 * N;
    const ll = (p) => MLE.bernLL(K, N, p);
    // left: L(p) itself, on the fixed scale of the first figure
    const A = MLE.replot(s1, { xmin: 0, xmax: 1, ymin: 0, ymax: 0.04, w: 420, h: 380, pad: 52, ticks: "edge" });
    const la = A.layer(), ta = A.unclipped();
    A.fn((p) => Math.exp(ll(p)), { stroke: c.purple, "stroke-width": 2.5 }, la);
    MLE.dashV(A, 0.4, 0, 0.04, c.green, la);
    const peak = Math.exp(ll(0.4));
    val(A, 0.43, 0.037, "peak height " + (peak === 0 ? "0 (underflow)" : MLE.sci(peak)), c.purple, ta);
    label(A, 0.39, 0.0375, "p̂ = 0.4", c.green, ta, "end");
    MLE.titles(A, ta, "p", "likelihood L(p)");
    // right: log L(p), on a scale that follows the data
    const lo = Math.min(ll(0.04), ll(0.96)), hi = ll(0.4), span = hi - lo;
    const B = MLE.replot(s2, { xmin: 0, xmax: 1, ymin: lo - 0.04 * span, ymax: hi + 0.22 * span, w: 420, h: 380, pad: 52, ticks: "edge" });
    const lb = B.layer(), tb = B.unclipped();
    B.fn((p) => (p <= 0 || p >= 1 ? NaN : ll(p)), { stroke: c.purple, "stroke-width": 2.5 }, lb);
    MLE.dashV(B, 0.4, B.ymin, B.ymax, c.green, lb);
    val(B, 0.43, hi + 0.12 * span, "peak height " + n(hi, hi > -100 ? 2 : 0), c.purple, tb);
    label(B, 0.39, hi + 0.12 * span, "p̂ = 0.4", c.green, tb, "end");
    MLE.titles(B, tb, "p", "log-likelihood ℓ(p) = log L(p)");
    fig._v = { peak, hi, n: N };
  }
  N = +F.seg("w-log-n", (v) => { N = +v; draw(); });
  draw();
  L.onTheme.push(draw);
  const pick = (v) => () => $("w-log-n")._pick(v);
  const cases = { "n = 5": pick("5"), "n = 20": pick("20"), "n = 2000": pick("2000") };
  L.figure("w-log", { states: cases });
  L.test("log figure: L underflows at n = 2000 while log L stays finite", () => {
    cases["n = 2000"](); const v = fig._v; cases["n = 5"]();
    return v.peak === 0 && isFinite(v.hi) && Math.abs(v.hi - (800 * Math.log(0.4) + 1200 * Math.log(0.6))) < 1e-6;
  });
});

/* ---------- 4. the two pushes balance at the peak ---------- */
L.onReady(() => {
  const { $, n, clamp, fire, label, val, handle } = F;
  const fig = $("w-pulls"); if (!fig) return;
  const [s1, s2] = fig.querySelectorAll("svg");
  const N = 5;
  const A = L.plot(s1, { xmin: 0, xmax: 1, ymin: -12, ymax: 0.5, w: 420, h: 380, pad: 44, ticks: "edge" });
  const B = L.plot(s2, { xmin: 0, xmax: 1, ymin: 0, ymax: 20, w: 420, h: 380, pad: 44, ticks: "edge" });
  const la = A.layer(), ta = A.unclipped(), lb = B.layer(), tb = B.unclipped();
  const sp = $("w-pulls-p"), sk = $("w-pulls-k");
  let p = 0.2, k = 2;
  const ll = (q) => MLE.bernLL(k, N, q);
  const h = handle(A, L.css("--purple"), (x) => { fire(sp, clamp(Math.round(x * 100) / 100, 0.05, 0.95)); return [p, ll(p)]; }, "p on the log-likelihood");

  function draw() {
    const c = MLE.C();
    la.clear(); ta.clear(); lb.clear(); tb.clear();
    const up = (q) => k / q, down = (q) => (N - k) / (1 - q), slope = up(p) - down(p), y = ll(p);
    // left: log-likelihood and its tangent at p
    A.fn((q) => (q <= 0 || q >= 1 ? NaN : ll(q)), { stroke: c.purple, "stroke-width": 2.5 }, la);
    const dx = 0.16 / Math.sqrt(1 + (slope * 0.08) ** 2);
    A.line(p - dx, y - slope * dx, p + dx, y + slope * dx, { stroke: c.amber, "stroke-width": 3 }, la);
    A.dot(p, y, 5, { fill: c.purple }, la);
    label(A, 0.5, -11.2, "ℓ(p) for k = " + k + " of 5", c.purple, ta, "middle");
    val(A, 0.97, -0.9, "tangent slope " + (slope > 0 ? "+" : "") + n(slope, 2), c.amber, ta, "end");
    MLE.titles(A, ta, "p", "log-likelihood ℓ(p)");
    h.place(p, y, c.purple);
    // right: the two pushes; their gap at p is the slope on the left
    const pu = [], pd = []; for (let i = 1; i < 400; i++) { const q = i / 400; pu.push([q, Math.min(up(q), 40)]); pd.push([q, Math.min(down(q), 40)]); }
    F.poly(B, pu, { stroke: c.red, "stroke-width": 2.5 }, lb);
    F.poly(B, pd, { stroke: c.teal, "stroke-width": 2.5 }, lb);
    B.line(p, Math.min(up(p), 20), p, Math.min(down(p), 20), { stroke: c.amber, "stroke-width": 4, "stroke-linecap": "round" }, lb);
    B.dot(p, Math.min(up(p), 20), 4.5, { fill: c.red }, lb); B.dot(p, Math.min(down(p), 20), 4.5, { fill: c.teal }, lb);
    const mid = Math.min((up(p) + down(p)) / 2, 18.5);
    const rt = p <= k / N;   // the label goes on the side between the two curves
    val(B, p + (rt ? 0.035 : -0.035), mid, "gap " + (slope > 0 ? "+" : "") + n(slope, 2), c.amber, tb, rt ? "start" : "end");
    // where they cross: the MLE
    const ph = k / N;
    if (k > 0 && k < N) { const yc = k / ph; B.dot(ph, yc, 6, { fill: "none", stroke: c.green, "stroke-width": 2.5 }, lb);
      label(B, ph, yc - 2.0, "p̂ = " + n(ph, 1), c.green, tb, "middle"); }
    else label(B, k === 0 ? 0.03 : 0.97, 18.3, "p̂ = " + ph + ": no crossing, peak at the wall", c.green, tb, k === 0 ? "start" : "end");
    MLE.titles(B, tb, "p", "push on p");
    fig._v = { slope, p, k };
  }
  L.slider(sp, (v) => { p = v; draw(); }, (v) => v.toFixed(2));
  L.slider(sk, (v) => { k = v; draw(); }, (v) => String(v));
  L.onTheme.push(draw);
  const cases = { "p too small": () => { fire(sk, 2); fire(sp, 0.2); }, "balanced": () => { fire(sk, 2); fire(sp, 0.4); },
                  "p too large": () => { fire(sk, 2); fire(sp, 0.75); }, "no failures (k = 0)": () => { fire(sk, 0); fire(sp, 0.3); } };
  F.presets("w-pulls-cases", cases);
  L.figure("w-pulls", { states: cases });
  L.test("pulls figure: the gap is zero at p = k/n and has the right sign either side", () => {
    cases["balanced"](); const z = fig._v.slope; cases["p too small"](); const a = fig._v.slope; cases["p too large"](); const b = fig._v.slope; cases["p too small"]();
    return Math.abs(z) < 1e-9 && Math.abs(a - 6.25) < 1e-9 && b < 0;
  });
});

/* ---------- 5. Poisson: the best rate is the average count ---------- */
L.onReady(() => {
  const { $, n, clamp, fire, label, val, handle } = F;
  const fig = $("w-poisson"); if (!fig) return;
  const [s1, s2] = fig.querySelectorAll("svg");
  const data = [2, 4, 1, 3, 5, 3], S = 18, cnt = {}; data.forEach((x) => (cnt[x] = (cnt[x] || 0) + 1));
  const lf = data.reduce((s, x) => s + MLE.lnFact(x), 0);
  const pmf = (x, l) => Math.exp(x * Math.log(l) - l - MLE.lnFact(x));
  const ll = (l) => S * Math.log(l) - 6 * l - lf;
  const A = L.plot(s1, { xmin: -0.6, xmax: 10.6, ymin: 0, ymax: 0.7, w: 420, h: 380, pad: 44, ticks: "edge", axes: false });
  const B = L.plot(s2, { xmin: 0, xmax: 7.5, ymin: -30, ymax: -7, w: 420, h: 380, pad: 44, ticks: "edge" });
  const la = A.layer(), ta = A.unclipped(), lb = B.layer(), tb = B.unclipped();
  const sl = $("w-poisson-l");
  let lam = 1.5;
  const h = handle(B, L.css("--purple"), (x) => { fire(sl, clamp(Math.round(x * 10) / 10, 0.5, 7)); return [lam, ll(lam)]; }, "rate λ on the log-likelihood");
  function draw() {
    const c = MLE.C();
    la.clear(); ta.clear(); lb.clear(); tb.clear();
    for (let x = 0; x <= 10; x++) {
      const v = pmf(x, lam), obs = cnt[x];
      L.el("rect", { x: A.X(x - 0.36), y: A.Y(v), width: A.X(0.72) - A.X(0), height: A.Y(0) - A.Y(v), fill: c.blue, "fill-opacity": obs ? 0.85 : 0.22, rx: 2 }, la);
      if (obs > 1) val(A, x, v + 0.025, "×" + obs, c.blue, ta, "middle");
    }
    MLE.dashV(A, 3, 0, 0.49, c.green, la);
    label(A, 3, 0.5, "mean of data = 3", c.green, ta, "middle");
    val(A, 10.4, 0.36, "L = product of dark bars", c.blue, ta, "end");
    val(A, 10.4, 0.31, "= " + MLE.sci(Math.exp(ll(lam))), c.blue, ta, "end");
    // the model's own centre, λ, as a marker on the axis
    L.el("path", { d: `M${A.X(lam)},${A.Y(0) - 1} l-7,-12 l14,0 z`, fill: c.ink }, ta);
    label(A, lam, 0.045, "λ", c.ink, ta, "middle");
    F.legend(A, [{ label: "P(x | λ) at an observed count", color: c.blue, kind: "area", opacity: 0.85 },
                 { label: "P(x | λ) at a count not seen", color: c.blue, kind: "area", opacity: 0.22 }], "tr", ta);
    MLE.titles(A, ta, "requests in a minute, x", "probability");
    B.fn((l) => (l <= 0 ? NaN : ll(l)), { stroke: c.purple, "stroke-width": 2.5 }, lb);
    MLE.dashV(B, 3, -30, -7, c.green, lb);
    label(B, 3.1, -8.2, "λ̂ = 3", c.green, tb);
    B.dot(lam, ll(lam), 5, { fill: c.purple }, lb);
    val(B, 7.3, -28.5, "ℓ(" + n(lam, 1) + ") = " + n(ll(lam), 2), c.purple, tb, "end");
    MLE.titles(B, tb, "rate λ (requests per minute)", "log-likelihood ℓ(λ)");
    h.place(lam, ll(lam), c.purple);
    fig._v = { lam, ll: ll(lam) };
  }
  L.slider(sl, (v) => { lam = v; draw(); }, (v) => v.toFixed(1));
  L.onTheme.push(draw);
  const cases = { "λ too small": () => fire(sl, 1.5), "λ = mean = 3": () => fire(sl, 3), "λ too large": () => fire(sl, 5.5) };
  F.presets("w-poisson-cases", cases);
  L.figure("w-poisson", { states: cases });
  L.test("poisson figure: log-likelihood peaks at λ = 3", () => {
    fire(sl, 3); const a = fig._v.ll; fire(sl, 2.9); const b = fig._v.ll; fire(sl, 3.1); const d = fig._v.ll; fire(sl, 1.5);
    return a > b && a > d && Math.abs(a - (18 * Math.log(3) - 18 - Math.log(207360))) < 1e-9;
  });
});

/* ---------- 6. Normal: the best σ balances narrow against wide ---------- */
L.onReady(() => {
  const { $, n, clamp, fire, label, val, handle } = F;
  const fig = $("w-sigma"); if (!fig) return;
  const [s1, s2] = fig.querySelectorAll("svg");
  const data = [2, 4, 4, 4, 5, 5, 7, 9], MU = 5, SS = 32, NN = 8;
  const dens = (x, s) => Math.exp(-((x - MU) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
  const ll = (s) => -NN * Math.log(s) - (NN / 2) * Math.log(2 * Math.PI) - SS / (2 * s * s);
  const A = L.plot(s1, { xmin: -1, xmax: 11, ymin: 0, ymax: 0.72, w: 420, h: 380, pad: 44, ticks: "edge", axes: false });
  const B = L.plot(s2, { xmin: 0.4, xmax: 6.2, ymin: -50, ymax: -12, w: 420, h: 380, pad: 44, ticks: "edge" });
  const la = A.layer(), ta = A.unclipped(), lb = B.layer(), tb = B.unclipped();
  const ss = $("w-sigma-s");
  let s = 0.8;
  const h = handle(B, L.css("--purple"), (x) => { fire(ss, clamp(Math.round(x * 10) / 10, 0.6, 6)); return [s, ll(s)]; }, "σ on the log-likelihood");
  function draw() {
    const c = MLE.C();
    la.clear(); ta.clear(); lb.clear(); tb.clear();
    A.fn((x) => dens(x, s), { stroke: c.blue, "stroke-width": 2.5 }, la);
    const seen = {};
    data.forEach((x) => { const j = (seen[x] = (seen[x] || 0) + 1) - 1, dup = data.filter((v) => v === x).length;
      const xo = x + (j - (dup - 1) / 2) * 0.16, y = dens(x, s);
      A.line(xo, 0, xo, y, { stroke: c.purple, "stroke-width": 3, "stroke-linecap": "round" }, la);
      A.dot(xo, 0, 4.5, { fill: c.ink }, la); });
    // the two far points: their log-densities show how much each costs
    [2, 9].forEach((x) => { const y = dens(x, s), ly = Math.max(0.17, y + 0.06);
      A.line(x, y, x, ly - 0.025, { stroke: c.purple, "stroke-width": 1, "stroke-dasharray": "2 3" }, la);
      val(A, x, ly, "ln f = " + n(Math.log(y), 1), c.purple, ta, "middle"); });
    F.legend(A, [{ label: "Normal density, μ = 5", color: c.blue },
                 { label: "density at a data point", color: c.purple, width: 3 },
                 { label: "observed time", color: c.ink, kind: "dot" }], "tr", ta);
    MLE.titles(A, ta, "response time x (ms)", "density f(x | 5, σ)");
    B.fn((v) => ll(v), { stroke: c.purple, "stroke-width": 2.5 }, lb);
    MLE.dashV(B, 2, -50, -12, c.green, lb);
    label(B, 2.1, -13.4, "σ̂ = 2", c.green, tb);
    B.dot(s, ll(s), 5, { fill: c.purple }, lb);
    val(B, 6.1, -47.5, "ℓ(5, " + n(s, 1) + ") = " + n(ll(s), 2), c.purple, tb, "end");
    MLE.titles(B, tb, "σ (ms)", "log-likelihood ℓ(5, σ)");
    h.place(s, ll(s), c.purple);
    fig._v = { s, ll: ll(s) };
  }
  L.slider(ss, (v) => { s = v; draw(); }, (v) => v.toFixed(1));
  L.onTheme.push(draw);
  const cases = { "too narrow (σ = 0.8)": () => fire(ss, 0.8), "best (σ = 2)": () => fire(ss, 2), "too wide (σ = 5)": () => fire(ss, 5) };
  F.presets("w-sigma-cases", cases);
  L.figure("w-sigma", { states: cases });
  L.test("sigma figure: log-likelihood peaks at σ = 2", () => {
    fire(ss, 2); const a = fig._v.ll; fire(ss, 1.9); const b = fig._v.ll; fire(ss, 2.1); const d = fig._v.ll; fire(ss, 0.8);
    return a > b && a > d;
  });
});

/* ---------- 7. more data, sharper likelihood ---------- */
L.onReady(() => {
  const { $, n, label, val } = F;
  const fig = $("w-sharp"); if (!fig) return;
  const svg = fig.querySelector("svg");
  const P = L.plot(svg, { xmin: 0, xmax: 1, ymin: 0, ymax: 1.45, w: 720, h: 420, pad: 44, ticks: "edge" });
  const lay = P.layer(), top = P.unclipped();
  const TRUE = 0.3, SETS = 8, SEED = 19;
  let N = 10, seed = SEED;
  function simulate() { const r = F.rng(seed * 1000 + N); const ks = [];
    for (let d = 0; d < SETS; d++) { let k = 0; for (let i = 0; i < N; i++) if (r() < TRUE) k++; ks.push(k); } return ks; }
  function draw() {
    const c = MLE.C(); lay.clear(); top.clear();
    const ks = simulate(), hats = ks.map((k) => k / N);
    MLE.dashV(P, TRUE, 0, 1.04, c.ink, lay);
    ks.forEach((k) => { const ph = k / N, m = MLE.bernLL(k, N, Math.min(Math.max(ph, 1e-12), 1 - 1e-12));
      P.fn((q) => (q <= 0 || q >= 1 ? NaN : Math.exp(MLE.bernLL(k, N, q) - m)), { stroke: c.purple, "stroke-width": 2, "stroke-opacity": 0.75 }, lay); });
    hats.forEach((ph) => P.dot(ph, 1, 5.5, { fill: c.green, stroke: c.surface, "stroke-width": 1.5 }, lay));
    const lo = Math.min(...hats), hi = Math.max(...hats);
    // bracket over the spread of the estimates
    F.poly(P, [[lo, 1.08], [lo, 1.12], [hi, 1.12], [hi, 1.08]], { stroke: c.green, "stroke-width": 2 }, lay);
    val(P, (lo + hi) / 2, 1.17, "estimates span " + n(hi - lo, 2), c.green, top, "middle");
    label(P, TRUE + 0.01, 0.03, "true p = 0.3", c.ink, top);
    F.legend(P, [{ label: "one dataset's likelihood", color: c.purple, width: 2 },
                 { label: "its estimate p̂", color: c.green, kind: "dot" },
                 { label: "true p", color: c.ink, dash: "6 5", width: 1.75 }], "tr", top);
    MLE.titles(P, top, "p", "likelihood ÷ its peak");
    fig._v = { spread: hi - lo, N };
  }
  N = +F.seg("w-sharp-n", (v) => { N = +v; draw(); });
  $("w-sharp-new").addEventListener("click", () => { seed++; draw(); });
  draw();
  L.onTheme.push(draw);
  const pick = (v) => () => { seed = SEED; $("w-sharp-n")._pick(v); };
  const cases = { "n = 10": pick("10"), "n = 160": pick("160"), "n = 640": pick("640") };
  L.figure("w-sharp", { states: cases });
  L.test("sharpness figure: the estimates crowd together as n grows", () => {
    cases["n = 10"](); const a = fig._v.spread; cases["n = 640"](); const b = fig._v.spread; cases["n = 10"]();
    return b < a / 3;
  });
});

/* F.legend measures its text when drawn; redraw once the web fonts have arrived so the boxes fit the final text */
L.onReady(() => { if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => L.onTheme.forEach((f) => f())); });
