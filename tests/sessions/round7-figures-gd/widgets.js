/* Figures for the gradient descent lesson. Colour roles for the whole lesson:
   blue = the iterate / plain GD, red = the negative gradient, ink = the minimum,
   purple = momentum, green = the flat direction (small λ), amber = the steep direction (large λ). */

/* contour ellipse a·x² + b·y² = c as data points */
const ELL = (a, b, c, n = 120) => { const out = []; for (let i = 0; i <= n; i++) { const t = 2 * Math.PI * i / n; out.push([Math.sqrt(c / a) * Math.cos(t), Math.sqrt(c / b) * Math.sin(t)]); } return out; };

/* ---------- 1. steepest descent is perpendicular to the contour, not aimed at the minimum ---------- */
L.onReady(() => {
  const { $, n, clamp, label, val, handle, poly } = F;
  const fig = $("f-grad"); if (!fig) return;
  const P = L.plot(fig.querySelector("svg"), { xmin: -10.5, xmax: 10.5, ymin: -6, ymax: 6, w: 680, h: 400, pad: 24, equal: true, grid: false, axes: false });
  const ctx = P.layer(), lay = P.layer(), top = P.unclipped();
  let px = 6, py = 3;
  const h = handle(P, L.css("--blue"), (x, y) => { px = clamp(x, -9.8, 9.8); py = clamp(y, -5.4, 5.4); if (Math.hypot(px, py) < 0.8) { px = 0.8; } draw(); return [px, py]; }, "point θ");
  function draw() {
    const ink = L.css("--ink"), faint = L.css("--faint"), blue = L.css("--blue"), red = L.css("--red");
    ctx.clear(); lay.clear(); top.clear();
    [4, 16, 36, 64, 100].forEach((c) => poly(P, ELL(1, 4, c), { stroke: faint, "stroke-width": 1 }, ctx));
    P.line(-10.5, 0, 10.5, 0, { stroke: faint, "stroke-width": 1, "stroke-dasharray": "2 4" }, ctx);
    P.line(0, -6, 0, 6, { stroke: faint, "stroke-width": 1, "stroke-dasharray": "2 4" }, ctx);
    const c = px * px + 4 * py * py;
    poly(P, ELL(1, 4, c), { stroke: ink, "stroke-width": 1.75 }, lay);
    P.dot(0, 0, 5, { fill: ink }, lay);
    // direction to the minimum
    P.line(px, py, 0, 0, { stroke: ink, "stroke-width": 2, "stroke-dasharray": "7 5" }, lay);
    // negative gradient, fixed display length
    const gx = -2 * px, gy = -8 * py, gn = Math.hypot(gx, gy), len = 3.6;
    const ex = px + len * gx / gn, ey = py + len * gy / gn;
    P.arrow(px, py, ex, ey, red, lay);
    // right-angle mark between the arrow and the contour's tangent
    const ux = gx / gn, uy = gy / gn, tx = -uy * Math.sign(px * uy - py * ux || 1), ty = ux * Math.sign(px * uy - py * ux || 1), s = 0.95;
    poly(P, [[px + s * ux, py + s * uy], [px + s * ux + s * tx, py + s * uy + s * ty], [px + s * tx, py + s * ty]], { stroke: ink, "stroke-width": 1.25 }, lay);
    const cosA = (gx * -px + gy * -py) / (gn * Math.hypot(px, py)), ang = Math.acos(clamp(cosA, -1, 1)) * 180 / Math.PI;
    label(P, ex + 0.25 * Math.sign(gx || 1), ey + (gy > 0 ? 0.35 : -0.75), "−∇L", red, top, gx < 0 ? "end" : "start");
    label(P, 0.3, -0.75, "minimum", ink, top);
    val(P, clamp(px + 0.5, -10, 7.4), clamp(py + (py >= 0 ? 0.6 : -0.9), -5.6, 5.6), "misses by " + n(ang, 0) + "°", ink, top);
    h.place(px, py, blue);
    fig._v = { ang };
  }
  draw(); L.onTheme.push(draw);
  const at = (x, y) => () => { px = x; py = y; draw(); };
  const cases = { "off the axes (6, 3)": at(6, 3), "near the long axis (9, 1)": at(9, 1), "on the long axis (8, 0)": at(8, 0) };
  F.presets("f-grad-cases", cases); L.figure("f-grad", { states: cases });
  L.test("gradient figure: angle is 36.87° at (6,3) and 0 on the axis", () => {
    cases["off the axes (6, 3)"](); const a1 = fig._v.ang; cases["on the long axis (8, 0)"](); const a2 = fig._v.ang; cases["off the axes (6, 3)"]();
    L.assert(Math.abs(a1 - 36.87) < 0.05, "angle at (6,3) " + a1); return a2 < 1e-6;
  });
});

/* ---------- 2. one-dimensional: the gap is multiplied by 1 − ηa ---------- */
L.onReady(() => {
  const { $, n, clamp, label, val, handle, poly } = F;
  const fig = $("f-1d"); if (!fig) return;
  const f = (x) => (x - 3) * (x - 3);
  const P = L.plot(fig.querySelector("svg"), { xmin: -12, xmax: 18, ymin: -12, ymax: 110, w: 680, h: 400, pad: 30, ticks: "edge" });
  const lay = P.layer(), top = P.unclipped();
  let eta = 0.75, x0 = 11;
  const h = handle(P, L.css("--blue"), (x) => { x0 = clamp(x, -9, 15); draw(); return [x0, f(x0)]; }, "starting point x₀");
  function draw() {
    const ink = L.css("--ink"), faint = L.css("--faint"), blue = L.css("--blue"), green = L.css("--green");
    lay.clear(); top.clear();
    P.fn(f, { stroke: ink, "stroke-width": 2.25 }, lay);
    P.line(3, -12, 3, 110, { stroke: faint, "stroke-width": 1.25, "stroke-dasharray": "3 4" }, lay);
    label(P, 3.4, -8, "minimum x = 3", ink, top);
    const r = 1 - 2 * eta, xs = [x0];
    for (let k = 0; k < 6; k++) xs.push(3 + r * (xs[k] - 3));
    for (let k = 0; k < xs.length - 1; k++) {
      const a = xs[k], b = xs[k + 1];
      if (Math.abs(a) > 60) break;
      const op = Math.max(0.35, 1 - 0.12 * k);
      P.arrow(a, f(a), b, f(b), blue, lay).setAttribute("stroke-opacity", op);
    }
    xs.forEach((x, k) => { if (x < -12 || x > 18 || f(x) > 110) return;
      P.dot(x, f(x), k ? 5 : 6.5, { fill: blue, "fill-opacity": k ? Math.max(0.4, 1 - 0.12 * k) : 1, stroke: L.css("--surface"), "stroke-width": 1.5 }, lay);
      if (k > 0 && k < 5) label(P, x + (x >= 3 ? 0.4 : -0.4), f(x) + 4, String(k), blue, top, x >= 3 ? "start" : "end"); });
    val(P, -11.3, 100, "gap × " + n(r, 2) + " each step", ink, top);
    val(P, -11.3, 91, Math.abs(r) < 1 ? (r >= 0 ? "converges, same side" : "converges, switching sides") : (Math.abs(r) === 1 ? "bounces forever" : "diverges"), Math.abs(r) < 1 ? green : L.css("--red"), top);
    h.place(x0, f(x0), blue);
    fig._v = { r, xs };
  }
  L.slider($("f-1d-eta"), (v) => { eta = v; draw(); }, (v) => v.toFixed(2));
  L.onTheme.push(draw);
  const set = (e, s = 11) => () => { x0 = s; F.fire($("f-1d-eta"), e); };
  const cases = { "η = 1/4": set(0.25), "η = 3/4": set(0.75), "η = 1": set(1), "η = 5/4 (from x₀ = 5)": set(1.25, 5) };
  F.presets("f-1d-cases", cases); L.figure("f-1d", { states: cases });
  L.test("1-D figure: iterates match the hand table", () => {
    cases["η = 1/4"](); const a = fig._v.xs.slice(0, 5);
    x0 = 11; F.fire($("f-1d-eta"), 1.25); const b = fig._v.xs.slice(0, 5); cases["η = 3/4"]();
    L.assert([11, 7, 5, 4, 3.5].every((v, i) => Math.abs(v - a[i]) < 1e-9), "η=1/4 " + a);
    return [11, -9, 21, -24, 43.5].every((v, i) => Math.abs(v - b[i]) < 1e-9);
  });
});

/* ---------- 3. two dimensions: each eigen-direction has its own factor ---------- */
L.onReady(() => {
  const { $, n, clamp, label, val, handle, poly } = F;
  const fig = $("f-2d"); if (!fig) return;
  const P = L.plot($("f-2d-path"), { xmin: -10, xmax: 10, ymin: -10, ymax: 10, w: 420, h: 420, pad: 22, equal: true, grid: false, axes: false });
  const Q = L.plot($("f-2d-rate"), { xmin: 0, xmax: 0.3, ymin: 0, ymax: 1.6, w: 420, h: 420, pad: 36, ticks: "edge" });
  const lp = P.layer(), tp = P.unclipped(), lq = Q.layer(), tq = Q.unclipped();
  let eta = 0.2, sx = 9, sy = 9;
  const h = handle(P, L.css("--blue"), (x, y) => { sx = clamp(x, -9.5, 9.5); sy = clamp(y, -9.5, 9.5); draw(); return [sx, sy]; }, "starting point");
  function draw() {
    const ink = L.css("--ink"), faint = L.css("--faint"), blue = L.css("--blue"), green = L.css("--green"), amber = L.css("--amber"), surf = L.css("--surface");
    lp.clear(); tp.clear(); lq.clear(); tq.clear();
    [4, 16, 36, 64, 100, 144].forEach((c) => poly(P, ELL(1, 4, c), { stroke: faint, "stroke-width": 1 }, lp));
    P.line(-10, 0, 10, 0, { stroke: green, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, lp);
    P.line(0, -10, 0, 10, { stroke: amber, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, lp);
    label(P, 9.6, -1.1, "flat: λ = 2", green, tp, "end");
    label(P, 0.4, -9.3, "steep: λ = 8", amber, tp);
    const rx = 1 - 2 * eta, ry = 1 - 8 * eta, pts = [[sx, sy]];
    for (let k = 0; k < 25; k++) { const [x, y] = pts[k]; if (Math.abs(y) > 200) break; pts.push([rx * x, ry * y]); }
    poly(P, pts, { stroke: blue, "stroke-width": 1.75 }, lp);
    pts.forEach(([x, y], k) => P.dot(x, y, k ? 3.2 : 5, { fill: blue }, lp));
    const rate = Math.max(Math.abs(rx), Math.abs(ry));
    // right panel: |1 − ηλ| for both directions
    Q.line(0, 1, 0.3, 1, { stroke: ink, "stroke-width": 1.25, "stroke-dasharray": "4 4" }, lq);
    label(Q, 0.09, 1.04, "stability limit", ink, tq);
    Q.fn((e) => Math.abs(1 - 2 * e), { stroke: green, "stroke-width": 2.25 }, lq);
    Q.fn((e) => Math.abs(1 - 8 * e), { stroke: amber, "stroke-width": 2.25 }, lq);
    label(Q, 0.297, 0.3, "flat |1 − 2η|", green, tq, "end");
    label(Q, 0.02, 0.3, "steep |1 − 8η|", amber, tq);
    Q.line(eta, 0, eta, 1.6, { stroke: faint, "stroke-width": 1.5 }, lq);
    Q.dot(eta, Math.abs(rx), 5, { fill: green, stroke: surf, "stroke-width": 1.5 }, lq);
    Q.dot(eta, Math.min(1.58, Math.abs(ry)), 5, { fill: amber, stroke: surf, "stroke-width": 1.5 }, lq);
    Q.dot(eta, Math.min(1.58, rate), 9, { fill: "none", stroke: ink, "stroke-width": 1.5 }, lq);
    const right = eta > 0.2;
    let ry2 = Math.min(1.5, rate) + 0.07; if (Math.abs(ry2 - 1) < 0.08) ry2 = rate - 0.14;
    val(Q, eta + (right ? -0.01 : 0.01), ry2, "rate " + n(rate, 2), rate < 1 ? ink : L.css("--red"), tq, right ? "end" : "start");
    h.place(sx, sy, blue);
    fig._v = { rx, ry, rate, end: pts[pts.length - 1] };
  }
  L.slider($("f-2d-eta"), (v) => { eta = v; draw(); }, (v) => v.toFixed(3));
  L.onTheme.push(draw);
  const set = (e) => () => { sx = 9; sy = 9; F.fire($("f-2d-eta"), e); };
  const cases = { "η = 1/10, cautious": set(0.1), "η = 1/5, balanced": set(0.2), "η = 0.24, near the wall": set(0.24), "η = 0.26, past the wall": set(0.26) };
  F.presets("f-2d-cases", cases); L.figure("f-2d", { states: cases });
  L.test("2-D figure: optimal η gives equal factors 3/5", () => {
    cases["η = 1/5, balanced"](); const v = fig._v;
    L.assert(Math.abs(v.rx - 0.6) < 1e-9 && Math.abs(v.ry + 0.6) < 1e-9, "factors " + v.rx + " " + v.ry);
    cases["η = 0.26, past the wall"](); const w = fig._v.rate; cases["η = 1/5, balanced"]();
    return w > 1;
  });
});

/* ---------- 5. descent lemma: the parabola above the loss ---------- */
L.onReady(() => {
  const { $, n, clamp, val, handle } = F;
  const fig = $("f-bound"); if (!fig) return;
  const f = (x) => x * x / 4 + Math.sin(x), df = (x) => x / 2 + Math.cos(x), ell = 1.5;
  const P = L.plot(fig.querySelector("svg"), { xmin: -6, xmax: 7, ymin: -2, ymax: 14, w: 680, h: 420, pad: 30, ticks: "edge" });
  const lay = P.layer(), top = P.unclipped();
  let k = 1, x0 = 4.5;
  const h = handle(P, L.css("--blue"), (x) => { x0 = clamp(x, -5.5, 6.5); draw(); return [x0, f(x0)]; }, "current point");
  function draw() {
    const ink = L.css("--ink"), muted = L.css("--muted"), blue = L.css("--blue"), green = L.css("--green"), red = L.css("--red"), surf = L.css("--surface");
    lay.clear(); top.clear();
    const y0 = f(x0), g = df(x0), eta = k / ell, x1 = x0 - eta * g;
    const q = (x) => y0 + g * (x - x0) + ell / 2 * (x - x0) * (x - x0);
    P.line(-6, y0, 7, y0, { stroke: muted, "stroke-width": 1.25, "stroke-dasharray": "2 4" }, lay);
    P.fn(f, { stroke: ink, "stroke-width": 2.25 }, lay);
    P.fn(q, { stroke: muted, "stroke-width": 2, "stroke-dasharray": "8 5" }, lay);
    const qb = q(x1), fb = f(x1);
    P.line(x1, Math.min(qb, fb), x1, Math.max(qb, fb), { stroke: muted, "stroke-width": 1, "stroke-dasharray": "2 3" }, lay);
    P.arrow(x0, y0, x1, Math.min(12.8, qb), blue, lay).setAttribute("stroke-opacity", 0.55);
    P.dot(x1, Math.min(12.9, qb), 5.5, { fill: surf, stroke: muted, "stroke-width": 2 }, lay);
    P.dot(x1, fb, 6, { fill: blue, stroke: surf, "stroke-width": 1.5 }, lay);
    const guaranteed = qb < y0 - 1e-9;
    val(P, 0.2, 12.9, "bound: " + (guaranteed ? "loss drops by at least " + n(y0 - qb, 2) : "no guarantee"), guaranteed ? green : red, top);
    val(P, 0.2, 12, "actual change in loss " + n(fb - y0, 2), ink, top);
    const lft = x1 < x0;
    F.label(P, x1 + (lft ? -0.25 : 0.25), Math.min(12.9, qb) + 0.35, "step on the bound", muted, top, lft ? "end" : "start");
    F.label(P, x1 + (lft ? 0.25 : -0.25), fb - 0.75, "step on the loss", blue, top, lft ? "start" : "end");
    F.legend(P, [{ label: "loss L(θ)", color: ink }, { label: "upper bound (ℓ = 3/2)", color: muted, dash: "8 5" }, { label: "starting height", color: muted, dash: "2 4", width: 1.5 }], "tl", top);
    h.place(x0, y0, blue);
    fig._v = { qb, fb, y0, guaranteed };
  }
  L.slider($("f-bound-eta"), (v) => { k = v; draw(); }, (v) => v.toFixed(2) + " / ℓ");
  L.onTheme.push(draw);
  const set = (v) => () => { x0 = 4.5; F.fire($("f-bound-eta"), v); };
  const cases = { "η = 1/ℓ": set(1), "η = 2/ℓ": set(2), "η = 2.5/ℓ": set(2.5) };
  F.presets("f-bound-cases", cases); L.figure("f-bound", { states: cases });
  L.test("bound figure: bound lies above the loss and is tight at 2/ℓ", () => {
    for (let x = -5; x <= 6.5; x += 0.5) { x0 = x; for (const kk of [0.5, 1, 2, 3]) { F.fire($("f-bound-eta"), kk); L.assert(fig._v.qb >= fig._v.fb - 1e-9, "bound below loss at " + x); } }
    cases["η = 2/ℓ"](); const v = fig._v; cases["η = 1/ℓ"]();
    return Math.abs(v.qb - v.y0) < 1e-9;
  });
});

/* ---------- 6. velocity = discounted sum of past gradients, drawn as a chain of pieces ---------- */
L.onReady(() => {
  const { $, n, label, val } = F;
  const fig = $("f-vel"); if (!fig) return;
  const N = 18, DX = 0.6, XB = N * DX + 0.8;
  const mk = (id) => L.plot($(id), { xmin: -0.6, xmax: XB + 1.6, ymin: -0.5, ymax: 5.6, w: 420, h: 340, pad: 24, grid: false, axes: false });
  const A = mk("f-vel-agree"), B = mk("f-vel-alt");
  const la = A.layer(), ta = A.unclipped(), lb = B.layer(), tb = B.unclipped();
  let beta = 0.5;
  function panel(P, lay, top, alt, title) {
    const ink = L.css("--ink"), faint = L.css("--faint"), blue = L.css("--blue"), purple = L.css("--purple");
    lay.clear(); top.clear();
    P.line(-0.6, 0, XB + 1.6, 0, { stroke: faint, "stroke-width": 1 }, lay);
    P.line(-0.6, 1, XB + 1.6, 1, { stroke: blue, "stroke-width": 1.5, "stroke-dasharray": "6 4" }, lay);
    label(P, XB * 0.62, 1.15, "plain GD step = 1", blue, top, "middle");
    // newest gradient first, then each older one × β^age, head to tail
    let y = 0;
    for (let j = 0; j < N; j++) {
      const piece = Math.pow(beta, j) * (alt && j % 2 ? -1 : 1), x = j * DX;
      if (Math.abs(piece) < 0.01) break;
      const op = Math.max(0.35, 1 - 0.09 * j);
      P.line(x, y, x, y + piece, { stroke: purple, "stroke-width": 4, "stroke-opacity": op, "stroke-linecap": "butt" }, lay);
      if (j < N - 1) P.line(x, y + piece, x + DX, y + piece, { stroke: purple, "stroke-width": 1, "stroke-opacity": 0.35, "stroke-dasharray": "2 2" }, lay);
      y += piece;
    }
    const tot = alt ? 1 / (1 + beta) : 1 / (1 - beta);
    L.el("rect", { x: P.X(XB), width: P.X(0.9) - P.X(0), y: P.Y(tot), height: P.Y(0) - P.Y(tot), fill: purple }, lay);
    const ly = Math.abs(tot - 1) < 0.35 ? Math.max(tot, 1) + 0.45 : tot + 0.15;
    val(P, XB + 0.45, Math.min(ly, 5.3), "v = " + n(tot, 2), purple, top, "middle");
    label(P, -0.4, 5.25, title, ink, top);
    P.text(0, -0.38, "newest gradient", { "text-anchor": "start" }, top);
    P.text(XB - 0.3, -0.38, "older × βᵃᵍᵉ →", { "text-anchor": "end" }, top);
    return tot;
  }
  function draw() { const a = panel(A, la, ta, false, "gradients agree: +1, +1, +1, …"), b = panel(B, lb, tb, true, "gradients alternate: +1, −1, +1, …"); fig._v = { a, b }; }
  L.slider($("f-vel-beta"), (v) => { beta = v; draw(); }, (v) => v.toFixed(2));
  L.onTheme.push(draw);
  const set = (v) => () => F.fire($("f-vel-beta"), v);
  const cases = { "β = 0 (plain GD)": set(0), "β = 1/2": set(0.5), "β = 0.8": set(0.8) };
  F.presets("f-vel-cases", cases); L.figure("f-vel", { states: cases });
  L.test("velocity figure: totals are 1/(1−β) and 1/(1+β)", () => {
    cases["β = 1/2"](); const v = fig._v;
    return Math.abs(v.a - 2) < 1e-9 && Math.abs(v.b - 2 / 3) < 1e-9;
  });
});

/* ---------- 7. plain GD vs momentum on a narrow valley ---------- */
L.onReady(() => {
  const { $, n, label, val, poly } = F;
  const fig = $("f-mom"); if (!fig) return;
  const LX = 2, LY = 50, ETA_GD = 1 / 26, K = 40, S = [-9, 2];
  const P = L.plot($("f-mom-path"), { xmin: -10, xmax: 10, ymin: -4, ymax: 4, w: 640, h: 270, pad: 18, equal: true, grid: false, axes: false });
  const Q = L.plot($("f-mom-err"), { xmin: 0, xmax: K, ymin: -6, ymax: 2, w: 640, h: 270, pad: 34, ticks: "edge", axes: false });
  const lp = P.layer(), tp = P.unclipped(), lq = Q.layer(), tq = Q.unclipped();
  let beta = 4 / 9, eta = 1 / 18, shown = K;
  const run = (e, b) => { let x = S[0], y = S[1], vx = 0, vy = 0; const pts = [[x, y]];
    for (let k = 0; k < K; k++) { vx = b * vx + LX * x; vy = b * vy + LY * y; x -= e * vx; y -= e * vy; pts.push([x, y]); } return pts; };
  const lg = (p) => Math.log10(Math.max(1e-12, Math.hypot(p[0], p[1])));
  // measured rate per step over the last 15 steps
  const rate = (pts) => Math.pow(10, (lg(pts[K]) - lg(pts[K - 15])) / 15);
  function draw() {
    const ink = L.css("--ink"), faint = L.css("--faint"), blue = L.css("--blue"), purple = L.css("--purple"), red = L.css("--red");
    lp.clear(); tp.clear(); lq.clear(); tq.clear();
    [1, 4, 16, 36, 64, 100].forEach((c) => poly(P, ELL(LX / 2, LY / 2, c), { stroke: faint, "stroke-width": 1 }, lp));
    P.dot(0, 0, 3.5, { fill: ink }, lp);
    const g = run(ETA_GD, 0), m = run(eta, beta), gs = g.slice(0, shown + 1), ms = m.slice(0, shown + 1);
    const cut = (pts) => { const out = []; for (const p of pts) { out.push(p); if (Math.abs(p[1]) > 40 || Math.abs(p[0]) > 40) break; } return out; };
    poly(P, cut(gs), { stroke: blue, "stroke-width": 1.75 }, lp);
    poly(P, cut(ms), { stroke: purple, "stroke-width": 2.25, "stroke-dasharray": "6 3" }, lp);
    P.dot(S[0], S[1], 5, { fill: ink }, lp);
    label(P, S[0] - 0.3, S[1] + 0.55, "start", ink, tp);
    // error panel: log distance, with the measured per-step rate written on each line
    poly(Q, gs.map((p, k) => [k, lg(p)]), { stroke: blue, "stroke-width": 2 }, lq);
    poly(Q, ms.map((p, k) => [k, Math.min(3, lg(p))]), { stroke: purple, "stroke-width": 2.25, "stroke-dasharray": "6 3" }, lq);
    Q.text(K - 0.5, 1.55, "log₁₀ distance to the minimum", { "text-anchor": "end" }, tq);
    Q.text(K - 0.5, -5.6, "step k", { "text-anchor": "end" }, tq);
    const rg = rate(g), rm = rate(m), mBad = !isFinite(rm) || rm >= 1;
    if (shown >= 20) {
      val(Q, 22, lg(g[22]) + 0.35, "× " + n(rg, 2) + " per step", blue, tq);
      const km = 14, ym = Math.min(1.5, lg(m[km]));
      val(Q, mBad ? 6 : km - 0.8, mBad ? 1.5 : ym - 0.5, mBad ? "diverges" : "× " + n(rm, 2) + " per step", mBad ? red : purple, tq, mBad ? "start" : "end");
    }
    F.legend(Q, [{ label: "plain GD (η = 1/26)", color: blue }, { label: "momentum (sliders)", color: purple, dash: "6 3" }], "bl", tq);
    fig._v = { gEnd: lg(g[K]), mEnd: lg(m[K]), rg, rm };
  }
  const bIn = $("f-mom-beta"), eIn = $("f-mom-eta");
  const outB = fig.querySelector('output[for="f-mom-beta"]'), outE = fig.querySelector('output[for="f-mom-eta"]');
  const fmtB = (v) => v.toFixed(2), fmtE = (v) => v.toFixed(3);
  L.slider(bIn, (v) => { beta = v; draw(); }, fmtB);
  L.slider(eIn, (v) => { eta = v; draw(); }, fmtE);
  // presets use exact values (4/9, 1/18), which the sliders' steps would round
  const setExact = (b, e) => () => { beta = b; eta = e; bIn.value = b; eIn.value = e; outB.textContent = fmtB(b); outE.textContent = fmtE(e); shown = K; player.stop(); draw(); };
  beta = 4 / 9; eta = 1 / 18; outB.textContent = fmtB(beta); outE.textContent = fmtE(eta);
  const player = F.player({ play: "f-mom-play", step: "f-mom-step", reset: "f-mom-reset" },
    () => { if (shown >= K) shown = 0; shown++; draw(); return shown < K; }, () => { shown = 0; draw(); }, 6);
  draw(); L.onTheme.push(draw);
  const cases = { "tuned: β = 4/9, η = 1/18": setExact(4 / 9, 1 / 18), "too much momentum: β = 0.9": setExact(0.9, 1 / 18),
                  "η = 1/18 without momentum": setExact(0, 1 / 18), "β = 0, η = 1/26 (same as GD)": setExact(0, 1 / 26) };
  F.presets("f-mom-cases", cases); L.figure("f-mom", { states: cases });
  L.test("momentum figure: measured rates are 12/13 and 2/3; β = 0 at η = 1/18 diverges", () => {
    cases["tuned: β = 4/9, η = 1/18"](); const t = fig._v;
    cases["η = 1/18 without momentum"](); const d = fig._v; cases["tuned: β = 4/9, η = 1/18"]();
    L.assert(Math.abs(t.rg - 12 / 13) < 0.01, "GD rate " + t.rg);
    L.assert(Math.abs(t.rm - 2 / 3) < 0.03, "momentum rate " + t.rm);
    return d.mEnd > 3;
  });
});
