/* Interactive figures for "How GPS Knows Where You Are".
   Toy-world units: positions in km, clock errors in microseconds (µs). Scale drawings of the Earth use thousands of km.
   Each figure builds its drawing once (rebuilt only when the layout crosses the narrow breakpoint), redraws on every
   change, and registers an L.test self-test that drives its control and checks that the figure changed. */
"use strict";
const KM_PER_US = 0.299792458;                 // light travels 0.2998 km in one microsecond
const TXC = ["--blue", "--purple", "--green", "--teal"], TXN = ["A", "B", "C", "D"];
const C = (v) => L.css(v);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const TX0 = [[8, 34], [54, 36], [30, 4]], PHONE0 = [34, 22];
/** press a key on a draggable handle, as a keyboard user would (self-tests drive the real control this way) */
const press = (el, key) => el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));

/* ---------- shared helpers ---------- */
/** circle in data coordinates (equal-aspect plots only) */
function circ(P, cx, cy, r, attrs, parent) {
  const k = P.X(1) - P.X(0);
  return L.el("circle", Object.assign({ cx: P.X(cx), cy: P.Y(cy), r: Math.max(0, r * k), fill: "none" }, attrs), parent || P.root);
}
/** dot with a halo ring in the surface colour */
const dotS = (P, x, y, r, fill, parent) => P.dot(x, y, r, { fill, stroke: C("--surface"), "stroke-width": 2 }, parent);
/** the two crossings of circles (c1, r1) and (c2, r2), or [] */
function crossings(c1, r1, c2, r2) {
  const D = dist(c1, c2); if (D < 1e-9 || D > r1 + r2 + 1e-9 || D < Math.abs(r1 - r2) - 1e-9) return [];
  const a = (r1 * r1 - r2 * r2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const mx = c1[0] + a * (c2[0] - c1[0]) / D, my = c1[1] + a * (c2[1] - c1[1]) / D;
  return [[mx + h * (c2[1] - c1[1]) / D, my - h * (c2[0] - c1[0]) / D], [mx - h * (c2[1] - c1[1]) / D, my + h * (c2[0] - c1[0]) / D]];
}
/** solve A x = y by Gaussian elimination with partial pivoting (null if singular) */
function linsolve(A, y) {
  const n = y.length, M = A.map((row, i) => [...row, y[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    if (Math.abs(M[c][c]) < 1e-14) return null;
    for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / M[r][r]; }
  return x;
}
/** one Gauss–Newton step for pseudoranges rho_i = |p − s_i| + cb·b, u = [x, y, b]; least squares via the normal equations */
function gnStep(S, rho, u, cb = KM_PER_US, fixB = false) {
  const H = [], r = [];
  S.forEach((s, i) => {
    const d = Math.max(1e-9, dist([u[0], u[1]], s));
    const row = [(u[0] - s[0]) / d, (u[1] - s[1]) / d]; if (!fixB) row.push(cb);
    H.push(row); r.push(rho[i] - (d + cb * u[2]));
  });
  const m = H[0].length, N = Array.from({ length: m }, () => new Array(m).fill(0)), g = new Array(m).fill(0);
  H.forEach((row, i) => { for (let a = 0; a < m; a++) { g[a] += row[a] * r[i]; for (let b = 0; b < m; b++) N[a][b] += row[a] * row[b]; } });
  const dx = linsolve(N, g); if (!dx) return null;
  return [u[0] + dx[0], u[1] + dx[1], fixB ? u[2] : u[2] + dx[2]];
}
/** build a figure's drawing, and rebuild it when the window crosses the narrow breakpoint (labels stay readable on phones) */
function responsive(fig, build) {
  const svg = fig.querySelector("svg"); let mode = null;
  const run = () => { const n = innerWidth < 640; if (n === mode) return; mode = n; while (svg.firstChild) svg.removeChild(svg.firstChild); build(svg, n); };
  run(); addEventListener("resize", run);
}
/** the 64 × 40 km toy world with a faint 10 km grid and a scale bar */
function worldPlot(svg, narrow) {
  const P = L.plot(svg, Object.assign({ xmin: 0, xmax: 64, ymin: 0, ymax: 40, equal: true, axes: false, ticks: "none" },
    narrow ? { w: 440, h: 300, pad: 12 } : { w: 760, h: 486, pad: 16 }));
  const g = P.unclipped();
  L.el("line", { x1: P.X(1.5), x2: P.X(11.5), y1: P.Y(1.4), y2: P.Y(1.4), stroke: C("--faint"), "stroke-width": 2 }, g);
  F.label(P, 6.5, 2.3, "10 km", C("--faint"), g, "middle").style.fontSize = "12px";
  return P;
}
const fmtKm = (km) => { const m = Math.abs(km) * 1000; return m >= 1000 ? F.n(km, 2) + " km" : m >= 10 ? Math.round(m) + " m" : m >= 0.01 ? (m).toFixed(2) + " m" : "< 1 cm"; };
const sgnStr = (v, d) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(d);

/* =====================================================================================
   1. Listening: satellites above the phone's horizon (a slice through the planet, to scale)
   ===================================================================================== */
L.onReady(() => {
  const fig = F.$("w-sky"); if (!fig) return;
  const RE = 6.371, R = 26.571, N = 8, PERIOD = 11.97;        // thousands of km; hours
  let phi = 1.2, t = 0, P = null, base, top, h;
  const sats = () => Array.from({ length: N }, (_, k) => { const a = 0.3 + k * 2 * Math.PI / N + 2 * Math.PI * t / PERIOD; return [R * Math.cos(a), R * Math.sin(a)]; });
  function draw() {
    if (!P) return;
    base.clear(); top.clear();
    const ink = C("--ink"), blue = C("--blue"), faint = C("--faint"), muted = C("--muted");
    circ(P, 0, 0, R, { stroke: C("--rule-strong"), "stroke-width": 1.25, "stroke-dasharray": "3 6" }, base);
    circ(P, 0, 0, RE, { fill: C("--sunken"), stroke: C("--rule-strong"), "stroke-width": 1.5 }, base);
    const n = [Math.cos(phi), Math.sin(phi)], p = [RE * n[0], RE * n[1]], tg = [-n[1], n[0]], HL = 9;
    P.line(p[0] - tg[0] * HL, p[1] - tg[1] * HL, p[0] + tg[0] * HL, p[1] + tg[1] * HL, { stroke: faint, "stroke-width": 1.25, "stroke-dasharray": "5 4" }, base);
    let vis = 0;
    const S = sats(), up = S.map((s) => (s[0] - p[0]) * n[0] + (s[1] - p[1]) * n[1] > 0);
    S.forEach((s, i) => { if (up[i]) { vis++; P.line(p[0], p[1], s[0], s[1], { stroke: blue, "stroke-width": 1.5, "stroke-opacity": 0.75 }, base); } });
    S.forEach((s, i) => P.dot(s[0], s[1], 7, up[i] ? { fill: blue, stroke: C("--surface"), "stroke-width": 2 } : { fill: C("--surface"), stroke: faint, "stroke-width": 2 }, base));
    dotS(P, p[0], p[1], 5, ink, base);
    // labels inside the Earth (no rays there), and at the end of the horizon line
    F.label(P, p[0] - n[0] * 3.0, p[1] - n[1] * 3.0 + 0.2, "phone", ink, top, "middle");
    F.val(P, p[0] - n[0] * 4.9, p[1] - n[1] * 4.9 + 0.2, vis + " in view", blue, top, "middle");
    const he = [p[0] + tg[0] * HL, p[1] + tg[1] * HL];
    F.label(P, he[0] + n[0] * 1.1, he[1] + n[1] * 1.1, "horizon", faint, top, "middle");
    F.label(P, 0, -R - 1.7, "orbit, 20,200 km up", muted, top, "middle");
    F.val(P, -27.5, 26.6, "t = " + t.toFixed(1) + " h", ink, top);
    h.place(p[0], p[1], ink);
    fig._v = { vis, t, phi, up };
  }
  responsive(fig, (svg) => {
    P = L.plot(svg, { xmin: -29, xmax: 29, ymin: -29.5, ymax: 28.5, w: 560, h: 560, pad: 10, grid: false, axes: false, ticks: "none", equal: true });
    base = P.layer(); top = P.unclipped();
    h = F.handle(P, C("--ink"), (x, y) => { phi = Math.atan2(y, x); draw(); return [RE * Math.cos(phi), RE * Math.sin(phi)]; }, "phone on the Earth's surface");
    draw();
  });
  const next = () => { t = (t + 0.08) % (2 * PERIOD); draw(); return true; };
  F.player({ play: "sky-play", reset: "sky-reset" }, next, () => { t = 0; draw(); }, 25);
  L.onTheme.push(() => draw());
  L.test("listening: dragging the phone and running time change which satellites are in view", () => {
    const v0 = fig._v.phi; press(h, "ArrowRight"); press(h, "ArrowRight");
    L.assert(fig._v.phi !== v0, "keyboard should move the phone");
    const counts = new Set(); for (let k = 0; k < 150; k++) { next(); counts.add(fig._v.vis); }
    L.assert([...counts].every((c) => c >= 3 && c <= 4), "with 8 satellites in the slice, 3 or 4 should be above the horizon");
    t = 0; phi = 1.2; draw(); return counts.size === 2;
  });
});

/* =====================================================================================
   2. Correlation: sliding the receiver's copy of the code along a signal buried in noise
   ===================================================================================== */
L.onReady(() => {
  const fig = F.$("w-code"); if (!fig) return;
  const N = 63, D = 23;
  // maximal-length sequence from a 6-bit shift register: its cyclic autocorrelation is 63 at zero shift and −1 elsewhere
  const code = (() => { let s = 1; const out = []; for (let i = 0; i < N; i++) { out.push(s & 1 ? 1 : -1); const fb = (s ^ (s >> 1)) & 1; s = (s >> 1) | (fb << 5); } return out; })();
  const rnd = F.rng(5), gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const noise = Array.from({ length: N }, () => 1.7 * gauss());
  const YR = 9.1, YC = 5.5, CH = 3.4, CMIN = -40, CMAX = 80;
  let amp = 1, lag = 8, P = null, lay, top, h, cancel = () => {};
  const visited = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  const rx = (n) => code[(n - D + N) % N] + amp * noise[n];
  const corr = (k) => { let s = 0; for (let n = 0; n < N; n++) s += rx(n) * code[(n - k + N) % N]; return s; };
  const cy = (c) => (F.clamp(c, CMIN, CMAX) - CMIN) / (CMAX - CMIN) * CH;
  const steps = (f, y0, sc) => { const pts = []; for (let n = 0; n < N; n++) { const v = y0 + sc * F.clamp(f(n), -4.2, 4.2); pts.push([n, v], [n + 1, v]); } return pts; };
  function draw() {
    if (!P) return;
    lay.clear(); top.clear();
    const ink = C("--ink"), red = C("--red"), muted = C("--muted"), faint = C("--faint");
    F.poly(P, steps(rx, YR, 0.4), { stroke: muted, "stroke-width": 1.5 }, lay);
    if (lag === D) F.poly(P, steps((n) => code[(n - D + N) % N], YR, 0.4), { stroke: red, "stroke-width": 2, "stroke-opacity": 0.55 }, lay);
    F.poly(P, steps((n) => code[(n - lag + N) % N], YC, 0.62), { stroke: red, "stroke-width": 2 }, lay);
    P.line(lag, YC - 1.05, lag, YC + 1.05, { stroke: red, "stroke-width": 1.5, "stroke-dasharray": "3 3" }, lay);
    // the match curve: one point per shift the reader has tried
    P.line(0, cy(0), N, cy(0), { stroke: C("--rule-strong"), "stroke-width": 1 }, lay);
    const ks = [...visited].sort((a, b) => a - b), pts = ks.map((k) => [k, cy(corr(k))]);
    for (let i = 1; i < ks.length; i++) if (ks[i] - ks[i - 1] === 1) F.poly(P, [pts[i - 1], pts[i]], { stroke: ink, "stroke-width": 1.75 }, lay);
    pts.forEach((p) => P.dot(p[0], p[1], 2.6, { fill: ink }, lay));
    const c = corr(lag);
    P.dot(lag, cy(c), 5.5, { fill: red, stroke: C("--surface"), "stroke-width": 2 }, lay);
    F.val(P, lag + (lag > 50 ? -1.2 : 1.2), cy(c) + 0.25, "match " + Math.round(c), red, top, lag > 50 ? "end" : "start");
    F.label(P, 0, YR + 2.15, "what the antenna hears", muted, top);
    F.label(P, 0, YC + 1.45, "receiver's copy of the code", red, top);
    F.val(P, N, YC + 1.45, "shift " + lag + " chips", red, top, "end");
    F.label(P, 0, CH + 0.45, "match at each shift tried", ink, top);
    h.place(lag, YC, red);
    fig._v = { lag, c, best: Math.max(...Array.from({ length: N }, (_, k) => corr(k))) };
  }
  const move = (x) => { lag = F.clamp(Math.round(x), 0, N - 1); visited.add(lag); draw(); return [lag, YC]; };
  responsive(fig, (svg, narrow) => {
    P = L.plot(svg, Object.assign({ xmin: 0, xmax: N, ymin: -0.5, ymax: 11.8, grid: false, axes: false, ticks: "none" }, narrow ? { w: 440, h: 380, pad: 12 } : { w: 760, h: 400, pad: 18 }));
    lay = P.layer(); top = P.unclipped();
    h = F.handle(P, C("--red"), (x) => move(x), "shift of the receiver's copy");
    draw();
  });
  fig._drag = move;
  F.$("code-sweep").addEventListener("click", () => {
    cancel(); let k0 = 0;
    cancel = F.tween(2600, (t) => { const k = Math.round(t * (N - 1)); for (let j = k0; j <= k; j++) visited.add(j); k0 = k; lag = k; draw(); },
      () => { let b = 0; for (let k = 1; k < N; k++) if (corr(k) > corr(b)) b = k; lag = b; draw(); });
  });
  F.seg("code-noise", (v) => { const a0 = amp, a1 = v === "noisy" ? 1 : 0; cancel(); cancel = F.tween(450, (t) => { amp = F.lerp(a0, a1, t); draw(); }); });
  L.onTheme.push(() => draw());
  L.test("correlation: the copy matches best at the true delay, even under noise", () => {
    move(D); const atD = fig._v.c;
    L.assert(Math.abs(atD - fig._v.best) < 1e-9, "the largest match should be at the true shift");
    move(10); const off = fig._v.c;
    F.$("code-noise")._pick("clean"); move(D); const clean = fig._v.c; move(30); const cleanOff = fig._v.c;
    F.$("code-noise")._pick("noisy"); move(8);
    return atD > off + 20 && Math.abs(clean - 63) < 1e-9 && Math.abs(cleanOff + 1) < 1e-9;
  });
});

/* =====================================================================================
   3. Time of flight: one travel time is a circle around the satellite (to scale)
   ===================================================================================== */
L.onReady(() => {
  const fig = F.$("w-tof"); if (!fig) return;
  const RE = 6.371, ALT = 20.2, S = RE + ALT, HORIZON = Math.sqrt(S * S - RE * RE);   // thousands of km
  let tms = 72, wave = null, cancel = () => {}, P = null, lay, top, h;
  function draw() {
    if (!P) return;
    lay.clear(); top.clear();
    const ink = C("--ink"), blue = C("--blue"), red = C("--red"), faint = C("--faint"), muted = C("--muted");
    const d = KM_PER_US * tms;                       // (km per µs) × ms = thousands of km
    circ(P, 0, 0, S, { stroke: C("--rule-strong"), "stroke-width": 1.25, "stroke-dasharray": "3 6" }, lay);
    circ(P, 0, 0, RE, { fill: C("--sunken"), stroke: C("--rule-strong"), "stroke-width": 1.5 }, lay);
    for (const sg of [1, -1]) { const a = Math.PI / 2 + sg * Math.acos(RE / S); P.line(0, S, RE * Math.cos(a), RE * Math.sin(a), { stroke: faint, "stroke-width": 1, "stroke-dasharray": "2 4" }, lay); }
    if (wave !== null) circ(P, 0, S, wave, { stroke: blue, "stroke-width": 2.5 }, lay);
    circ(P, 0, S, d, { stroke: blue, "stroke-width": 2.25, "stroke-dasharray": "8 6", "stroke-opacity": wave === null ? 1 : 0.35 }, lay);
    P.line(0, S, 0, S - d, { stroke: blue, "stroke-width": 1, "stroke-dasharray": "2 3" }, lay);
    let visible = 0;
    const y = (RE * RE - d * d + S * S) / (2 * S);
    if (Math.abs(y) <= RE) {
      const x = Math.sqrt(RE * RE - y * y), hidden = d > HORIZON;
      for (const sx of [x, -x]) P.dot(sx, y, 7, hidden ? { fill: C("--surface"), stroke: faint, "stroke-width": 2 } : { fill: red, stroke: C("--surface"), "stroke-width": 2 }, lay);
      if (!hidden) { visible = 2; F.label(P, -x - 1.0, y + 0.6, "possible positions", red, top, "end"); }
      else F.label(P, 0, -6.6, "meets the ground only out of the satellite's sight", muted, top, "middle");
    } else if (d < ALT) F.label(P, 0, -6.6, "too short to reach the ground", muted, top, "middle");
    dotS(P, 0, S, 8, blue, lay);
    F.label(P, 1.4, S + 0.2, "satellite", blue, top);
    F.label(P, -S * 0.5 - 0.8, S * 0.866, "orbit", muted, top, "end");
    F.val(P, 1.4, S - d - 1.6, "Δt = " + tms.toFixed(1) + " ms", blue, top);
    F.val(P, 1.4, S - d - 3.6, "d = " + Math.round(d * 1000).toLocaleString("en-US") + " km", blue, top);
    h.place(0, S - d, blue);
    fig._v = { visible, km: d * 1000 };
  }
  responsive(fig, (svg, narrow) => {
    P = L.plot(svg, Object.assign({ grid: false, axes: false, ticks: "none", equal: true }, narrow
      ? { xmin: -17, xmax: 17, ymin: -1.5, ymax: 29.5, w: 440, h: 410, pad: 8 } : { xmin: -31, xmax: 31, ymin: -8, ymax: 29.5, w: 760, h: 460, pad: 14 }));
    lay = P.layer(); top = P.unclipped();
    h = F.handle(P, C("--blue"), (x, y) => { const d = F.clamp(S - y, 16.5, 27.6); tms = d / KM_PER_US; cancel(); wave = null; draw(); return [0, S - d]; }, "edge of the distance circle");
    draw();
  });
  fig._set = (ms) => { tms = ms; draw(); };
  F.$("tof-send").addEventListener("click", () => {
    cancel(); const d = KM_PER_US * tms;
    cancel = F.tween(1600, (t) => { wave = t * d; draw(); }, () => { wave = null; draw(); });
  });
  L.onTheme.push(() => draw());
  L.test("time of flight: 67.38 ms is the 20,200 km overhead distance; 75 ms meets the ground twice; 88 ms is out of sight", () => {
    press(h, "ArrowUp"); const moved = fig._v.km;
    fig._set(67.38); const km = fig._v.km; fig._set(75); const two = fig._v.visible === 2; fig._set(88); const none = fig._v.visible === 0; fig._set(72);
    return Math.abs(km - 20200) < 5 && two && none && Math.abs(moved - 72 * KM_PER_US * 1000) > 100;
  });
});

/* =====================================================================================
   4. Timing error → range error on one logarithmic scale
   ===================================================================================== */
L.onReady(() => {
  const fig = F.$("w-ns"); if (!fig) return;
  const c = 299792458;
  let lx = -6, P = null, lay, top, h;                     // log10 of the timing error in seconds
  const T_LAB = ["0.1 ns", "1 ns", "10 ns", "100 ns", "1 µs", "10 µs", "100 µs", "1 ms"];
  const D_LAB = ["3 cm", "30 cm", "3 m", "30 m", "300 m", "3 km", "30 km", "300 km"];
  const fmtT = (s) => s < 1e-6 ? +(s * 1e9).toPrecision(2) + " ns" : s < 1e-3 ? +(s * 1e6).toPrecision(2) + " µs" : +(s * 1e3).toPrecision(2) + " ms";
  const fmtD = (m) => m < 1 ? Math.round(m * 100) + " cm" : m < 1000 ? +m.toPrecision(2) + " m" : +(m / 1000).toPrecision(2) + " km";
  function draw() {
    if (!P) return;
    lay.clear(); top.clear();
    const ink = C("--ink"), faint = C("--faint"), muted = C("--muted"), green = C("--green");
    const b0 = Math.log10(1 / c), b1 = Math.log10(10 / c);          // 1 m … 10 m of range
    L.el("rect", { x: P.X(b0), y: P.Y(2.45), width: P.X(b1) - P.X(b0), height: P.Y(1.55) - P.Y(2.45), fill: C("--green-bg"), stroke: green, "stroke-width": 1 }, lay);
    P.line(-10, 2, -3, 2, { stroke: C("--rule-strong"), "stroke-width": 2 }, lay);
    for (let k = 0; k < 8; k++) {
      const x = -10 + k;
      P.line(x, 1.8, x, 2.2, { stroke: faint, "stroke-width": 1.25 }, lay);
      if (Math.abs(x - lx) > 0.45) { P.text(x, 2.75, T_LAB[k], { "text-anchor": "middle" }, top); P.text(x, 1.05, D_LAB[k], { "text-anchor": "middle" }, top); }
    }
    F.label(P, -3, 3.55, "timing error", muted, top, "end");
    F.label(P, -3, 0.2, "range error", muted, top, "end");
    if (Math.abs(lx - (b0 + b1) / 2) > 1.1) F.label(P, (b0 + b1) / 2, 3.55, "a few metres", green, top, "middle");
    const s = Math.pow(10, lx);
    P.line(lx, 1.55, lx, 2.45, { stroke: ink, "stroke-width": 2 }, lay);
    F.val(P, lx, 2.85, fmtT(s), ink, top, "middle");
    F.val(P, lx, 0.95, fmtD(s * c), ink, top, "middle");
    h.place(lx, 2, ink);
    fig._v = { s, m: s * c };
  }
  responsive(fig, (svg, narrow) => {
    P = L.plot(svg, Object.assign({ xmin: -10.45, xmax: -2.55, ymin: -0.2, ymax: 4.0, grid: false, axes: false, ticks: "none" }, narrow ? { w: 440, h: 210, pad: 10 } : { w: 760, h: 220, pad: 12 }));
    lay = P.layer(); top = P.unclipped();
    h = F.handle(P, C("--ink"), (x) => { lx = F.clamp(x, -10, -3); draw(); return [lx, 2]; }, "timing error");
    draw();
  });
  L.onTheme.push(() => draw());
  L.test("timing to range: 1 ns is 30 cm and 1 µs is 300 m", () => {
    press(h, "ArrowLeft"); const moved = fig._v.s;
    lx = -9; draw(); const a = fig._v.m; lx = -6; draw(); const b = fig._v.m;
    return Math.abs(a - 0.2998) < 1e-3 && Math.abs(b - 299.79) < 0.1 && Math.abs(moved - 1e-6) > 1e-8;
  });
});

/* =====================================================================================
   5. Trilateration: one, two, three distances (perfect clocks)
   ===================================================================================== */
L.onReady(() => {
  const fig = F.$("w-tri"); if (!fig) return;
  const T = TX0.map((t) => t.slice()), phone = PHONE0.slice();
  const RANK = [0, 2, 1], PAIR = [0, 2];             // switch-on order A, C, B: with A and C both crossings are in view
  let n = 2, sc = [1, 0, 1], cancel = () => {}, P = null, lay, top, hs = [], hp;
  function solve3(ds) {
    const [[x1, y1], [x2, y2], [x3, y3]] = T, [d1, d2, d3] = ds;
    return linsolve([[2 * (x2 - x1), 2 * (y2 - y1)], [2 * (x3 - x1), 2 * (y3 - y1)]],
      [d1 * d1 - d2 * d2 + x2 * x2 - x1 * x1 + y2 * y2 - y1 * y1, d1 * d1 - d3 * d3 + x3 * x3 - x1 * x1 + y3 * y3 - y1 * y1]);
  }
  function draw() {
    if (!P) return;
    lay.clear(); top.clear();
    const ink = C("--ink"), red = C("--red"), faint = C("--faint");
    const ds = T.map((t) => dist(t, phone));
    T.forEach((t, i) => { if (sc[i] > 0.001) circ(P, t[0], t[1], ds[i] * sc[i], { stroke: C(TXC[i]), "stroke-width": 2.25, "stroke-opacity": Math.min(1, sc[i] * 1.5) }, lay); });
    const settled = sc.every((s, i) => Math.abs(s - (RANK[i] < n ? 1 : 0)) < 1e-6);
    let cands = [];
    if (settled && n === 2) cands = crossings(T[PAIR[0]], ds[PAIR[0]], T[PAIR[1]], ds[PAIR[1]]);
    if (settled && n === 3) { const p = solve3(ds); cands = p ? [p] : []; }
    cands.forEach((c) => P.dot(c[0], c[1], 17, { fill: "none", stroke: red, "stroke-width": 2.5 }, lay));
    if (settled && n === 1) F.label(P, T[0][0] + ds[0] * 0.72, T[0][1] + ds[0] * 0.69 + 1.2, "anywhere on this circle", C(TXC[0]), top, "middle");
    if (cands.length) {
      const c = cands.reduce((a, b) => (a[1] > b[1] ? a : b)), right = c[0] < 22;
      F.label(P, c[0] + (right ? 2.6 : -2.6), c[1] + 2.6, n === 2 ? "2 possible positions" : "1 position", red, top, right ? "start" : "end");
    }
    dotS(P, phone[0], phone[1], 5.5, ink, lay);
    F.label(P, phone[0] + 2.0, phone[1] + 1.4, "phone", ink, top);
    T.forEach((t, i) => {
      const on = RANK[i] < n, col = on ? C(TXC[i]) : faint;
      P.dot(t[0], t[1], 7, on ? { fill: col, stroke: C("--surface"), "stroke-width": 2 } : { fill: C("--surface"), stroke: col, "stroke-width": 2 }, lay);
      F.label(P, t[0], t[1] + 2.4, TXN[i], col, top, "middle");
      hs[i].place(t[0], t[1], col);
    });
    hp.place(phone[0], phone[1], ink);
    fig._v = { cands, ds };
  }
  const keep = (p, x, y) => { p[0] = F.clamp(x, 1, 63); p[1] = F.clamp(y, 1, 39); draw(); return [p[0], p[1]]; };
  responsive(fig, (svg, narrow) => {
    P = worldPlot(svg, narrow); lay = P.layer(); top = P.unclipped();
    hs = T.map((t, i) => F.handle(P, C(TXC[i]), (x, y) => keep(t, x, y), "transmitter " + TXN[i]));
    hp = F.handle(P, C("--ink"), (x, y) => keep(phone, x, y), "phone");
    draw();
  });
  n = +F.seg("tri-n", (v) => {
    n = +v; cancel(); const from = sc.slice(), to = [0, 1, 2].map((i) => (RANK[i] < n ? 1 : 0));
    cancel = F.tween(550, (t) => { sc = from.map((s, i) => F.lerp(s, to[i], t)); draw(); }, () => { sc = to; draw(); });
  });
  sc = [0, 1, 2].map((i) => (RANK[i] < n ? 1 : 0)); draw();
  L.onTheme.push(() => draw());
  L.test("trilateration: two circles give two candidates, three give the phone", () => {
    F.$("tri-n")._pick("2"); const c2 = fig._v.cands, ds = fig._v.ds;
    const okTwo = c2.length === 2 && c2.every((c) => Math.abs(dist(c, T[0]) - ds[0]) < 1e-6 && Math.abs(dist(c, T[2]) - ds[2]) < 1e-6);
    F.$("tri-n")._pick("3"); const one = fig._v.cands;
    press(hp, "ArrowLeft"); const moved = fig._v.cands;
    F.$("tri-n")._pick("2"); phone[0] = PHONE0[0]; phone[1] = PHONE0[1]; draw();
    return okTwo && one.length === 1 && dist(one[0], PHONE0) < 1e-6 && moved.length === 1 && dist(moved[0], phone) > 0.5;
  });
});

/* =====================================================================================
   6. Subtracting circle equations: straight lines through the crossings
   ===================================================================================== */
L.onReady(() => {
  const fig = F.$("w-lines"); if (!fig) return;
  const T = TX0, phone = PHONE0.slice();
  let P = null, lay, top, hp;
  /** the line 2(x_j − x_i)x + 2(y_j − y_i)y = d_i² − d_j² + |s_j|² − |s_i|², as a point and a direction */
  function radical(i, j, ds) {
    const [xi, yi] = T[i], [xj, yj] = T[j], a = 2 * (xj - xi), b = 2 * (yj - yi);
    const c = ds[i] * ds[i] - ds[j] * ds[j] + xj * xj + yj * yj - xi * xi - yi * yi, k = c / (a * a + b * b);
    return { p: [a * k, b * k], dir: [-b, a].map((v) => v / Math.hypot(a, b)), a, b, c };
  }
  /** clip the infinite line to the box [x0, x1] × [y0, y1] (Liang–Barsky) */
  function clip(l, x0, x1, y0, y1) {
    let t0 = -1e4, t1 = 1e4;
    for (const [p, q] of [[-l.dir[0], l.p[0] - x0], [l.dir[0], x1 - l.p[0]], [-l.dir[1], l.p[1] - y0], [l.dir[1], y1 - l.p[1]]]) {
      if (Math.abs(p) < 1e-12) { if (q < 0) return null; continue; }
      const r = q / p; if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r);
    }
    return t0 > t1 ? null : [[l.p[0] + t0 * l.dir[0], l.p[1] + t0 * l.dir[1]], [l.p[0] + t1 * l.dir[0], l.p[1] + t1 * l.dir[1]]];
  }
  function draw() {
    if (!P) return;
    lay.clear(); top.clear();
    const ink = C("--ink"), red = C("--red");
    const ds = T.map((t) => dist(t, phone));
    T.forEach((t, i) => circ(P, t[0], t[1], ds[i], { stroke: C(TXC[i]), "stroke-width": 1.75, "stroke-opacity": 0.55 }, lay));
    const lines = [[0, 1, "from A and B"], [0, 2, "from A and C"]].map(([i, j, s]) => {
      const l = radical(i, j, ds), seg = clip(l, P.xmin, P.xmax, P.ymin, P.ymax);
      if (seg) {
        P.line(seg[0][0], seg[0][1], seg[1][0], seg[1][1], { stroke: ink, "stroke-width": 2 }, lay);
        const inner = clip(l, 3, 61, 4, 37);
        if (inner) {
          const [lo, hi] = inner[0][1] < inner[1][1] ? inner : [inner[1], inner[0]], q = [F.lerp(lo[0], hi[0], 0.72), F.lerp(lo[1], hi[1], 0.72)];
          let nx = l.dir[1], ny = -l.dir[0]; if (ny > 0 || (Math.abs(ny) < 0.2 && nx < 0)) { nx = -nx; ny = -ny; }
          F.label(P, q[0] + nx * 1.6, q[1] + ny * 1.6 - 0.5, s, ink, top, nx < -0.3 ? "end" : "start");
        }
      }
      return l;
    });
    const sol = linsolve([[lines[0].a, lines[0].b], [lines[1].a, lines[1].b]], [lines[0].c, lines[1].c]);
    if (sol) {
      P.dot(sol[0], sol[1], 7, { fill: red, stroke: C("--surface"), "stroke-width": 2 }, lay);
      F.val(P, sol[0] + 2.2, sol[1] - 2.6, "(" + sol[0].toFixed(1) + ", " + sol[1].toFixed(1) + ")", red, top);
    }
    T.forEach((t, i) => { dotS(P, t[0], t[1], 7, C(TXC[i]), lay); F.label(P, t[0], t[1] + 2.4, TXN[i], C(TXC[i]), top, "middle"); });
    hp.place(phone[0], phone[1], ink);
    fig._v = { sol };
  }
  responsive(fig, (svg, narrow) => {
    P = worldPlot(svg, narrow); lay = P.layer(); top = P.unclipped();
    hp = F.handle(P, C("--ink"), (x, y) => { phone[0] = F.clamp(x, 2, 62); phone[1] = F.clamp(y, 2, 38); draw(); return phone.slice(); }, "phone");
    draw();
  });
  L.onTheme.push(() => draw());
  L.test("subtracting circle equations: the two straight lines cross at the phone", () => {
    const a = fig._v.sol; press(hp, "ArrowUp"); press(hp, "ArrowLeft"); const b = fig._v.sol;
    const ok = dist(a, PHONE0) < 1e-6 && dist(b, phone) < 1e-6 && dist(a, b) > 0.5;
    phone[0] = PHONE0[0]; phone[1] = PHONE0[1]; draw(); return ok;
  });
});

/* =====================================================================================
   7. The clock problem: every circle off by the same c·b
   ===================================================================================== */
L.onReady(() => {
  const fig = F.$("w-clock"); if (!fig) return;
  const T = TX0, phone = PHONE0;
  let b = 6, P = null, lay, top;
  function draw() {
    if (!P) return;
    lay.clear(); top.clear();
    const ink = C("--ink"), amber = C("--amber"), cb = KM_PER_US * b;
    T.forEach((t, i) => {
      const d = dist(t, phone);
      circ(P, t[0], t[1], d, { stroke: C(TXC[i]), "stroke-width": 1.25, "stroke-dasharray": "4 5", "stroke-opacity": 0.7 }, lay);
      circ(P, t[0], t[1], Math.max(0, d + cb), { stroke: C(TXC[i]), "stroke-width": 2.5, class: "pr" }, lay);
    });
    // the extra length c·b, drawn along the line from C through the phone
    const u = [(phone[0] - T[2][0]) / dist(T[2], phone), (phone[1] - T[2][1]) / dist(T[2], phone)];
    const e = [phone[0] + u[0] * cb, phone[1] + u[1] * cb];
    P.line(phone[0], phone[1], e[0], e[1], { stroke: amber, "stroke-width": 4, "stroke-linecap": "round" }, lay);
    F.val(P, Math.max(phone[0], e[0]) + 1.6, Math.max(phone[1], e[1]) + 1.4, "c·b = " + sgnStr(cb, 2) + " km", amber, top);
    dotS(P, phone[0], phone[1], 5.5, ink, lay);
    F.label(P, phone[0] - 1.6, phone[1] - 2.6, "phone", ink, top, "end");
    // name the two kinds of circle once, on A
    const a = -1.4, dB = dist(T[1], phone), px = T[1][0] + dB * Math.cos(a), py = T[1][1] + dB * Math.sin(a);
    F.label(P, 62.5, py - Math.max(0, cb) - 2.6, "pseudorange", C(TXC[1]), top, "end");
    F.label(P, 62.5, py - Math.min(0, cb) + 1.4, "true distance", C("--muted"), top, "end");
    T.forEach((t, i) => { dotS(P, t[0], t[1], 7, C(TXC[i]), lay); F.label(P, t[0], t[1] + 2.4, TXN[i], C(TXC[i]), top, "middle"); });
    fig._v = { radii: [...lay.querySelectorAll("circle.pr")].map((c) => +c.getAttribute("r")) };
  }
  responsive(fig, (svg, narrow) => { P = worldPlot(svg, narrow); lay = P.layer(); top = P.unclipped(); draw(); });
  L.slider(F.$("clk-b"), (v) => { b = v; draw(); }, (v) => sgnStr(v, 1) + " µs");
  L.onTheme.push(() => draw());
  /** how badly the best single point misses the circles when the clock is ignored */
  function bestMiss(bias) {
    const rho = T.map((t) => dist(t, phone) + KM_PER_US * bias);
    let u = [30, 25, 0]; for (let k = 0; k < 40; k++) { const n = gnStep(T, rho, u, KM_PER_US, true); if (n) u = n; }
    return Math.hypot(...T.map((t, i) => dist(t, [u[0], u[1]]) - rho[i]));
  }
  L.test("clock error: circles meet at b = 0, and no point fits all three at b = 6 µs", () => {
    F.fire(F.$("clk-b"), 0); const r0 = fig._v.radii; F.fire(F.$("clk-b"), 6); const r6 = fig._v.radii;
    const grew = r6.map((r, i) => r - r0[i]);
    return grew.every((g) => Math.abs(g - grew[0]) < 1e-6 && g > 1) && bestMiss(0) < 1e-6 && bestMiss(6) > 0.3;
  });
});

/* =====================================================================================
   8. Differences cancel the clock: crossings slide along fixed hyperbolas
   ===================================================================================== */
L.onReady(() => {
  const fig = F.$("w-hyper"); if (!fig) return;
  const T = TX0, phone = PHONE0, ds = T.map((t) => dist(t, phone));
  let b = 8, P = null, lay, top;
  /** the branch of points whose distances to T[i] and T[j] differ by ds[i] − ds[j]: traced by the circle crossings as the common error e varies */
  function branch(i, j) {
    const s1 = [], s2 = [];
    for (let e = -25; e <= 70; e += 0.05) { const c = crossings(T[i], ds[i] + e, T[j], ds[j] + e); if (c.length) { s1.push(c[0]); s2.push(c[1]); } }
    return s1.reverse().concat(s2);
  }
  const HAB = branch(0, 1), HAC = branch(0, 2);
  function draw() {
    if (!P) return;
    lay.clear(); top.clear();
    const ink = C("--ink"), red = C("--red"), muted = C("--muted"), cb = KM_PER_US * b;
    T.forEach((t, i) => circ(P, t[0], t[1], Math.max(0, ds[i] + cb), { stroke: C(TXC[i]), "stroke-width": 2, "stroke-opacity": 0.8 }, lay));
    F.poly(P, HAB, { stroke: muted, "stroke-width": 2.25 }, lay);
    F.poly(P, HAC, { stroke: muted, "stroke-width": 2.25 }, lay);
    F.label(P, 37.4, 3.4, "A−B fixed", muted, top);
    F.label(P, 61, 28.4, "A−C fixed", muted, top, "end");
    const xab = crossings(T[0], ds[0] + cb, T[1], ds[1] + cb), xac = crossings(T[0], ds[0] + cb, T[2], ds[2] + cb);
    [...xab, ...xac].forEach((p) => P.dot(p[0], p[1], 6, { fill: red, stroke: C("--surface"), "stroke-width": 2 }, lay));
    dotS(P, phone[0], phone[1], 5.5, ink, lay);
    F.label(P, phone[0] - 1.6, phone[1] + 1.6, "phone", ink, top, "end");
    T.forEach((t, i) => { dotS(P, t[0], t[1], 7, C(TXC[i]), lay); F.label(P, t[0], t[1] + 2.4, TXN[i], C(TXC[i]), top, "middle"); });
    fig._v = { xab, xac };
  }
  responsive(fig, (svg, narrow) => { P = worldPlot(svg, narrow); lay = P.layer(); top = P.unclipped(); draw(); });
  L.slider(F.$("hyp-b"), (v) => { b = v; draw(); }, (v) => sgnStr(v, 1) + " µs");
  L.onTheme.push(() => draw());
  L.test("differences: crossings keep |p−A| − |p−B| fixed whatever the clock error", () => {
    const k = ds[0] - ds[1], k2 = ds[0] - ds[2]; let ok = true, moved = 0, prev = null;
    for (const v of [-5, 4, 15]) {
      F.fire(F.$("hyp-b"), v);
      fig._v.xab.forEach((p) => { ok = ok && Math.abs(dist(p, T[0]) - dist(p, T[1]) - k) < 1e-6; });
      fig._v.xac.forEach((p) => { ok = ok && Math.abs(dist(p, T[0]) - dist(p, T[2]) - k2) < 1e-6; });
      if (prev && fig._v.xab.length) moved += dist(prev, fig._v.xab[0]); prev = fig._v.xab[0];
    }
    F.fire(F.$("hyp-b"), 8); return ok && moved > 1;
  });
});

/* =====================================================================================
   9. Linearising a distance: the change is almost exactly the part of the step along the line of sight
   ===================================================================================== */
L.onReady(() => {
  const fig = F.$("w-step"); if (!fig) return;
  const S = [4, 21], G = [22, 10];
  const d0 = dist(S, G), u = [(G[0] - S[0]) / d0, (G[1] - S[1]) / d0];
  let Q = [G[0] + 3, G[1] + 1.5], P = null, lay, top, h;
  function draw() {
    if (!P) return;
    lay.clear(); top.clear();
    const ink = C("--ink"), red = C("--red"), blue = C("--blue"), teal = C("--teal"), faint = C("--faint");
    const dp = [Q[0] - G[0], Q[1] - G[1]], lin = u[0] * dp[0] + u[1] * dp[1], tru = dist(S, Q) - d0;
    P.line(S[0], S[1], G[0] + u[0] * 14, G[1] + u[1] * 14, { stroke: faint, "stroke-width": 1.25, "stroke-dasharray": "5 4" }, lay);
    circ(P, S[0], S[1], d0, { stroke: faint, "stroke-width": 1.25 }, lay);
    circ(P, S[0], S[1], dist(S, Q), { stroke: ink, "stroke-width": 1.25, "stroke-dasharray": "2 4" }, lay);
    const foot = [G[0] + u[0] * lin, G[1] + u[1] * lin];
    P.line(Q[0], Q[1], foot[0], foot[1], { stroke: faint, "stroke-width": 1.25, "stroke-dasharray": "2 3" }, lay);
    P.line(G[0], G[1], foot[0], foot[1], { stroke: teal, "stroke-width": 5, "stroke-linecap": "round", "stroke-opacity": 0.85 }, lay);
    if (Math.hypot(...dp) > 0.6) P.arrow(G[0], G[1], Q[0], Q[1], ink, lay);
    dotS(P, S[0], S[1], 8, blue, lay); F.label(P, S[0] + 1.3, S[1] + 1.2, "satellite", blue, top);
    dotS(P, G[0], G[1], 6, red, lay); F.label(P, G[0] - 0.9, G[1] - 1.9, "guess", red, top, "end");
    F.label(P, S[0] + d0 * Math.cos(0.12) - 0.9, S[1] + d0 * Math.sin(0.12), "same distance as the guess", faint, top, "end");
    const right = Q[0] < 32, ax = Q[0] + (right ? 1.6 : -1.6), an = right ? "start" : "end";
    F.val(P, ax, Q[1] + 1.4, "true change " + sgnStr(tru, 2) + " km", ink, top, an);
    F.val(P, ax, Q[1] - 0.4, "u·Δp " + sgnStr(lin, 2) + " km", teal, top, an);
    h.place(Q[0], Q[1], ink);
    fig._v = { lin, tru };
  }
  responsive(fig, (svg, narrow) => {
    P = L.plot(svg, Object.assign({ xmin: 0, xmax: 44, ymin: 0, ymax: 26, equal: true, grid: false, axes: false, ticks: "none" }, narrow ? { w: 440, h: 280, pad: 10 } : { w: 760, h: 450, pad: 14 }));
    lay = P.layer(); top = P.unclipped();
    h = F.handle(P, C("--ink"), (x, y) => {
      let dx = x - G[0], dy = y - G[1]; const r = Math.hypot(dx, dy); if (r > 11) { dx *= 11 / r; dy *= 11 / r; }
      Q = [F.clamp(G[0] + dx, 1, 43), F.clamp(G[1] + dy, 1, 25)]; draw(); return Q.slice(); }, "end of the step");
    draw();
  });
  fig._set = (q) => { Q = q; draw(); };
  L.onTheme.push(() => draw());
  L.test("linearisation: small and sideways steps are predicted well, the error grows with the square of the step", () => {
    press(h, "ArrowRight"); const moved = fig._v.tru;
    const side = [-u[1], u[0]];
    fig._set([G[0] + side[0] * 1, G[1] + side[1] * 1]); const e1 = Math.abs(fig._v.tru - fig._v.lin);
    fig._set([G[0] + side[0] * 2, G[1] + side[1] * 2]); const e2 = Math.abs(fig._v.tru - fig._v.lin);
    fig._set([G[0] + u[0] * 6, G[1] + u[1] * 6]); const along = Math.abs(fig._v.tru - fig._v.lin);
    fig._set([G[0] + 3, G[1] + 1.5]);
    return Math.abs(e2 / e1 - 4) < 0.2 && along < 1e-9 && isFinite(moved);
  });
});

/* =====================================================================================
   10. Solving for position and clock together: Gauss–Newton, step by step
   ===================================================================================== */
L.onReady(() => {
  const fig = F.$("w-solve"); if (!fig) return;
  const T = TX0.map((t) => t.slice()), phone = PHONE0.slice();
  let bTrue = 10, hist, shown, cancel = () => {}, P = null, lay, top, hs = [], hp, player = null;
  const rhos = () => T.map((t) => dist(t, phone) + KM_PER_US * bTrue);
  const converged = () => hist.length > 1 && dist(hist.at(-1), hist.at(-2)) < 1e-7;
  function reset() {
    cancel(); if (player) player.stop();
    hist = [[(T[0][0] + T[1][0] + T[2][0]) / 3, (T[0][1] + T[1][1] + T[2][1]) / 3, 0]]; shown = hist[0].slice(); draw();
  }
  function next() {
    if (converged() || hist.length > 10) return false;
    const n = gnStep(T, rhos(), hist.at(-1)); if (!n) return false;
    hist.push(n); const from = shown.slice(); cancel();
    cancel = F.tween(550, (t) => { shown = from.map((v, i) => F.lerp(v, n[i], t)); draw(); });
    return !converged();
  }
  function draw() {
    if (!P) return;
    lay.clear(); top.clear();
    const ink = C("--ink"), red = C("--red"), rho = rhos(), cb = KM_PER_US * shown[2];
    T.forEach((t, i) => circ(P, t[0], t[1], Math.max(0, rho[i] - cb), { stroke: C(TXC[i]), "stroke-width": 2.25 }, lay));
    if (hist.length > 1) {
      F.poly(P, hist.slice(0, -1).concat([shown]), { stroke: red, "stroke-width": 1.5, "stroke-dasharray": "4 4", "stroke-opacity": 0.7 }, lay);
      hist.slice(0, -1).forEach((g) => P.dot(g[0], g[1], 3.5, { fill: red, "fill-opacity": 0.5 }, lay));
    }
    dotS(P, phone[0], phone[1], 5.5, ink, lay);
    F.label(P, phone[0] + 1.8, phone[1] - 2.4, "phone", ink, top);
    const X = P.X(shown[0]), Y = P.Y(shown[1]), k = 8;
    L.el("path", { d: `M${X - k},${Y - k}L${X + k},${Y + k}M${X - k},${Y + k}L${X + k},${Y - k}`, stroke: red, "stroke-width": 3.5, "stroke-linecap": "round" }, lay);
    const err = dist(shown, phone), stepN = hist.length - 1;
    F.val(P, shown[0] - 1.8, shown[1] + 3.6, "step " + stepN + ": clock " + F.n(shown[2], 2) + " µs", red, top, "end");
    F.val(P, shown[0] - 1.8, shown[1] + 1.6, "off by " + fmtKm(err), red, top, "end");
    T.forEach((t, i) => { dotS(P, t[0], t[1], 7, C(TXC[i]), lay); F.label(P, t[0], t[1] + 2.4, TXN[i], C(TXC[i]), top, "middle"); hs[i].place(t[0], t[1], C(TXC[i])); });
    hp.place(phone[0], phone[1], ink);
    fig._v = { hist, err };
  }
  const keep = (p, x, y) => { p[0] = F.clamp(x, 1, 63); p[1] = F.clamp(y, 1, 39); reset(); return [p[0], p[1]]; };
  responsive(fig, (svg, narrow) => {
    P = worldPlot(svg, narrow); lay = P.layer(); top = P.unclipped();
    hs = T.map((t, i) => F.handle(P, C(TXC[i]), (x, y) => keep(t, x, y), "transmitter " + TXN[i]));
    hp = F.handle(P, C("--ink"), (x, y) => keep(phone, x, y), "phone");
    if (hist) draw();
  });
  player = F.player({ play: "sol-play", step: "sol-step", reset: "sol-reset" }, next, reset, 1.4);
  L.slider(F.$("sol-b"), (v) => { bTrue = v; reset(); }, (v) => sgnStr(v, 1) + " µs");
  L.onTheme.push(() => draw());
  L.test("solver: Step recovers position and a 10 µs clock error in at most 6 steps", () => {
    F.fire(F.$("sol-b"), 10);
    let k = 0; while (!converged() && k < 10) { F.$("sol-step").click(); k++; }
    const last = hist.at(-1), ok = k <= 6 && dist(last, phone) < 1e-6 && Math.abs(last[2] - 10) < 1e-6 && fig._v.err < 1e-6;
    F.$("sol-reset").click(); return ok && hist.length === 1;
  });
});

/* =====================================================================================
   11. Two uncertain distances: the overlap stretches as the crossing angle closes
   ===================================================================================== */
L.onReady(() => {
  const fig = F.$("w-cross"); if (!fig) return;
  const RAD = 18, SIG = 1, angA = 200 * Math.PI / 180;
  let angB = 232 * Math.PI / 180, P = null, lay, top, h;
  const pol = (a) => [RAD * Math.cos(a), RAD * Math.sin(a)];
  function draw() {
    if (!P) return;
    lay.clear(); top.clear();
    const ink = C("--ink"), red = C("--red"), k = P.X(1) - P.X(0);
    const A = pol(angA), B = pol(angB), uA = [-A[0] / RAD, -A[1] / RAD], uB = [-B[0] / RAD, -B[1] / RAD];
    [[A, "--blue"], [B, "--purple"]].forEach(([s, col]) => {
      circ(P, s[0], s[1], RAD, { stroke: C(col), "stroke-width": 2 * SIG * k, "stroke-opacity": 0.2 }, lay);
      circ(P, s[0], s[1], RAD, { stroke: C(col), "stroke-width": 1.25, "stroke-opacity": 0.8 }, lay);
    });
    const det = uA[0] * uB[1] - uA[1] * uB[0];
    const V = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => Math.abs(det) < 1e-6 ? [0, 0]
      : [(a * SIG * uB[1] - uA[1] * b * SIG) / det, (uA[0] * b * SIG - a * SIG * uB[0]) / det]);
    L.el("path", { d: F.path(P, V, true), fill: red, "fill-opacity": 0.18, stroke: red, "stroke-width": 2, "stroke-linejoin": "round" }, lay);
    const theta = Math.acos(Math.min(1, Math.abs(uA[0] * uB[0] + uA[1] * uB[1]))) * 180 / Math.PI;
    const diag = Math.abs(det) < 1e-6 ? Infinity : Math.max(dist(V[0], V[2]), dist(V[1], V[3]));
    const far = dist(V[0], V[2]) > dist(V[1], V[3]) ? V[0] : V[1];
    const fe = far[1] < 0 ? [-far[0], -far[1]] : far;                    // the end of the patch in the upper half
    const lp = [F.clamp(fe[0], -36, 24), F.clamp(fe[1], -15, 17)];
    F.val(P, lp[0] + (lp[0] > 14 ? -1.2 : 1.2), lp[1] + 1.0, "patch " + (diag > 60 ? "> 60" : diag.toFixed(1)) + " km long", red, top, lp[0] > 14 ? "end" : "start");
    dotS(P, 0, 0, 4.5, ink, lay);
    F.val(P, 2.2, -2.4, "crossing angle " + Math.round(theta) + "°", ink, top);
    dotS(P, A[0], A[1], 7, C("--blue"), lay); F.label(P, A[0] * 1.2, A[1] * 1.2 - 0.6, "A", C("--blue"), top, "middle");
    dotS(P, B[0], B[1], 7, C("--purple"), lay); F.label(P, B[0] * 1.2, B[1] * 1.2 - 0.6, "B", C("--purple"), top, "middle");
    h.place(B[0], B[1], C("--purple"));
    fig._v = { theta, diag };
  }
  responsive(fig, (svg, narrow) => {
    P = L.plot(svg, Object.assign({ xmin: -38, xmax: 26, ymin: -21, ymax: 19, equal: true, grid: false, axes: false, ticks: "none" }, narrow ? { w: 440, h: 300, pad: 10 } : { w: 760, h: 470, pad: 14 }));
    lay = P.layer(); top = P.unclipped();
    h = F.handle(P, C("--purple"), (x, y) => { angB = Math.atan2(y, x); draw(); return pol(angB); }, "transmitter B");
    draw();
  });
  fig._set = (deg) => { angB = deg * Math.PI / 180; draw(); };
  L.onTheme.push(() => draw());
  L.test("crossing angle: a wide angle gives a compact patch, a shallow one a long sliver", () => {
    press(h, "ArrowUp"); const moved = fig._v.theta;
    fig._set(110); const wide = fig._v; fig._set(212); const shallow = fig._v; fig._set(232);
    return Math.abs(wide.theta - 90) < 1e-6 && Math.abs(wide.diag - 2 * Math.SQRT2) < 1e-6 && shallow.diag > 5 * wide.diag && isFinite(moved);
  });
});

/* =====================================================================================
   12. Dilution of precision: 300 noisy fixes for spread-out and clustered transmitters
   ===================================================================================== */
L.onReady(() => {
  const fig = F.$("w-dop"); if (!fig) return;
  const PRE = { spread: [[100, 40], [215, 38], [335, 42], [40, 36]], cluster: [[50, 40], [70, 34], [90, 42], [110, 37]] };   // [degrees, km]
  const polar = ([deg, r]) => [r * Math.cos(deg * Math.PI / 180), r * Math.sin(deg * Math.PI / 180)];
  const T = PRE.spread.map(polar), SIGMA = 3, NS = 300, ERR = 30;
  let seed = 7, pts = [], Q = null, A = null, B, aL, aT, bL, bT, hs = [], cancel = () => {};
  /** Q = (HᵀH)⁻¹ for rows (u_x, u_y, 1): the clock column in distance units */
  function Qmat() {
    const N = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    T.forEach((t) => { const d = Math.hypot(...t), row = [-t[0] / d, -t[1] / d, 1]; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) N[a][b] += row[a] * row[b]; });
    const cols = [0, 1, 2].map((j) => linsolve(N, [0, 1, 2].map((i) => +(i === j))));
    return cols.some((c) => !c) ? null : [0, 1, 2].map((i) => cols.map((c) => c[i]));
  }
  /** fixes from noisy ranges: transmitters at km positions, true phone at the origin, true clock error 0; results in metres */
  function simulate() {
    const r = F.rng(seed), gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
    const S = T.map((t) => [t[0] * 1000, t[1] * 1000]), out = [];
    for (let k = 0; k < NS; k++) {
      const rho = S.map((s) => Math.hypot(...s) + SIGMA * gauss());
      let u = [0, 0, 0]; for (let it = 0; it < 3; it++) { const n = gnStep(S, rho, u, 1); if (n) u = n; }
      out.push([u[0], u[1]]);
    }
    return out;
  }
  function draw() {
    if (!A) return;
    aL.clear(); aT.clear(); bL.clear(); bT.clear();
    const ink = C("--ink"), red = C("--red"), muted = C("--muted");
    T.forEach((t, i) => A.line(0, 0, t[0], t[1], { stroke: C(TXC[i]), "stroke-width": 1.5, "stroke-dasharray": "4 4" }, aL));
    dotS(A, 0, 0, 6, ink, aL); F.label(A, 3, -6, "phone", ink, aT);
    T.forEach((t, i) => { dotS(A, t[0], t[1], 7, C(TXC[i]), aL); const r = Math.hypot(...t);
      F.label(A, t[0] * (1 + 6 / r), t[1] * (1 + 6 / r) - 1.5, TXN[i], C(TXC[i]), aT, "middle"); hs[i].place(t[0], t[1], C(TXC[i])); });
    let outside = 0;
    pts.forEach(([x, y]) => { if (Math.abs(x) > ERR || Math.abs(y) > ERR) outside++; B.dot(x, y, 2.4, { fill: red, "fill-opacity": 0.5 }, bL); });
    const hd = Q ? Math.sqrt(Q[0][0] + Q[1][1]) : Infinity;
    if (Q) {   // 95% ellipse of the position covariance σ²·Q[0:2, 0:2]
      const a = Q[0][0], b = Q[0][1], d = Q[1][1], tr = (a + d) / 2, det = Math.sqrt(Math.max(0, ((a - d) / 2) ** 2 + b * b));
      const l1 = tr + det, l2 = Math.max(0, tr - det), ang = Math.atan2(l1 - a, b || 1e-12), k = 2.4477 * SIGMA, sc = B.X(1) - B.X(0);
      L.el("ellipse", { cx: B.X(0), cy: B.Y(0), rx: k * Math.sqrt(l1) * sc, ry: k * Math.sqrt(l2) * sc, transform: `rotate(${-ang * 180 / Math.PI} ${B.X(0)} ${B.Y(0)})`, fill: "none", stroke: ink, "stroke-width": 1.75 }, bL);
    }
    B.dot(0, 0, 4, { fill: ink }, bL);
    const rms = Math.sqrt(pts.reduce((s, [x, y]) => s + x * x + y * y, 0) / Math.max(1, pts.length));
    F.label(B, -28.5, 26.2, "position errors, 10 m grid", muted, bT);
    F.val(B, -28.5, 21.8, "HDOP " + (isFinite(hd) ? hd.toFixed(2) : "∞"), ink, bT);
    F.val(B, -28.5, 17.8, "RMS error " + rms.toFixed(1) + " m", red, bT);
    if (outside) F.val(B, 28.5, -28, outside + " fixes off the edge", red, bT, "end");
    fig._v = { hd, rms };
  }
  function recompute() { Q = Qmat(); pts = Q ? simulate() : []; draw(); }
  responsive(fig, (svg, narrow) => {
    const W = narrow ? 400 : 380, H = narrow ? 390 : 400;
    svg.setAttribute("viewBox", narrow ? "0 0 400 780" : "0 0 760 400");
    const left = L.el("svg", { x: 0, y: 0, width: W, height: H }, svg), right = L.el("svg", narrow ? { x: 0, y: 390, width: W, height: H } : { x: 380, y: 0, width: W, height: H }, svg);
    A = L.plot(left, { xmin: -50, xmax: 50, ymin: -50, ymax: 50, w: W, h: H, pad: 16, equal: true, grid: false, axes: false, ticks: "none" });
    B = L.plot(right, { xmin: -ERR, xmax: ERR, ymin: -ERR, ymax: ERR, w: W, h: H, pad: 16, equal: true, ticks: "none" });
    L.el("rect", { x: B.X(-ERR), y: B.Y(ERR), width: B.X(ERR) - B.X(-ERR), height: B.Y(-ERR) - B.Y(ERR), fill: "none", stroke: C("--rule-strong") }, right);
    aL = A.layer(); aT = A.unclipped(); bL = B.layer(); bT = B.unclipped();
    hs = T.map((t, i) => F.handle(A, C(TXC[i]), (x, y) => { const r = Math.hypot(x, y), s = r < 8 ? 8 / Math.max(r, 1e-6) : 1;
      t[0] = F.clamp(x * s, -46, 46); t[1] = F.clamp(y * s, -46, 46); recompute(); return [t[0], t[1]]; }, "transmitter " + TXN[i]));
    if (Q) draw();
  });
  F.seg("dop-mode", (v) => {
    cancel(); const from = T.map((t) => [Math.atan2(t[1], t[0]) * 180 / Math.PI, Math.hypot(...t)]), to = PRE[v];
    cancel = F.tween(700, (s) => { T.forEach((t, i) => { let da = to[i][0] - from[i][0]; da = ((da + 540) % 360) - 180;
      const p = polar([from[i][0] + da * s, F.lerp(from[i][1], to[i][1], s)]); t[0] = p[0]; t[1] = p[1]; }); recompute(); });
  });
  F.$("dop-noise").addEventListener("click", () => { seed++; recompute(); });
  recompute();
  L.onTheme.push(() => draw());
  L.test("DOP: clustered geometry amplifies noise, and the simulation agrees with HDOP·σ", () => {
    F.$("dop-mode")._pick("spread"); const hs0 = fig._v.hd, rs = fig._v.rms, agree = Math.abs(rs / (hs0 * SIGMA) - 1) < 0.2;
    F.$("dop-mode")._pick("cluster"); const hc = fig._v.hd, rc = fig._v.rms;
    F.$("dop-mode")._pick("spread");
    return agree && hc > 4 * hs0 && rc > 4 * rs;
  });
});

/* =====================================================================================
   13. Relativity: clock rate in orbit vs altitude, computed from the two formulas
   ===================================================================================== */
L.onReady(() => {
  const fig = F.$("w-rel"); if (!fig) return;
  const GM = 3.986004418e14, RE = 6.371e6, c = 299792458, DAY_US = 86400e6;
  const gr = (km) => GM * (1 / RE - 1 / (RE + km * 1e3)) / (c * c) * DAY_US;   // µs/day gained (weaker gravity)
  const sr = (km) => -GM / (RE + km * 1e3) / (2 * c * c) * DAY_US;             // µs/day lost (speed of a circular orbit)
  const net = (km) => gr(km) + sr(km);
  let alt = 20200, P = null, lay, top, h;
  function draw() {
    if (!P) return;
    lay.clear(); top.clear();
    const ink = C("--ink"), amber = C("--amber"), muted = C("--muted"), faint = C("--faint");
    const k = (f) => (x) => f(x * 1000), x = alt / 1000;
    [[0.4, "ISS"], [20.2, "GPS"], [35.786, "geostationary"]].forEach(([rx, s]) => {
      P.line(rx, -36, rx, 62, { stroke: faint, "stroke-width": 1, "stroke-dasharray": "2 4" }, lay);
      F.label(P, rx + (rx > 30 ? -0.5 : 0.5), rx < 1 ? 56.5 : -33, s, faint, top, rx > 30 ? "end" : "start").style.fontSize = "12.5px";
    });
    P.fn(k(gr), { stroke: muted, "stroke-width": 2 }, lay);
    P.fn(k(sr), { stroke: muted, "stroke-width": 2, "stroke-dasharray": "7 5" }, lay);
    P.fn(k(net), { stroke: amber, "stroke-width": 3 }, lay);
    const lx = x >= 19 && x <= 38 ? 10 : 30;                                               // keep curve names away from the live values
    F.label(P, lx, gr(lx * 1000) + 6, "gravity: runs fast", muted, top, "middle");
    F.label(P, lx, sr(lx * 1000) - 4.8, "speed: runs slow", muted, top, "middle");
    F.label(P, lx, net(lx * 1000) - 5, "net", amber, top, "middle");
    P.dot(3.186, 0, 3.5, { fill: muted }, lay);
    P.line(x, -36, x, 62, { stroke: ink, "stroke-width": 1, "stroke-opacity": 0.5 }, lay);
    const side = x > 30 ? -1 : 1, an = side > 0 ? "start" : "end", ox = 1.0 * side;
    dotS(P, x, gr(alt), 5, muted, lay); F.val(P, x + ox, gr(alt) + 1.5, sgnStr(gr(alt), 1), muted, top, an);
    dotS(P, x, sr(alt), 5, muted, lay); F.val(P, x + ox, sr(alt) - 4, sgnStr(sr(alt), 1), muted, top, an);
    const n = net(alt);
    F.val(P, x + ox * 1.6, n - 5.5, sgnStr(n, 1) + " µs/day", amber, top, an);
    F.val(P, x + ox * 1.6, n - 9.5, "≈ " + (Math.abs(n) * 1e-6 * c / 1000).toFixed(1) + " km/day", amber, top, an);
    h.place(x, n, amber);
    fig._v = { net: n };
  }
  responsive(fig, (svg, narrow) => {
    const W = narrow ? 440 : 760, H = narrow ? 360 : 420, pad = narrow ? 40 : 46;
    P = L.plot(svg, { xmin: 0, xmax: 41, ymin: -36, ymax: 62, w: W, h: H, pad, ticks: "edge" });
    const U = P.unclipped();
    L.el("text", { x: W - pad, y: H - 8, "text-anchor": "end", class: "svg-tick" }, U).textContent = "orbit altitude (thousand km)";
    L.el("text", { x: pad + 4, y: pad - 12, class: "svg-tick" }, U).textContent = "clock gain vs ground (µs per day)";
    lay = P.layer(); top = P.unclipped();
    h = F.handle(P, C("--amber"), (xx) => { alt = F.clamp(xx, 0.2, 40.5) * 1000; draw(); return [alt / 1000, net(alt)]; }, "orbit altitude");
    draw();
  });
  fig._set = (km) => { alt = km; draw(); };
  L.onTheme.push(() => draw());
  L.test("relativity: GPS ≈ +45.7 − 7.2 = +38.5 µs/day; the effects cancel near 3,190 km; ISS runs slow", () => {
    press(h, "ArrowLeft"); const moved = fig._v.net;
    fig._set(20200); const g = fig._v.net; fig._set(400); const iss = fig._v.net; fig._set(20200);
    let lo = 200, hi = 20000; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (net(m) < 0) lo = m; else hi = m; }
    return Math.abs(g - 38.5) < 0.15 && iss < 0 && Math.abs(gr(20200) - 45.7) < 0.1 && Math.abs(sr(20200) + 7.2) < 0.1 && Math.abs(lo - 3186) < 20 && Math.abs(moved - g) > 0.1;
  });
});

/* =====================================================================================
   14. Multipath in a street: a reflection is always a detour
   ===================================================================================== */
L.onReady(() => {
  const fig = F.$("w-mp"); if (!fig) return;
  const WALL = 20, HL = 18, HR = 45, YP = 1.5, SKY = 40;   // street from x = 0 to 20 m; building heights (illustrative)
  let xp = 8, el = 40 * Math.PI / 180, P = null, lay, top, hp, hs;
  function geom() {
    const t = Math.tan(el), co = Math.cos(el);
    const yDirect = YP + xp * t, blocked = yDirect < HL;                              // height of the line of sight at the left building's wall
    const yw = YP + (WALL - xp) * t, onWall = yw < HR, yRefl = yw + WALL * t;          // reflection point, and that path's height at x = 0
    const refl = onWall && yRefl >= HL, extra = 2 * (WALL - xp) * co;
    return { yDirect, blocked, yw, refl, extra };
  }
  function draw() {
    if (!P) return;
    lay.clear(); top.clear();
    const ink = C("--ink"), blue = C("--blue"), red = C("--red"), faint = C("--faint");
    const g = geom(), dir = [-Math.cos(el), Math.sin(el)], far = 90;
    L.el("rect", { x: P.X(-14), y: P.Y(HL), width: P.X(0) - P.X(-14), height: P.Y(0) - P.Y(HL), fill: C("--sunken"), stroke: C("--rule-strong") }, lay);
    L.el("rect", { x: P.X(WALL), y: P.Y(HR), width: P.X(WALL + 14) - P.X(WALL), height: P.Y(0) - P.Y(HR), fill: C("--sunken"), stroke: C("--rule-strong") }, lay);
    P.line(-46, 0, 50, 0, { stroke: C("--rule-strong"), "stroke-width": 2 }, lay);
    const sat = [xp + dir[0] * SKY, YP + dir[1] * SKY];
    // direct path: from far away along the satellite's direction to the phone, unless the left building is in the way
    if (g.blocked) {
      const hit = [0, g.yDirect];
      P.line(xp + dir[0] * far, YP + dir[1] * far, hit[0], hit[1], { stroke: blue, "stroke-width": 2 }, lay);
      P.line(hit[0], hit[1], xp, YP, { stroke: blue, "stroke-width": 1.25, "stroke-dasharray": "3 4", "stroke-opacity": 0.6 }, lay);
      F.label(P, -1.5, g.yDirect - 4.5, "blocked", blue, top, "end");
    } else P.line(xp + dir[0] * far, YP + dir[1] * far, xp, YP, { stroke: blue, "stroke-width": 2.25 }, lay);
    if (g.refl) {
      const W = [WALL, g.yw], src = [W[0] + dir[0] * far, W[1] + dir[1] * far];
      P.line(src[0], src[1], W[0], W[1], { stroke: red, "stroke-width": 2.25 }, lay);
      P.line(W[0], W[1], xp, YP, { stroke: red, "stroke-width": 2.25 }, lay);
      dotS(P, W[0], W[1], 4, red, lay);
      F.val(P, W[0] + 1.2, W[1] - 0.6, "+" + g.extra.toFixed(1) + " m", red, top);
      F.label(P, W[0] + dir[0] * 22 + 1.4, W[1] + dir[1] * 22 + 1.2, "reflection", red, top);
    }
    dotS(P, sat[0], sat[1], 8, blue, lay); F.label(P, sat[0] + 1.8, sat[1] + 6.6, "to the satellite", blue, top);
    dotS(P, xp, YP, 5.5, ink, lay); F.label(P, xp, -3.4, "phone", ink, top, "middle");
    F.val(P, sat[0] + 2.2, sat[1] + 3.2, "elevation " + Math.round(el * 180 / Math.PI) + "°", faint, top);
    hp.place(xp, YP, ink); hs.place(sat[0], sat[1], blue);
    fig._v = g;
  }
  responsive(fig, (svg, narrow) => {
    P = L.plot(svg, Object.assign({ xmin: -40, xmax: 46, ymin: -5, ymax: 48, equal: true, grid: false, axes: false, ticks: "none" }, narrow ? { w: 440, h: 290, pad: 8 } : { w: 760, h: 480, pad: 12 }));
    lay = P.layer(); top = P.unclipped();
    hs = F.handle(P, C("--blue"), (x, y) => { el = F.clamp(Math.atan2(y - YP, xp - x), 12 * Math.PI / 180, 80 * Math.PI / 180); draw();
      return [xp - Math.cos(el) * SKY, YP + Math.sin(el) * SKY]; }, "direction of the satellite");
    hp = F.handle(P, C("--ink"), (x) => { xp = F.clamp(x, 1, WALL - 1); draw(); return [xp, YP]; }, "phone in the street");
    draw();
  });
  fig._set = (x, deg) => { xp = x; el = deg * Math.PI / 180; draw(); };
  L.onTheme.push(() => draw());
  L.test("multipath: the reflected path is longer by 2·(distance to wall)·cos(elevation)", () => {
    press(hp, "ArrowRight"); const moved = fig._v.extra;
    fig._set(8, 40); const a = fig._v; fig._set(18, 70); const b = fig._v; fig._set(8, 40);
    return a.blocked && a.refl && Math.abs(a.extra - 2 * 12 * Math.cos(40 * Math.PI / 180)) < 1e-9 && !b.blocked && b.extra > 0 && Math.abs(moved - a.extra) > 0.1;
  });
});
