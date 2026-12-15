/* Explain Like a Professor lesson runtime: navigation, math, step-by-step derivations, plotting helpers, self-tests.
   Load AFTER KaTeX (optional) and BEFORE the lesson's own widget code. Exposes window.L. */
(function () {
  "use strict";
  const L = (window.L = {});
  const errBox = () => document.getElementById("__errors");
  L.errors = [];
  const logErr = (msg) => { L.errors.push(String(msg)); const b = errBox(); if (b) b.textContent = JSON.stringify(L.errors); };
  window.addEventListener("error", (e) => logErr(e.message + " @" + (e.filename || "") + ":" + (e.lineno || "")));
  window.addEventListener("unhandledrejection", (e) => logErr("promise: " + (e.reason && e.reason.message || e.reason)));

  /* ---------- theme ---------- */
  const store = { get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
                  set(k, v) { try { localStorage.setItem(k, v); } catch (_) {} } };
  const saved = store.get("elap-theme");
  if (saved) document.documentElement.dataset.theme = saved;
  L.css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  L.onTheme = [];
  function toggleTheme() {
    const cur = document.documentElement.dataset.theme ||
      (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next; store.set("elap-theme", next);
    L.onTheme.forEach((f) => f());
  }

  /* ---------- math ---------- */
  function renderMath() {
    if (!window.renderMathInElement) { logErr("KaTeX not loaded (offline? see README of the lesson)"); return; }
    renderMathInElement(document.body, {
      delimiters: [{ left: "$$", right: "$$", display: true }, { left: "\\[", right: "\\]", display: true },
                   { left: "$", right: "$", display: false }, { left: "\\(", right: "\\)", display: false }],
      throwOnError: false, ignoredClasses: ["no-math"],
    });
    document.querySelectorAll(".katex-error").forEach((el) => logErr("KaTeX error: " + el.title));
  }
  /** Render a TeX string into an element (for dynamic readouts). */
  L.tex = (el, src, display = false) => {
    if (window.katex) katex.render(src, el, { throwOnError: false, displayMode: display });
    else el.textContent = src;
  };

  /* ---------- table of contents + scrollspy + progress ---------- */
  function buildToc() {
    const nav = document.querySelector("nav.toc"); if (!nav) return;
    const list = nav.querySelector("ol");
    const heads = [...document.querySelectorAll("main h2, main h3")];
    heads.forEach((h, i) => {
      if (!h.id) h.id = (h.textContent || "s" + i).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const li = document.createElement("li"); if (h.tagName === "H3") li.className = "sub";
      const a = document.createElement("a"); a.href = "#" + h.id; const c = h.cloneNode(true); c.querySelectorAll(".num, .katex-mathml").forEach((n) => n.remove());
      a.textContent = h.dataset.toc || c.textContent.trim();
      li.appendChild(a); list.appendChild(li);
    });
    nav.querySelector(".toc-title").addEventListener("click", () => nav.classList.toggle("open"));
    const links = new Map([...list.querySelectorAll("a")].map((a) => [a.getAttribute("href").slice(1), a]));
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) {
        links.forEach((a) => a.classList.remove("active"));
        const a = links.get(en.target.id); if (a) a.classList.add("active"); } });
    }, { rootMargin: "-20% 0px -70% 0px" });
    heads.forEach((h) => obs.observe(h));
  }
  function progress() {
    const bar = document.getElementById("progress"); if (!bar) return;
    const upd = () => { const h = document.documentElement; bar.style.width = (100 * h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) + "%"; };
    addEventListener("scroll", upd, { passive: true }); upd();
  }

  /* ---------- step-by-step derivations ---------- */
  function stepwise() {
    document.querySelectorAll(".derivation[data-stepwise]").forEach((d) => {
      const steps = [...d.querySelectorAll(".step")]; let shown = 1;
      const ctl = document.createElement("div"); ctl.className = "controls";
      const next = Object.assign(document.createElement("button"), { className: "btn", textContent: "Next step" });
      const all = Object.assign(document.createElement("button"), { className: "btn ghost", textContent: "Show all" });
      const count = document.createElement("span"); count.className = "readout";
      ctl.append(next, all, count); d.appendChild(ctl);
      const upd = () => { steps.forEach((s, i) => s.classList.toggle("hidden", i >= shown));
        count.textContent = `${shown} / ${steps.length}`; next.disabled = all.disabled = shown >= steps.length; };
      next.onclick = () => { shown = Math.min(steps.length, shown + 1); upd(); };
      all.onclick = () => { shown = steps.length; upd(); };
      upd();
    });
  }

  /* ---------- SVG plotting helpers ---------- */
  const NS = "http://www.w3.org/2000/svg";
  L.el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  /** Create a 2-D plot in an <svg> with data coordinates. Returns helpers; call .layer() for redrawable groups. */
  L.plot = (svg, { xmin, xmax, ymin, ymax, w = 720, h = 420, pad = 36, grid = true, equal = false, axes, ticks = "axis" }) => {
    // pad: one number, or [top, right, bottom, left] like CSS (room for long tick labels on one side only).
    // axes: draw the x=0 / y=0 lines (default: yes, except with ticks: "edge"). ticks: "axis" (labels along the zero lines) | "edge" (bottom/left frame) | "none"
    if (axes === undefined) axes = ticks !== "edge";
    const [pT, pR, pB, pL] = Array.isArray(pad) ? pad : [pad, pad, pad, pad];
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    const iw = w - pL - pR, ih = h - pT - pB;
    if (equal) { const sx = iw / (xmax - xmin), sy = ih / (ymax - ymin);
      if (sx > sy) { const c = (xmin + xmax) / 2, half = iw / sy / 2; xmin = c - half; xmax = c + half; }
      else { const c = (ymin + ymax) / 2, half = ih / sx / 2; ymin = c - half; ymax = c + half; } }
    const X = (x) => pL + (x - xmin) / (xmax - xmin) * iw;
    const Y = (y) => h - pB - (y - ymin) / (ymax - ymin) * ih;
    const invX = (px) => xmin + (px - pL) / iw * (xmax - xmin);
    const invY = (py) => ymin + (h - pB - py) / ih * (ymax - ymin);
    const base = L.el("g", {}, svg);
    // ~1 tick per 70 px horizontally, per 45 px vertically
    const step = (a, b, px) => { const r = (b - a) / Math.max(2, px), p = Math.pow(10, Math.floor(Math.log10(r))); const m = r / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };
    const zeroInY = ymin <= 0 && ymax >= 0, zeroInX = xmin <= 0 && xmax >= 0;
    const xLabY = zeroInY && ticks === "axis" ? Math.min(h - pB + 16, Y(0) + 16) : h - pB + 16;   // x labels: under the axis, else at the bottom edge
    const yLabX = zeroInX && ticks === "axis" ? Math.max(pL - 4, X(0) - 6) : pL - 6;               // y labels: left of the axis, else at the left edge
    if (grid) {
      const sx = step(xmin, xmax, iw / 70), sy = step(ymin, ymax, ih / 45);
      for (let x = Math.ceil(xmin / sx) * sx; x <= xmax + 1e-9; x += sx) {
        L.el("line", { x1: X(x), x2: X(x), y1: Y(ymin), y2: Y(ymax), class: "svg-grid" }, base);
        if (ticks !== "none" && (Math.abs(x) > 1e-9 || !zeroInX || ticks === "edge")) L.el("text", { x: X(x), y: xLabY, "text-anchor": "middle", class: "svg-tick" }, base).textContent = +x.toFixed(6);
      }
      for (let y = Math.ceil(ymin / sy) * sy; y <= ymax + 1e-9; y += sy) {
        L.el("line", { x1: X(xmin), x2: X(xmax), y1: Y(y), y2: Y(y), class: "svg-grid" }, base);
        if (ticks !== "none" && (Math.abs(y) > 1e-9 || !zeroInY || ticks === "edge")) L.el("text", { x: yLabX, y: Y(y) + 4, "text-anchor": "end", class: "svg-tick" }, base).textContent = +y.toFixed(6);
      }
    }
    if (axes && ymin <= 0 && ymax >= 0) L.el("line", { x1: X(xmin), x2: X(xmax), y1: Y(0), y2: Y(0), class: "svg-axis" }, base);
    if (axes && xmin <= 0 && xmax >= 0) L.el("line", { x1: X(0), x2: X(0), y1: Y(ymin), y2: Y(ymax), class: "svg-axis" }, base);
    // everything drawn in data coordinates is clipped to the plot frame
    const clipId = "clip" + Math.random().toString(36).slice(2, 9);
    const defs = svg.querySelector("defs") || L.el("defs", {}, svg);
    L.el("rect", { x: pL, y: pT, width: iw, height: ih }, L.el("clipPath", { id: clipId }, defs));
    const root = L.el("g", { "clip-path": `url(#${clipId})` }, svg);
    // keep labels readable when a wide figure is drawn small (phones): --fs enlarges SVG text up to 1.8x
    const fit = () => { const px = svg.getBoundingClientRect().width; if (px > 0) svg.style.setProperty("--fs", Math.min(1.8, Math.max(1, 0.78 * w / px)).toFixed(3)); };
    fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(svg);
    const P = { svg, root, X, Y, invX, invY, xmin, xmax, ymin, ymax };
    P.layer = () => { const g = L.el("g", {}, root); g.clear = () => { while (g.firstChild) g.removeChild(g.firstChild); }; return g; };
    /** Axis titles with the quantity and unit: x at the bottom right, under the ticks; y at the top left, above the frame. */
    P.axisTitles = (xt, yt) => { const g = L.el("g", {}, svg);
      if (xt) L.el("text", { x: w - pR, y: Math.min(h - 3, h - pB + 32), "text-anchor": "end", class: "svg-axt" }, g).textContent = xt;
      if (yt) L.el("text", { x: Math.max(4, pL - 6), y: Math.max(12, pT - 10), "text-anchor": "start", class: "svg-axt" }, g).textContent = yt;
      return g; };
    P.unclipped = () => { const g = L.el("g", {}, svg); g.clear = () => { while (g.firstChild) g.removeChild(g.firstChild); }; return g; };
    /** Path of y = f(x); breaks at non-finite values. */
    P.fn = (f, attrs = {}, parent = root, n = 400) => { let d = "", pen = false;
      for (let i = 0; i <= n; i++) { const x = xmin + (xmax - xmin) * i / n, y = f(x);
        if (!isFinite(y) || y < ymin - 10 * (ymax - ymin) || y > ymax + 10 * (ymax - ymin)) { pen = false; continue; }
        d += (pen ? "L" : "M") + X(x).toFixed(2) + "," + Y(y).toFixed(2); pen = true; }
      return L.el("path", Object.assign({ d, fill: "none", "stroke-width": 2.5 }, attrs), parent); };
    P.line = (x1, y1, x2, y2, attrs = {}, parent = root) => L.el("line", Object.assign({ x1: X(x1), y1: Y(y1), x2: X(x2), y2: Y(y2), "stroke-width": 2 }, attrs), parent);
    P.dot = (x, y, r = 6, attrs = {}, parent = root) => L.el("circle", Object.assign({ cx: X(x), cy: Y(y), r }, attrs), parent);
    P.text = (x, y, s, attrs = {}, parent = root) => { const t = L.el("text", Object.assign({ x: X(x), y: Y(y), class: "svg-tick" }, attrs), parent); t.textContent = s; return t; };
    P.arrow = (x1, y1, x2, y2, color, parent = root) => {
      const id = "ah" + color.replace(/[^a-z0-9]/gi, "");
      if (!svg.querySelector("#" + id)) { const defs = svg.querySelector("defs") || L.el("defs", {}, svg);
        const m = L.el("marker", { id, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
        L.el("path", { d: "M0,0 L10,5 L0,10 z", fill: color }, m); }
      return P.line(x1, y1, x2, y2, { stroke: color, "marker-end": `url(#${id})`, "stroke-width": 2.5 }, parent); };
    /** Make an SVG element draggable in data coordinates. onMove(x, y) may return a constrained [x, y]. */
    P.drag = (node, onMove) => { node.classList.add("handle");
      const toData = (ev) => { const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
        const p = pt.matrixTransform(svg.getScreenCTM().inverse()); return [invX(p.x), invY(p.y)]; };
      node.addEventListener("pointerdown", (ev) => { node.setPointerCapture(ev.pointerId); ev.preventDefault();
        const mv = (e) => onMove(...toData(e)); const up = () => { node.removeEventListener("pointermove", mv); node.removeEventListener("pointerup", up); };
        node.addEventListener("pointermove", mv); node.addEventListener("pointerup", up); }); };
    return P;
  };

  /** Bind a range input to a callback; mirrors its value into an <output for=...>. Calls cb once immediately, so create
      every control and state the callback touches before binding it (or guard the callback with a ready flag). */
  L.slider = (input, cb, fmt = (v) => v) => { const out = document.querySelector(`output[for="${input.id}"]`);
    const run = () => { const v = parseFloat(input.value); if (out) out.textContent = fmt(v); cb(v); };
    input.addEventListener("input", run); run(); return run; };
  L.fmt = (v, d = 4) => (Math.abs(v) >= 1e5 || (Math.abs(v) < 1e-3 && v !== 0)) ? v.toExponential(2) : (+v.toFixed(d)).toString();

  /* ---------- figure helpers: window.F (see references/figures.md) ---------- */
  const F = (window.F = {});
  /** document.getElementById shorthand */
  F.$ = (id) => document.getElementById(id);
  /** sign with a dead zone: -1, 0 or 1 */
  F.sgn = (v) => (Math.abs(v) < 1e-12 ? 0 : v > 0 ? 1 : -1);
  F.clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  /** number to a fixed number of decimals, with a true minus sign and no "-0.000" */
  F.n = (v, d = 3) => { const r = Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v; return r.toFixed(d).replace("-", "\u2212"); };
  /** set a range input's value and fire its input event (for self-tests) */
  F.fire = (el, v) => { el.value = String(v); el.dispatchEvent(new Event("input")); };
  /** write HTML into the element with this id (readouts); silently ignores a missing id */
  F.set = (id, html) => { const e = F.$(id); if (e) e.innerHTML = html; };
  /** deterministic random numbers (mulberry32): const r = F.rng(7); r() is in [0, 1) */
  F.rng = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  /** Segmented control: <div class="seg" id=...><button data-v="a" class="on">..</button>..</div>. Returns the initial value; box._pick(v, quiet) selects one. */
  F.seg = (id, cb) => { const box = F.$(id), btns = [...box.querySelectorAll("button")];
    const pick = (v, quiet) => { btns.forEach((b) => b.classList.toggle("on", b.dataset.v === v)); if (!quiet) cb(v); };
    btns.forEach((b) => b.addEventListener("click", () => pick(b.dataset.v))); box._pick = pick;
    return (btns.find((b) => b.classList.contains("on")) || btns[0]).dataset.v; };
  /** SVG path "d" string through data points [[x, y], ...] using a plot P's X/Y maps (close = true appends Z) */
  F.path = (P, pts, close) => pts.map((p, i) => (i ? "L" : "M") + P.X(p[0]).toFixed(1) + "," + P.Y(p[1]).toFixed(1)).join("") + (close ? "Z" : "");
  /** a styled polyline / polygon through data points */
  F.poly = (P, pts, attrs, parent) => L.el("path", Object.assign({ d: F.path(P, pts, attrs && attrs.close), fill: "none", "stroke-width": 2.2, "stroke-linejoin": "round", "stroke-linecap": "round" }, attrs || {}), parent);
  /** ball of radius e around (cx, cy) in data coordinates: norm "inf" = square, "1" = diamond, anything else = circle */
  F.ball = (P, norm, cx, cy, e, attrs, parent) => {
    if (norm === "inf") return L.el("rect", Object.assign({ x: P.X(cx - e), y: P.Y(cy + e), width: P.X(cx + e) - P.X(cx - e), height: P.Y(cy - e) - P.Y(cy + e) }, attrs), parent);
    if (norm === "1") return L.el("path", Object.assign({ d: F.path(P, [[cx + e, cy], [cx, cy + e], [cx - e, cy], [cx, cy - e]], true) }, attrs), parent);
    return L.el("ellipse", Object.assign({ cx: P.X(cx), cy: P.Y(cy), rx: Math.abs(P.X(cx + e) - P.X(cx)), ry: Math.abs(P.Y(cy) - P.Y(cy + e)) }, attrs), parent);
  };
  /** text label at data coordinates (outlined in the page colour so it stays readable over lines) */
  F.label = (P, x, y, s, color, parent, anchor) => { const t = L.el("text", { x: P.X(x), y: P.Y(y), class: "svg-lab", fill: color || L.css("--ink"), "text-anchor": anchor || "start" }, parent); t.textContent = s; return t; };
  /** direct label at the end of a polyline (points in data coordinates), nudged off the line: use instead of a legend */
  F.endLabel = (P, pts, s, color, parent, dx = 8, dy = 4) => { const p = pts[pts.length - 1];
    const t = L.el("text", { x: P.X(p[0]) + dx, y: P.Y(p[1]) + dy, class: "svg-lab", fill: color || L.css("--ink") }, parent); t.textContent = s; return t; };
  /** live value placed next to what it measures (monospace, tabular) */
  F.val = (P, x, y, s, color, parent, anchor) => { const t = L.el("text", { x: P.X(x), y: P.Y(y), class: "svg-val", fill: color || L.css("--ink"), "text-anchor": anchor || "start" }, parent); t.textContent = s; return t; };
  /** A draggable ring on top of the plot, also movable with the arrow keys (Shift = bigger steps).
      h.place(x, y, color) moves it; onMove(x, y) is called while dragging and may return a constrained [x, y]. */
  F.handle = (P, color, onMove, name) => { const h = L.el("circle", { r: 12, fill: "transparent", stroke: color, "stroke-width": 3, tabindex: 0, role: "slider", "aria-label": name || "draggable point" }, P.svg);
    let cx = 0, cy = 0;
    P.drag(h, (x, y) => { const r = onMove(x, y); if (r) { cx = r[0]; cy = r[1]; } else { cx = x; cy = y; } return r; });
    h.addEventListener("keydown", (e) => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!k) return;
      e.preventDefault(); const s = (e.shiftKey ? 0.1 : 0.02); const x = cx + k[0] * s * (P.xmax - P.xmin), y = cy + k[1] * s * (P.ymax - P.ymin);
      const r = onMove(x, y); if (r) { cx = r[0]; cy = r[1]; } else { cx = x; cy = y; } });
    h.place = (x, y, col) => { cx = x; cy = y; h.setAttribute("cx", P.X(x)); h.setAttribute("cy", P.Y(y)); h.setAttribute("aria-valuetext", `(${F.n(x, 2)}, ${F.n(y, 2)})`); if (col) h.setAttribute("stroke", col); };
    return h; };
  /** pointer position over the plot in data coordinates: cb(x, y) on move, cb(null) on leave */
  F.hover = (P, cb) => { const toData = (ev) => { const pt = P.svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
      const q = pt.matrixTransform(P.svg.getScreenCTM().inverse()); return [P.invX(q.x), P.invY(q.y)]; };
    P.svg.addEventListener("pointermove", (e) => cb(...toData(e))); P.svg.addEventListener("pointerleave", () => cb(null)); };
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  F.ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);   // cubic in-out
  F.lerp = (a, b, t) => a + (b - a) * t;
  /** Animate t from 0 to 1 over ms milliseconds, eased; calls step(t) every frame, then done().
      Jumps straight to t = 1 under prefers-reduced-motion, during self-tests and in figure review. Returns a cancel function. */
  F.tween = (ms, step, done) => { let raf = 0, t0 = 0, dead = false;
    if (reduced() || L.testing || L.review) { step(1); if (done) done(); return () => {}; }
    const tick = (now) => { if (dead) return; if (!t0) t0 = now; const u = Math.min(1, (now - t0) / ms); step(F.ease(u)); if (u < 1) raf = requestAnimationFrame(tick); else if (done) done(); };
    raf = requestAnimationFrame(tick); return () => { dead = true; cancelAnimationFrame(raf); }; };
  /** Play / Step / Reset for an iterative process. opts: { play, step, reset } button ids (any may be omitted),
      next() advances one step and returns false when finished, restart() resets the state, rate = steps per second. */
  F.player = ({ play, step, reset }, next, restart, rate = 4) => { let timer = 0;
    const bp = play && F.$(play), bs = step && F.$(step), br = reset && F.$(reset);
    const stop = () => { clearInterval(timer); timer = 0; if (bp) bp.textContent = "Play"; };
    const start = () => { if (timer) return stop(); if (bp) bp.textContent = "Pause"; timer = setInterval(() => { if (next() === false) stop(); }, 1000 / rate); };
    if (bp) bp.addEventListener("click", start);
    if (bs) bs.addEventListener("click", () => { stop(); next(); });
    if (br) br.addEventListener("click", () => { stop(); restart(); });
    return { stop, start }; };
  /** CSS colour ("#rgb", "#rrggbb" or "rgb(...)") to [r, g, b] */
  F.hex = (c) => { c = c.trim(); if (c[0] === "#") { if (c.length === 4) c = "#" + [...c.slice(1)].map((x) => x + x).join(""); return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); } return (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number); };
  /** blend two [r, g, b] colours: t = 0 gives a, t = 1 gives b; returns an "rgb(...)" string */
  F.mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;


  /** A legend drawn inside the plot: items = [{ label, color, dash, width, kind: "line" | "dot" | "ring" | "area" }].
      pos: "tr" | "tl" | "br" | "bl" (a corner inside the plot frame) or { x, y } in SVG units. Pass the redraw layer as parent.
      Use it when a figure shows three or more series, or encodes a style (dashed = prediction); label one or two objects directly. */
  F.legend = (P, items, pos = "tr", parent) => {
    const fs = parseFloat(getComputedStyle(P.svg).getPropertyValue("--fs")) || 1;
    const g = L.el("g", { class: "svg-legend" }, parent || P.svg), row = 21 * fs, px = 10 * fs, py = 7 * fs, sw = 26 * fs;
    const box = L.el("rect", { rx: 8, fill: L.css("--surface"), "fill-opacity": 0.94, stroke: L.css("--rule-strong") || L.css("--rule"), "stroke-width": 1 }, g);
    let wmax = 0;
    items.forEach((it, i) => {
      const y = py + row * i + row / 2, c = it.color || L.css("--ink");
      if (it.kind === "dot") L.el("circle", { cx: px + sw / 2, cy: y, r: 5 * fs, fill: c }, g);
      else if (it.kind === "ring") L.el("circle", { cx: px + sw / 2, cy: y, r: 5.5 * fs, fill: "none", stroke: c, "stroke-width": it.width || 2.2 }, g);
      else if (it.kind === "area") L.el("rect", { x: px, y: y - 6 * fs, width: sw, height: 12 * fs, rx: 2, fill: c, "fill-opacity": it.opacity ?? 0.25, stroke: c, "stroke-width": 1.5 }, g);
      else L.el("line", { x1: px, x2: px + sw, y1: y, y2: y, stroke: c, "stroke-width": it.width || 2.5, "stroke-dasharray": it.dash || "none", "stroke-linecap": it.dash ? "butt" : "round" }, g);
      const t = L.el("text", { x: px + sw + 8 * fs, y: y + 4.5 * fs, class: "svg-leg" }, g); t.textContent = it.label;
      const tw = t.getComputedTextLength ? t.getComputedTextLength() : 0;
      wmax = Math.max(wmax, tw || it.label.length * 7.2 * fs);
    });
    const W = 2 * px + sw + 8 * fs + wmax, H = 2 * py + row * items.length, m = 10;
    box.setAttribute("width", W); box.setAttribute("height", H);
    const x = typeof pos === "object" ? pos.x : pos[1] === "l" ? P.X(P.xmin) + m : P.X(P.xmax) - m - W;
    const y = typeof pos === "object" ? pos.y : pos[0] === "t" ? P.Y(P.ymax) + m : P.Y(P.ymin) - m - H;
    g.setAttribute("transform", `translate(${x.toFixed(1)},${y.toFixed(1)})`);
    return g; };
  /** Buttons that jump to the cases worth seeing: F.presets("w-cases", { "too small": () => …, "just right": () => … }).
      The same object can be passed to L.figure(id, { states }) so the review screenshots show exactly these cases. */
  F.presets = (id, map) => { const box = F.$(id); if (!box) return;
    const clear = () => btns.forEach((x) => x.classList.remove("on"));
    const btns = Object.entries(map).map(([k, fn]) => { const b = Object.assign(document.createElement("button"), { className: "btn ghost", type: "button", textContent: k });
      b.onclick = () => { clear(); fn(); b.classList.add("on"); }; box.appendChild(b); return b; });
    // the highlight means "you are looking at this case": drop it as soon as the student changes anything by hand
    const fig = box.closest("figure");
    if (fig) { fig.addEventListener("input", clear); const st = fig.querySelector(".fig-stage"); if (st) st.addEventListener("pointerdown", clear); }
    return box; };
  /** Show an exact value on a slider without rounding it to the slider's step: sets the thumb and the <output>
      text, fires nothing. Keep the exact value in your own variable and redraw with it, e.g. a preset for η = 4/9:
      () => { eta = 4 / 9; F.put($("w-eta"), eta, "4/9"); draw(); }  (F.fire would round 4/9 to the step). */
  F.put = (input, v, text) => { input.value = String(v); const out = document.querySelector(`output[for="${input.id}"]`); if (out) out.textContent = text ?? String(v); };


  /* ---------- figure registry and review mode (scripts/figure_review.py) ----------
     L.figure(id, { states: { "name": () => setControls() } }) names the moments of a figure worth seeing.
     ?only=<id>&state=<name> shows that one figure alone, in that state, for a screenshot. */
  const figReg = {};
  L.figure = (id, opts = {}) => { figReg[id] = opts.states || {}; };
  const qp = (k) => { const m = location.search.match(new RegExp("[?&]" + k + "=([^&]+)")); return m ? decodeURIComponent(m[1]) : null; };
  L.review = qp("only");
  function figureList() {
    const list = [...document.querySelectorAll("main figure")].map((f, i) => { if (!f.id) f.id = "fig-" + (i + 1);
      return { id: f.id, kind: f.classList.contains("fig") ? "interactive" : "static", insight: f.dataset.insight || "", states: Object.keys(figReg[f.id] || {}) }; });
    let box = document.getElementById("__figs");
    if (!box) { box = document.createElement("pre"); box.id = "__figs"; box.hidden = true; document.body.appendChild(box); }
    box.textContent = JSON.stringify(list);
  }
  function reviewMode() {
    if (!L.review) return;
    const fig = document.getElementById(L.review); if (!fig) { logErr("figure review: no figure #" + L.review); return; }
    const keep = ["__errors", "__selftest", "__figs"].map((k) => document.getElementById(k)).filter(Boolean);
    const wrap = document.createElement("div"); wrap.className = "review-wrap"; wrap.appendChild(fig);
    document.body.replaceChildren(wrap, ...keep); document.documentElement.classList.add("review");
    const st = qp("state");
    if (st && st !== "initial") { const fn = (figReg[fig.id] || {})[st]; if (fn) { try { fn(); } catch (e) { logErr(e.stack || e); } } else logErr("figure review: #" + fig.id + " has no state " + st);
      fig.querySelectorAll(".btnrow .btn").forEach((b) => b.classList.toggle("on", b.textContent === st)); }
  }
  /** Each registered state must change what the figure shows; otherwise the control it stands for teaches nothing. */
  function stateTests(res) {
    Object.entries(figReg).forEach(([id, states]) => {
      const fig = document.getElementById(id), names = Object.keys(states);
      if (!fig) { res.push({ name: `figure #${id}: registered with L.figure but not in the page`, ok: false }); return; }
      if (names.length < 2) return;
      const snap = () => [...fig.querySelectorAll("svg, canvas, output, .readouts, .key")].map((e) => (e.tagName === "CANVAS" ? e.toDataURL() : e.tagName === "svg" ? e.innerHTML : e.textContent)).join("|");
      const seen = new Map(), bad = [];
      names.forEach((n) => { try { states[n](); } catch (e) { bad.push(`"${n}" threw: ${e.message}`); return; }
        const s = snap(); if (seen.has(s)) bad.push(`"${n}" draws the same picture as "${seen.get(s)}"`); else seen.set(s, n); });
      res.push({ name: `figure #${id}: its ${names.length} states draw different pictures`, ok: !bad.length, error: bad.join("; ") || undefined });
    });
    const silent = [...document.querySelectorAll("main figure.fig")].filter((f) => !figReg[f.id]).map((f) => "#" + f.id);
    if (silent.length) res.push({ name: "interactive figures name their states", ok: true, warn: `no L.figure states for ${silent.join(", ")}: figure_review.py can only show the opening state` });
  }

  /* ---------- self-tests: L.test(name, fn) — fn throws or returns false on failure ---------- */
  const tests = [];
  L.testing = /[?&]selftest\b/.test(location.search);
  L.test = (name, fn) => tests.push([name, fn]);
  L.assert = (cond, msg) => { if (!cond) throw new Error(msg || "assertion failed"); };
  function runTests() {
    if (!L.testing) return;
    const res = tests.map(([n, f]) => { try { const r = f(); return { name: n, ok: r !== false }; } catch (e) { return { name: n, ok: false, error: String(e.message || e) }; } });
    const de = document.documentElement;
    const over = de.scrollWidth > de.clientWidth + 1;
    const culprits = over ? [...document.querySelectorAll("main *")].filter((e) => !e.closest(".katex-mathml, .katex-display") && e.getBoundingClientRect().right > de.clientWidth + 1)
      .slice(0, 3).map((e) => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (e.className && typeof e.className === "string" ? "." + e.className.split(" ")[0] : "")) : [];
    res.push({ name: `no horizontal page overflow at ${innerWidth}px`, ok: !over, error: over ? "widest: " + culprits.join(", ") : undefined });
    const sizes = [...document.querySelectorAll("figure.fig svg text, figure.widget svg text")].map((e) => e.getBoundingClientRect().height).filter((h) => h > 0).sort((a, b) => a - b);
    const med = sizes.length ? sizes[Math.floor(sizes.length / 2)] : 99;
    res.push({ name: `figure text readable at ${innerWidth}px`, ok: true, warn: med < 9 ? `median SVG label height ${med.toFixed(1)}px: consider a narrow layout or larger labels` : undefined });
    stateTests(res);
    res.push({ name: "math rendered", ok: !document.querySelector(".katex-error") && (!!document.querySelector(".katex") || !/\$/.test(document.querySelector("main")?.textContent || "")) });
    const box = document.getElementById("__selftest"); if (box) box.textContent = JSON.stringify(res);
  }

  /* ---------- boot ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    const tb = document.getElementById("theme-toggle"); if (tb) tb.onclick = toggleTheme;
    try { renderMath(); } catch (e) { logErr(e); }
    buildToc(); progress(); stepwise();
    (L.ready || []).forEach((f) => { try { f(); } catch (e) { logErr(e.stack || e); } });
    figureList(); reviewMode();
    // legends and labels measured before the web fonts arrived would be too narrow: redraw every figure once they load
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => L.onTheme.forEach((f) => { try { f(); } catch (e) { logErr(e.stack || e); } }));
    setTimeout(runTests, 50);
  });
  /** Register widget setup code to run after the page and math are ready. */
  L.ready = [];
  L.onReady = (f) => L.ready.push(f);
})();
