/* Interactive figures for "How ZIP Makes Files Smaller: Huffman Coding".
   One L.onReady block per figure, each with an L.test that drives its control and checks the drawing changed.
   Style (references/figures.md): act on the object itself, labels on the drawing, values next to what they
   measure, eased tweens between states, colours from CSS variables (redrawn on theme change). */
const { $, clamp, lerp, tween } = F;
const C = (v) => L.css(v);
const SH = (ch) => (ch === " " ? "␣" : ch);
const MAXLEN = 200;
/** drawing width in px of the figure's stage, so 1 SVG unit ≈ 1 CSS px and text stays readable on phones */
const stageW = (fig, lo = 320, hi = 760) => Math.round(clamp(((fig.querySelector(".fig-stage") || fig).clientWidth || 760) - 18, lo, hi));
const onResize = (f) => { let t, w = innerWidth; addEventListener("resize", () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(t); t = setTimeout(f, 120); }); };
const clear = (el) => { while (el.firstChild) el.removeChild(el.firstChild); };
const layer = (parent) => { const g = L.el("g", {}, parent); g.clear = () => clear(g); return g; };
/** text in SVG units; o: { fill, size, weight, mono, anchor, cls, op } */
function tx(g, x, y, s, o = {}) {
  const st = [];
  if (o.size) st.push(`font-size:${o.size}px`);
  if (o.weight) st.push(`font-weight:${o.weight}`);
  if (o.mono) st.push("font-family:var(--mono)");
  if (o.nohalo) st.push("stroke:none");
  const t = L.el("text", { x, y, class: o.cls || "svg-lab", fill: o.fill || C("--ink"), "text-anchor": o.anchor || "middle", style: st.join(";") }, g);
  if (o.op != null) t.setAttribute("opacity", o.op);
  t.textContent = s; return t;
}
const rect = (g, x, y, w, h, a = {}) => L.el("rect", Object.assign({ x, y, width: Math.max(0, w), height: Math.max(0, h), rx: 4 }, a), g);
const line = (g, x1, y1, x2, y2, a = {}) => L.el("line", Object.assign({ x1, y1, x2, y2, "stroke-width": 1.5 }, a), g);
const circ = (g, cx, cy, r, a = {}) => L.el("circle", Object.assign({ cx, cy, r }, a), g);
const tint = (v, pct) => `color-mix(in srgb, ${C(v)} ${pct}%, transparent)`;

/** Keyed numeric states with eased transitions: go(Map key -> {field: number|string}) tweens from the current
    state; draw(state) runs every frame. New keys fade in if they carry an `op` field. */
function morph(draw, ms = 450) {
  let cur = new Map(), cancel = () => {};
  const go = (target, instant) => {
    cancel(); const from = cur;
    const frame = (t) => {
      const m = new Map();
      for (const [k, v] of target) {
        const a = from.get(k), o = {};
        for (const f in v) o[f] = a && typeof v[f] === "number" && typeof a[f] === "number" ? lerp(a[f], v[f], t) : v[f];
        if (!a && typeof v.op === "number") o.op = v.op * t;
        m.set(k, o);
      }
      cur = m; draw(m, t);
    };
    if (instant) { cancel = () => {}; frame(1); } else cancel = tween(ms, frame);
  };
  go.cur = () => cur;
  return go;
}
/** drag an SVG element in the svg's own coordinates; the element must survive redraws */
function dragPx(svg, node, onMove, onEnd) {
  node.classList.add("handle");
  const toSvg = (ev) => { const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
  node.addEventListener("pointerdown", (ev) => {
    node.setPointerCapture(ev.pointerId); ev.preventDefault();
    const mv = (e) => onMove(...toSvg(e));
    const up = () => { node.removeEventListener("pointermove", mv); node.removeEventListener("pointerup", up); node.removeEventListener("pointercancel", up); if (onEnd) onEnd(); };
    node.addEventListener("pointermove", mv); node.addEventListener("pointerup", up); node.addEventListener("pointercancel", up);
  });
}

/* ---------- shared maths ---------- */
/** Symbol counts, most frequent first (ties alphabetical). */
function countSyms(text) {
  const m = new Map();
  for (const ch of text) m.set(ch, (m.get(ch) || 0) + 1);
  return [...m].map(([sym, w]) => ({ sym, w })).sort((a, b) => b.w - a.w || (a.sym < b.sym ? -1 : 1));
}
function entropy(items) {
  const n = items.reduce((s, it) => s + it.w, 0);
  return items.reduce((s, it) => (it.w > 0 ? s - (it.w / n) * Math.log2(it.w / n) : s), 0);
}
/** Huffman's algorithm, ties broken by creation order (older first). Keeps every intermediate forest for stepping. */
function huffman(items) {
  let id = 0;
  const leaves = items.slice().sort((a, b) => a.w - b.w || (a.sym < b.sym ? -1 : 1))
    .map((it) => ({ sym: it.sym, w: it.w, id: id++, leaf: true }));
  const key = (a, b) => a.w - b.w || a.id - b.id;
  let forest = leaves.slice().sort(key);
  const states = [forest.slice()], merges = [];
  while (forest.length > 1) {
    const [a, b] = forest.splice(0, 2);
    const n = { w: a.w + b.w, id: id++, left: a, right: b };
    forest.push(n); forest.sort(key);
    merges.push({ a, b, n }); states.push(forest.slice());
  }
  const root = forest[0], codes = new Map();
  const walk = (n, c) => { if (n.leaf) codes.set(n.sym, c || "0"); else { walk(n.left, c + "0"); walk(n.right, c + "1"); } };
  if (root) walk(root, "");
  return { leaves, states, merges, root, codes };
}
const avgLen = (items, codes) => { const n = items.reduce((s, it) => s + it.w, 0); return items.reduce((s, it) => s + it.w * codes.get(it.sym).length, 0) / n; };
const kids = (n) => (n.leaf ? [] : [n.left, n.right]);
const depthOf = (n) => (n.leaf ? 0 : 1 + Math.max(depthOf(n.left), depthOf(n.right)));
const slotsOf = (n) => (n.leaf ? 1 : slotsOf(n.left) + slotsOf(n.right));
/** leaves in slots left to right, parents centred over their children */
function layoutTree(root, x0, unit, y0, rowH, out) {
  let k = 0;
  const rec = (n, d) => {
    let x;
    if (n.leaf) x = x0 + (k++ + 0.5) * unit;
    else { const a = rec(n.left, d + 1), b = rec(n.right, d + 1); x = (a + b) / 2; }
    out.set(n.id, { x, y: y0 + d * rowH, d }); return x;
  };
  rec(root, 0); return out;
}
/** position of a codeword (bit path) on a fixed binary grid: the node sits over the middle of the strings it starts */
const gridPos = (path, x0, width, y0, rowH) => {
  const d = path.length, v = d ? parseInt(path, 2) : 0;
  return { x: x0 + width * (v + 0.5) / Math.pow(2, d), y: y0 + d * rowH };
};

/* the four-letter codes used in sections 3 and 4 (Morse E · T − A ·− N −· with dot = 0, dash = 1) */
const BAD = { e: "0", t: "1", a: "01", n: "10" };
const GOOD = { e: "0", t: "10", a: "110", n: "111" };
const SYMC = { e: "--blue", t: "--purple", a: "--green", n: "--teal" };
function parses(bits, code, cap = 64) {
  const out = [], ent = Object.entries(code);
  const rec = (i, acc) => {
    if (out.length >= cap) return;
    if (i === bits.length) { out.push(acc.slice()); return; }
    for (const [s, c] of ent) if (bits.startsWith(c, i)) { acc.push([s, c, i]); rec(i + c.length, acc); acc.pop(); }
  };
  rec(0, []); return out;
}

/* ---------- the learner's text, shared by every figure that has an input.txt ---------- */
const Text = {
  v: "mississippi river", subs: [],
  set(v) {
    this.v = v.replace(/[^\x20-\x7e]/g, "").slice(0, MAXLEN);
    document.querySelectorAll("input.txt").forEach((i) => { if (i.value !== this.v) i.value = this.v; });
    this.subs.forEach((f) => f());
  },
};
let seed = 11;
const randomLetters = (n = 200) => { const r = F.rng(seed += 7919), al = "abcdefghijklmnopqrstuvwxyz"; let s = ""; for (let i = 0; i < n; i++) s += al[Math.floor(r() * 26)]; return s; };
L.onReady(() => {
  document.querySelectorAll("input.txt").forEach((i) => { i.maxLength = MAXLEN; i.value = Text.v; i.addEventListener("input", () => Text.set(i.value)); });
  document.querySelectorAll("[data-text]").forEach((b) => (b.onclick = () => Text.set(b.dataset.text)));
  document.querySelectorAll("[data-random]").forEach((b) => (b.onclick = () => Text.set(randomLetters())));
});

/* ---------- 1. How often each character appears ---------- */
L.onReady(() => {
  const fig = $("w-freq"); if (!fig) return;
  const svg = fig.querySelector("svg"); let W = 760; const H = 230, base = 186, top = 34;
  const go = morph((m) => {
    clear(svg); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    if (!m.size) { tx(svg, W / 2, H / 2, "type something below", { cls: "svg-tick", fill: C("--faint") }); return; }
    line(svg, 16, base, W - 16, base, { class: "svg-axis" });
    for (const [sym, s] of m) {
      rect(svg, s.x - s.bw / 2, base - s.h, s.bw, s.h, { rx: 3, fill: C("--blue"), "fill-opacity": 0.8 * s.op });
      tx(svg, s.x, base + 20, SH(sym), { mono: true, size: s.f, weight: 650, op: s.op });
      if (s.showc) tx(svg, s.x, base - s.h - 7, s.c, { cls: "svg-val", fill: C("--muted"), size: 12, op: s.op });
    }
  }, 350);
  function update(instant) {
    W = stageW(fig);
    const items = countSyms(Text.v), n = Text.v.length, k = items.length;
    F.set("fq-n", n); F.set("fq-k", k);
    const slot = (W - 40) / Math.max(1, k), bw = Math.min(46, slot * 0.72), max = k ? items[0].w : 1;
    const target = new Map(items.map((it, i) => [it.sym, { x: 20 + slot * (i + 0.5), bw, h: (base - top) * it.w / max, op: 1, c: String(it.w), showc: slot >= 16, f: Math.max(10, Math.min(16, slot * 0.7)) }]));
    go(target, instant); fig._v = { bars: k, n };
  }
  Text.subs.push(() => update()); update(true);
  L.onTheme.push(() => update(true)); onResize(() => update(true));
  L.test("frequency bars: one bar per distinct character", () => {
    const keep = Text.v; Text.set("aab");
    const ok = svg.querySelectorAll("rect").length === 2 && $("fq-k").textContent === "2" && fig._v.n === 3;
    Text.set(keep); return ok && fig._v.bars === 8;
  });
});

/* ---------- 2 & 11. The text as a strip of boxes, one per character, each as wide as its codeword ---------- */
function stripFigure(id, modeSeg, totalId, opts = {}) {
  const fig = $(id); if (!fig) return;
  const svg = fig.querySelector("svg");
  let W = 760, Ht = 200, mode = "byte", geo = null;
  const st = { cells: [], u: 10, total: 0 };
  function codesFor(text, m) {
    const items = countSyms(text);
    if (m === "byte") return (ch) => ch.charCodeAt(0).toString(2).padStart(8, "0");
    if (m === "fixed") { const b = Math.max(1, Math.ceil(Math.log2(items.length))), idx = new Map(items.map((it, i) => [it.sym, i]));
      return (ch) => idx.get(ch).toString(2).padStart(b, "0"); }
    const { codes } = huffman(items); return (ch) => codes.get(ch);
  }
  /** wrap cells into rows; a cell never splits across rows */
  function flow(text, m, u, x0, avail, rowH) {
    const code = codesFor(text, m), y0 = opts.floor ? 22 : 8; let x = x0, y = y0; const out = new Map(); let total = 0;
    [...text].forEach((ch, i) => { const b = code(ch), w = b.length * u;
      if (x + w > x0 + avail + 0.01 && x > x0) { x = x0; y += rowH; }
      out.set(i, { x, y, w, ch, bits: b, op: 1, start: total }); x += w; total += b.length; });
    return { cells: out, total, rows: Math.round((y - y0) / rowH) + 1 };
  }
  const go = morph((m) => {
    clear(svg); svg.setAttribute("viewBox", `0 0 ${W} ${Ht}`);
    const { u, rowH } = geo, boxH = 36, showBits = u >= 6.5, ink = C("--ink"), bitCol = mode === "huff" ? C("--blue") : mode === "fixed" ? C("--purple") : C("--muted");
    for (const [, c] of m) {
      rect(svg, c.x + 0.5, c.y, c.w - 1, boxH, { rx: 3, fill: C("--sunken"), stroke: C("--rule-strong"), "stroke-width": 1, opacity: c.op });
      if (c.w >= 9) tx(svg, c.x + Math.min(c.w / 2, 9), c.y + 15, SH(c.ch), { mono: true, size: 13, weight: 650, fill: ink, anchor: "middle", op: c.op });
      if (showBits && c.w > 8) { const t = tx(svg, c.x + 2, c.y + 30, c.bits, { mono: true, size: 11, fill: bitCol, anchor: "start", cls: "svg-val", op: c.op });
        t.setAttribute("textLength", Math.max(1, c.bits.length * u - 4)); t.setAttribute("lengthAdjust", "spacingAndGlyphs"); }
    }
    if (opts.floor && st.floorBits != null) {
      // the entropy floor: the point in the stream where H·n bits have been spent
      const target = st.floorBits; let hit = null;
      for (const [, c] of m) if (target >= c.start && target <= c.start + c.bits.length) { hit = c; break; }
      if (hit) { const fx = hit.x + (target - hit.start) * (hit.w / hit.bits.length);
        line(svg, fx, hit.y - 2, fx, hit.y + boxH + 4, { stroke: C("--teal"), "stroke-width": 2.5 });
        tx(svg, clamp(fx, 50, W - 50), hit.y - 5, "entropy floor", { fill: C("--teal"), size: 12 }); }
    }
  }, 500);
  function update(instant) {
    W = stageW(fig);
    const text = Text.v, n = Math.max(1, text.length), avail = W - 24;
    // one scale for all modes, chosen so the 8-bit version fits in at most 6 rows
    let u = Math.min(11, avail * 5.2 / (8 * n));
    const rowH = opts.floor ? 54 : 46;
    geo = { u, rowH };
    const full = flow(text, "byte", u, 12, avail, rowH);
    Ht = full.rows * rowH + (opts.floor ? 22 : 8);
    const f = flow(text, mode, u, 12, avail, rowH);
    st.total = f.total; st.cells = f.cells;
    if (opts.floor) st.floorBits = entropy(countSyms(text)) * text.length;
    F.set(totalId, f.total);
    if (opts.after) opts.after(text, f.total);
    go(f.cells, instant);
  }
  mode = F.seg(modeSeg, (v) => { mode = v; update(); });
  Text.subs.push(() => update(true)); update(true);
  L.onTheme.push(() => update(true)); onResize(() => update(true));
  return { st, fig, pick: (v) => $(modeSeg)._pick(v) };
}
L.onReady(() => {
  const S = stripFigure("w-bytes", "by-mode", "by-total"); if (!S) return;
  L.test("byte strip: 136 bits as bytes, 51 with the smallest fixed table", () => {
    const keep = Text.v; Text.set("mississippi river");
    S.pick("byte"); const a = S.st.total; S.pick("fixed"); const b = S.st.total; const w = S.st.cells.get(0).w; S.pick("byte");
    const w8 = S.st.cells.get(0).w; Text.set(keep);
    return a === 136 && b === 51 && w8 > w;
  });
});

/* ---------- 3. Morse code, with and without the pauses ---------- */
const MORSE = { a: ".-", b: "-...", c: "-.-.", d: "-..", e: ".", f: "..-.", g: "--.", h: "....", i: "..", j: ".---", k: "-.-", l: ".-..", m: "--",
  n: "-.", o: "---", p: ".--.", q: "--.-", r: ".-.", s: "...", t: "-", u: "..-", v: "...-", w: ".--", x: "-..-", y: "-.--", z: "--.." };
L.onReady(() => {
  const fig = $("w-morse"); if (!fig) return;
  const svg = fig.querySelector("svg"), inp = $("mo-word"); let W = 760, pauses = true; const H = 156;
  const go = morph((m) => {
    clear(svg); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const amber = C("--amber");
    for (const [k, s] of m) {
      if (k[0] === "L") { tx(svg, s.x, 46, s.t.toUpperCase(), { mono: true, size: 18, weight: 650, op: s.op });
        if (s.op > 0.05) tx(svg, s.x, 140, s.n, { cls: "svg-val", fill: C("--muted"), size: 12, op: s.op }); continue; }
      if (k[0] === "G") { if (s.op > 0.02) { const y = 96; line(svg, s.x1, y, s.x2, y, { stroke: amber, "stroke-width": 1.5, opacity: s.op });
          line(svg, s.x1, y - 4, s.x1, y + 4, { stroke: amber, opacity: s.op }); line(svg, s.x2, y - 4, s.x2, y + 4, { stroke: amber, opacity: s.op });
          if (k === "G1") tx(svg, (s.x1 + s.x2) / 2, 116, "pause", { fill: amber, size: 12, op: s.op }); } continue; }
      if (s.dot) circ(svg, s.x + s.w / 2, 78, s.h / 2, { fill: C("--ink") });
      else rect(svg, s.x, 78 - s.h / 2, s.w, s.h, { rx: s.h / 2, fill: C("--ink") });
    }
  }, 550);
  function update(instant) {
    W = stageW(fig);
    inp.value = inp.value.toLowerCase().replace(/[^a-z]/g, "").slice(0, 14);
    const word = inp.value, intra = 1, gap = pauses ? 3 : 1;   // in units of a dot
    let units = 0; word.split("").forEach((c, i) => { MORSE[c].split("").forEach((s, j) => { units += (s === "." ? 1 : 3) + (j ? intra : 0); }); if (i) units += gap; });
    const sc = Math.min(13, (W - 40) / Math.max(1, units)), h = Math.min(11, sc * 0.95);
    let x = (W - units * sc) / 2; const target = new Map(); let taps = 0;
    word.split("").forEach((c, i) => {
      if (i) { const x0 = x; x += gap * sc; target.set("G" + i, { x1: x0 + 3, x2: x - 3, op: pauses ? 1 : 0 }); }
      const start = x;
      MORSE[c].split("").forEach((s, j) => { if (j) x += intra * sc; const w = (s === "." ? 1 : 3) * sc;
        target.set(`M${i}.${j}`, { x, w: s === "." ? h : w, h, dot: s === "." }); if (s === ".") target.get(`M${i}.${j}`).x = x + (sc - h) / 2; x += w; taps++; });
      target.set("L" + i, { x: (start + x) / 2, t: c, n: String(MORSE[c].length), op: pauses ? 1 : 0 });
    });
    F.set("mo-taps", taps); fig._v = { taps, width: x };
    go(target, instant);
  }
  inp.addEventListener("input", () => update(true));
  pauses = F.seg("mo-pause", (v) => { pauses = v === "on"; update(); }) === "on";
  update(true); L.onTheme.push(() => update(true)); onResize(() => update(true));
  L.test("morse: 'eat' takes 4 taps; removing the pauses closes the gaps", () => {
    inp.value = "eat"; update(true); $("mo-pause")._pick("on"); const a = fig._v;
    $("mo-pause")._pick("off"); const b = fig._v; $("mo-pause")._pick("on");
    return a.taps === 4 && b.width < a.width && MORSE.e + MORSE.a + MORSE.t === MORSE.i + MORSE.m;
  });
});

/* ---------- 4. Every way to read a bitstring ---------- */
L.onReady(() => {
  const fig = $("w-ambig"); if (!fig) return;
  const svg = fig.querySelector("svg"), inp = $("am-bits"); let W = 760, mode = "bad", fade = 1, cancel = () => {};
  const ROWS = 5, H = 96 + ROWS * 38 + 26;
  function draw() {
    W = stageW(fig); clear(svg); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const code = mode === "bad" ? BAD : GOOD, bits = inp.value, n = bits.length;
    // the code itself, written once across the top
    let cx = 14; Object.entries(code).forEach(([s, c]) => { const t = tx(svg, cx, 24, `${s} = ${c}`, { mono: true, size: 14, fill: C(SYMC[s]), anchor: "start", weight: 650 }); cx += 28 + (s.length + c.length + 3) * 8.6; });
    const right = 84, cw = Math.min(46, (W - 28 - right) / Math.max(1, n)), x0 = 14, ty = 44;
    for (let i = 0; i < n; i++) { rect(svg, x0 + i * cw + 1, ty, cw - 2, 30, { fill: C("--sunken"), stroke: C("--rule-strong"), "stroke-width": 1 });
      tx(svg, x0 + (i + 0.5) * cw, ty + 21, bits[i], { mono: true, size: 15, weight: 650 }); }
    const ps = parses(bits, code);
    ps.slice(0, ROWS).forEach((p, r) => {
      const y = 92 + r * 38 + (1 - fade) * 10;
      p.forEach(([s, c, i]) => { const col = C(SYMC[s]);
        rect(svg, x0 + i * cw + 2, y, c.length * cw - 4, 28, { rx: 6, fill: tint(SYMC[s], 14), stroke: col, "stroke-width": 1.5, opacity: fade });
        tx(svg, x0 + (i + c.length / 2) * cw, y + 19, s, { mono: true, size: 15, weight: 650, fill: col, op: fade }); });
      tx(svg, x0 + n * cw + 12, y + 19, p.map((q) => q[0]).join(""), { anchor: "start", size: 14.5, op: fade });
    });
    const more = ps.length - ROWS, k = ps.length;
    if (more > 0) tx(svg, 14, H - 8, `+ ${more}${k >= 64 ? "+" : ""} more`, { anchor: "start", cls: "svg-tick" });
    const msg = k === 0 ? "no reading: bits left over" : k === 1 ? "1 reading" : `${k}${k >= 64 ? "+" : ""} readings`;
    tx(svg, W - 14, H - 8, msg, { anchor: "end", cls: "svg-val", size: 14, fill: k > 1 ? C("--red") : C("--ink") });
    fig._v = { k, first: ps[0] ? ps[0].map((q) => q[0]).join("") : "" };
  }
  const refresh = () => { cancel(); fade = 0; cancel = tween(380, (t) => { fade = t; draw(); }); };
  inp.addEventListener("input", () => { inp.value = inp.value.replace(/[^01]/g, "").slice(0, 14); fade = 1; draw(); });
  mode = F.seg("am-mode", (v) => { mode = v; refresh(); });
  draw(); L.onTheme.push(draw); onResize(draw);
  L.test("ambiguity: 0110 has 4 readings with the Morse-like code, 1 with the prefix-free code", () => {
    const keep = inp.value; inp.value = "0110"; $("am-mode")._pick("bad"); const a = fig._v.k;
    $("am-mode")._pick("good"); const b = fig._v; inp.value = "010101"; $("am-mode")._pick("bad"); const c = fig._v.k;
    inp.value = keep; draw();
    return a === 4 && b.k === 1 && b.first === "ea" && c === 13;
  });
});

/* ---------- shared drawing for the four-letter code trees ---------- */
/** edges and nodes of the tree that a {sym: bits} code spells out, on the fixed grid */
function codeTreeTarget(code, x0, width, y0, rowH) {
  const t = new Map(), paths = new Set([""]);
  Object.values(code).forEach((c) => { for (let i = 1; i <= c.length; i++) paths.add(c.slice(0, i)); });
  paths.forEach((p) => { const q = gridPos(p, x0, width, y0, rowH); t.set("N" + p, { x: q.x, y: q.y, op: 1, p });
    if (p) { const a = gridPos(p.slice(0, -1), x0, width, y0, rowH); t.set("E" + p, { x1: a.x, y1: a.y, x2: q.x, y2: q.y, op: 1, b: p.slice(-1) }); } });
  Object.entries(code).forEach(([s, c]) => { const q = gridPos(c, x0, width, y0, rowH);
    const blocked = Object.entries(code).filter(([s2, c2]) => s2 !== s && c2.startsWith(c)).map(([s2]) => s2);
    t.set("S" + s, { x: q.x, y: q.y, s, blocked: blocked.join(","), op: 1, kid1: paths.has(c + "1") }); });
  return t;
}
function drawCodeTree(g, m, o = {}) {
  const R = o.r || 17, fs = R >= 17 ? 17 : 15;
  for (const [k, e] of m) if (k[0] === "E") {
    line(g, e.x1, e.y1, e.x2, e.y2, { stroke: C("--faint"), "stroke-width": 1.75, opacity: e.op });
    const mx = (e.x1 + e.x2) / 2, my = (e.y1 + e.y2) / 2, right = e.b === "1";
    tx(g, mx + (right ? 9 : -9), my - 2, e.b, { cls: "svg-val", fill: C("--muted"), size: 12, anchor: right ? "start" : "end", op: e.op });
  }
  for (const [k, nd] of m) if (k[0] === "N") circ(g, nd.x, nd.y, 5, { fill: C("--surface"), stroke: C("--faint"), "stroke-width": 1.5, opacity: nd.op });
  for (const [k, s] of m) if (k[0] === "S") {
    const col = C(SYMC[s.s]);
    if (o.blockedRing && s.blocked) circ(g, s.x, s.y, R + 5, { fill: "none", stroke: C("--red"), "stroke-width": 2.5, "stroke-dasharray": "4 3", opacity: s.op });
    circ(g, s.x, s.y, R, { fill: C("--surface"), opacity: s.op });
    circ(g, s.x, s.y, R, { fill: tint(SYMC[s.s], 18), stroke: col, "stroke-width": 2, opacity: s.op });
    tx(g, s.x, s.y + fs * 0.35, s.s, { mono: true, size: fs, weight: 700, fill: col, op: s.op });
    if (o.blockedRing && s.blocked) { const left = s.kid1;   // put the note on the side that has no branch
      tx(g, s.x + (left ? -R - 6 : R + 6), s.y + R + 12, `on ${s.blocked.split(",").join(", ")}'s path`, { fill: C("--red"), size: 12.5, anchor: left ? "end" : "start", op: s.op }); }
  }
}

/* ---------- 5. The two codes as trees ---------- */
L.onReady(() => {
  const fig = $("w-tree"); if (!fig) return;
  const svg = fig.querySelector("svg"); let W = 760, mode = "bad"; const H = 270;
  const go = morph((m) => {
    clear(svg); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    drawCodeTree(svg, m, { blockedRing: true });
    const nb = [...m.values()].filter((s) => s.s && s.blocked).length;
    tx(svg, 14, 24, nb ? `${nb} letters sit on another letter's path` : "every letter is a leaf", { anchor: "start", cls: "svg-val", size: 13.5, fill: nb ? C("--red") : C("--ink") });
    fig._v = { blocked: nb };
  }, 600);
  const update = (instant) => { W = stageW(fig); const pad = W < 500 ? 44 : 90; go(codeTreeTarget(mode === "bad" ? BAD : GOOD, pad, W - 2 * pad, 50, 64), instant); };
  mode = F.seg("tr-mode", (v) => { mode = v; update(); });
  update(true); L.onTheme.push(() => update(true)); onResize(() => update(true));
  L.test("code trees: the Morse-like code has 2 letters on others' paths, the prefix-free code none", () => {
    $("tr-mode")._pick("bad"); const a = fig._v.blocked; $("tr-mode")._pick("good"); const b = fig._v.blocked; $("tr-mode")._pick("bad");
    return a === 2 && b === 0;
  });
});

/* ---------- 6. Decoding is walking down the tree ---------- */
L.onReady(() => {
  const fig = $("w-walk"); if (!fig) return;
  const svg = fig.querySelector("svg"), inp = $("wk-word"); let W = 760; const H = 330;
  const inv = new Map(Object.entries(GOOD).map(([s, c]) => [c, s]));
  const st = { bits: "", pos: 0, path: "", out: "", tok: null };
  let geo, cancel = () => {};
  function draw() {
    clear(svg); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const pad = W < 500 ? 22 : 110; geo = { x0: pad, w: W - 2 * pad, y0: 36, rowH: 58 };
    const m = codeTreeTarget(GOOD, geo.x0, geo.w, geo.y0, geo.rowH);
    // the path walked for the current letter, under everything else
    for (let i = 1; i <= st.path.length; i++) { const a = gridPos(st.path.slice(0, i - 1), geo.x0, geo.w, geo.y0, geo.rowH), b = gridPos(st.path.slice(0, i), geo.x0, geo.w, geo.y0, geo.rowH);
      line(svg, a.x, a.y, b.x, b.y, { stroke: C("--amber"), "stroke-width": 8, "stroke-linecap": "round", opacity: 0.35 }); }
    const R = W < 500 ? 14 : 17;
    drawCodeTree(svg, m, { r: R });
    const p = st.tok || gridPos(st.path, geo.x0, geo.w, geo.y0, geo.rowH);
    circ(svg, p.x, p.y, R + 5, { fill: "none", stroke: C("--amber"), "stroke-width": 3 });
    // the bit tape, and what has been decoded so far
    const n = st.bits.length, cw = Math.min(28, (W - 28) / Math.max(1, n)), x0 = (W - cw * n) / 2, ty = 248;
    for (let i = 0; i < n; i++) { const cur = i === st.pos - 1, done = i < st.pos;
      rect(svg, x0 + i * cw + 1, ty, cw - 2, 28, { fill: cur ? tint("--amber", 25) : C("--sunken"), stroke: cur ? C("--amber") : C("--rule-strong"), "stroke-width": 1 });
      tx(svg, x0 + (i + 0.5) * cw, ty + 19, st.bits[i], { mono: true, size: Math.min(15, cw * 0.65), weight: done ? 700 : 400, fill: done ? C("--ink") : C("--faint") }); }
    tx(svg, W / 2, ty + 56, st.out ? "decoded: " + st.out : n ? "decoded: (nothing yet)" : "type a word made of a, e, n, t", { cls: "svg-val", size: 14 });
  }
  function reset() {
    cancel(); inp.value = inp.value.toLowerCase().replace(/[^aent]/g, "").slice(0, 12);
    st.bits = [...inp.value].map((c) => GOOD[c]).join(""); st.pos = 0; st.path = ""; st.out = ""; st.tok = null; draw();
  }
  function next() {
    if (st.pos >= st.bits.length) return false;
    if (inv.has(st.path)) st.path = "";                 // a letter was finished: back to the top
    const from = gridPos(st.path, geo.x0, geo.w, geo.y0, geo.rowH);
    st.path += st.bits[st.pos++];
    const to = gridPos(st.path, geo.x0, geo.w, geo.y0, geo.rowH);
    if (inv.has(st.path)) st.out += inv.get(st.path);
    cancel(); cancel = tween(260, (t) => { st.tok = { x: lerp(from.x, to.x, t), y: lerp(from.y, to.y, t) }; draw(); }, () => { st.tok = null; draw(); });
    return st.pos < st.bits.length;
  }
  W = stageW(fig);
  F.player({ play: "wk-play", step: "wk-step", reset: "wk-reset" }, next, reset, 2.5);
  inp.addEventListener("input", reset);
  reset(); next(); next(); next(); cancel(); st.tok = null; draw();   // open with the first letter already decoded
  L.onTheme.push(draw); onResize(() => { W = stageW(fig); draw(); });
  L.test("tree walk decodes the encoded word back exactly", () => {
    const keep = inp.value; inp.value = "antenna"; reset(); next(); next(); const mid = st.path;
    while (next() !== false && st.pos < st.bits.length); while (st.pos < st.bits.length) next();
    const ok = st.out === "antenna" && st.bits === "110111100111111110" && mid === "11";
    inp.value = keep; reset(); return ok;
  });
});

/* ---------- 7. The budget: each codeword claims the strings below it ---------- */
L.onReady(() => {
  const fig = $("w-kraft"); if (!fig) return;
  const svg = fig.querySelector("svg"); let W = 760; const H = 360, D = 4, y0 = 34, rowH = 56, by = y0 + D * rowH + 30;
  const code = Object.assign({}, GOOD);
  const PRE = { good: GOOD, bad: BAD, waste: { e: "0", t: "10", a: "110", n: "1110" } };
  const base = layer(svg), hl = layer(svg);    // hl holds the draggable letters and survives redraws
  const disc = {}, pos = {};
  let geo;
  const allPaths = []; for (let d = 1; d <= D; d++) for (let v = 0; v < 1 << d; v++) allPaths.push(v.toString(2).padStart(d, "0"));
  const kraft = () => Object.values(code).reduce((s, c) => s + Math.pow(2, -c.length), 0);
  function geom() { W = stageW(fig); const pad = W < 500 ? 16 : 40; geo = { x0: pad, w: W - 2 * pad }; }
  function draw() {
    base.clear(); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const { x0, w } = geo, cw = w / 16;
    // the full tree of possibilities, faint
    allPaths.forEach((p) => { const a = gridPos(p.slice(0, -1), x0, w, y0, rowH), b = gridPos(p, x0, w, y0, rowH); line(base, a.x, a.y, b.x, b.y, { stroke: C("--rule-strong"), "stroke-width": 1 }); });
    // each codeword's claim: a wedge down to the strings that start with it
    const claims = new Array(16).fill(0);
    Object.entries(code).forEach(([s, c]) => {
      const q = pos[s] || gridPos(c, x0, w, y0, rowH), v = parseInt(c, 2), span = 1 << (D - c.length), lo = v * span, hi = lo + span;
      for (let i = lo; i < hi; i++) claims[i]++;
      L.el("path", { d: `M${q.x},${q.y} L${x0 + hi * cw - 2},${by} L${x0 + lo * cw + 2},${by} Z`, fill: tint(SYMC[s], 10), stroke: "none" }, base);
    });
    for (let i = 0; i < 16; i++) {
      const owners = Object.entries(code).filter(([, c]) => i.toString(2).padStart(4, "0").startsWith(c)).map(([s]) => s);
      const over = owners.length > 1, one = owners.length === 1;
      rect(base, x0 + i * cw + 1, by, cw - 2, 30, { rx: 3, fill: over ? tint("--red", 30) : one ? tint(SYMC[owners[0]], 30) : C("--sunken"), stroke: over ? C("--red") : C("--rule-strong"), "stroke-width": over ? 2 : 1 });
      if (cw >= 36) tx(base, x0 + (i + 0.5) * cw, by + 46, i.toString(2).padStart(4, "0"), { cls: "svg-tick", mono: true, size: 11 });
    }
    const k = kraft(), terms = Object.values(code).map((c) => `1/${1 << c.length}`).join(" + ");
    const kTxt = (k === 1 ? "= 1" : k > 1 ? `= ${F.n(k, 3)} > 1` : `= ${F.n(k, 4)} < 1`);
    tx(base, W - 14, 22, (W < 520 ? "budget used " : terms + " ") + kTxt, { anchor: "end", cls: "svg-val", size: 13.5, fill: k > 1 ? C("--red") : C("--ink") });
    if (cw < 36) tx(base, x0, by + 48, "all 16 four-bit strings", { cls: "svg-tick", anchor: "start" });
    Object.entries(code).forEach(([s, c]) => { const q = pos[s] || gridPos(c, x0, w, y0, rowH); disc[s].setAttribute("transform", `translate(${q.x},${q.y})`); disc[s].setAttribute("aria-valuetext", `${s} = ${c}`); });
    fig._v = { k, overlap: claims.some((x) => x > 1) };
  }
  function nearest(x, y) { let best = null, bd = 1e9;
    allPaths.forEach((p) => { const q = gridPos(p, geo.x0, geo.w, y0, rowH), d = (q.x - x) ** 2 + (q.y - y) ** 2; if (d < bd) { bd = d; best = p; } }); return best; }
  function moveTo(s, p, animate = true) {
    const from = pos[s] || gridPos(code[s], geo.x0, geo.w, y0, rowH), to = gridPos(p, geo.x0, geo.w, y0, rowH); code[s] = p;
    if (!animate) { pos[s] = null; draw(); return; }
    tween(220, (t) => { pos[s] = { x: lerp(from.x, to.x, t), y: lerp(from.y, to.y, t) }; draw(); }, () => { pos[s] = null; draw(); });
  }
  Object.keys(code).forEach((s) => {
    const g = L.el("g", { tabindex: 0, role: "slider", "aria-label": `codeword for ${s}` }, hl);
    circ(g, 0, 0, 16, { fill: C("--surface") }); const ring = circ(g, 0, 0, 16, { "stroke-width": 2.5 });
    const t = L.el("text", { y: 6, "text-anchor": "middle", class: "svg-lab", style: "font-family:var(--mono);font-size:17px;font-weight:700" }, g); t.textContent = s;
    g._paint = () => { ring.setAttribute("fill", tint(SYMC[s], 22)); ring.setAttribute("stroke", C(SYMC[s])); t.setAttribute("fill", C(SYMC[s])); };
    g._paint(); disc[s] = g;
    dragPx(svg, g, (x, y) => { const p = nearest(x, y); if (p !== code[s]) { code[s] = p; draw(); } });
    g.addEventListener("keydown", (e) => { const c = code[s]; let p = null;
      if (e.key === "ArrowUp" && c.length > 1) p = c.slice(0, -1);
      if (e.key === "ArrowDown" && c.length < D) p = c + "0";
      if (e.key === "ArrowLeft") { const v = parseInt(c, 2); if (v > 0) p = (v - 1).toString(2).padStart(c.length, "0"); }
      if (e.key === "ArrowRight") { const v = parseInt(c, 2); if (v < (1 << c.length) - 1) p = (v + 1).toString(2).padStart(c.length, "0"); }
      if (p) { e.preventDefault(); moveTo(s, p); } });
  });
  F.seg("kr-pre", (v) => { Object.entries(PRE[v]).forEach(([s, c]) => moveTo(s, c)); });
  geom(); draw();
  L.onTheme.push(() => { Object.values(disc).forEach((g) => g._paint()); draw(); }); onResize(() => { geom(); draw(); });
  L.test("budget: prefix-free spends exactly 1, Morse-like overspends, wasteful leaves 1/16", () => {
    $("kr-pre")._pick("good"); const a = fig._v; $("kr-pre")._pick("bad"); const b = fig._v; $("kr-pre")._pick("waste"); const c = fig._v;
    moveTo("n", "111", false); const d = fig._v; $("kr-pre")._pick("good");
    return a.k === 1 && !a.overlap && b.k === 1.5 && b.overlap && c.k === 15 / 16 && d.k === 1;
  });
});

/* ---------- 8. Cost as area: drag each letter's code length ---------- */
L.onReady(() => {
  const fig = $("w-cost"); if (!fig) return;
  const svg = fig.querySelector("svg"); let W = 760; const H = 340, base = 210, rowH = 22, MAXL = 7;
  const items = countSyms("mississippi river"), N = 17;
  const HUFF = new Map([...huffman(items).codes].map(([s, c]) => [s, c.length]));
  const len = new Map(items.map((it) => [it.sym, 3]));
  const draw0 = layer(svg), handles = layer(svg); let geo, shown = new Map(items.map((it) => [it.sym, 3]));
  const bitsNow = () => items.reduce((s, it) => s + it.w * len.get(it.sym), 0);
  const budget = () => items.reduce((s, it) => s + Math.pow(2, -len.get(it.sym)), 0);
  const H_ = {};
  function geom() { W = stageW(fig); const x0 = W < 500 ? 40 : 64; geo = { x0, w: W - x0 - 18 }; }
  function draw() {
    draw0.clear(); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const { x0, w } = geo; let x = x0;
    for (let l = 1; l <= MAXL; l++) { line(draw0, x0, base - l * rowH, x0 + w, base - l * rowH, { class: "svg-grid" });
      tx(draw0, x0 - 8, base - l * rowH + 4, l + (l === MAXL && W >= 500 ? " bits" : ""), { cls: "svg-tick", anchor: "end" }); }
    line(draw0, x0, base, x0 + w, base, { class: "svg-axis" });
    items.forEach((it) => {
      const cw = w * it.w / N, l = shown.get(it.sym), h = l * rowH;
      rect(draw0, x + 1, base - h, cw - 2, h, { rx: 2, fill: tint("--blue", 22), stroke: C("--blue"), "stroke-width": 1.5 });
      tx(draw0, x + cw / 2, base + 18, SH(it.sym), { mono: true, size: 14, weight: 650 });
      if (cw >= 28) tx(draw0, x + cw / 2, base + 34, "×" + it.w, { cls: "svg-tick" });
      if (cw >= 30 && h >= 30) tx(draw0, x + cw / 2, base - h / 2 + 5, String(it.w * len.get(it.sym)), { cls: "svg-val", fill: C("--blue"), size: 12.5 });
      const hd = H_[it.sym]; hd.setAttribute("x", x + 3); hd.setAttribute("y", base - h - 5); hd.setAttribute("width", Math.max(6, cw - 6));
      hd.setAttribute("aria-valuetext", `${SH(it.sym)}: ${len.get(it.sym)} bits`);
      x += cw;
    });
    const total = bitsNow(), b = budget();
    tx(draw0, x0 + w, 22, `${total} bits`, { anchor: "end", cls: "svg-val", size: 16, fill: C("--blue") });
    // the budget meter: the whole budget of 1 is 70% of the width; overspending runs past the mark in red
    const my = 286, scale = 0.7 * w; let bx = x0, over = b > 1 + 1e-9;
    tx(draw0, x0, my - 7, "budget", { anchor: "start", cls: "svg-tick" });
    const mark = x0 + scale;
    items.forEach((it) => { const ww = scale * Math.pow(2, -len.get(it.sym)), end = Math.min(bx + ww, x0 + w);
      const a = Math.min(end, mark);   // the part inside the budget, then the part past it
      if (a > bx) rect(draw0, bx + 0.5, my, a - bx - 1, 18, { rx: 2, fill: tint("--blue", 30) });
      if (end > mark) { const b = Math.max(bx, mark); rect(draw0, b + 0.5, my, end - b - 1, 18, { rx: 2, fill: tint("--red", 40), stroke: C("--red"), "stroke-width": 1 }); }
      bx = end; });
    line(draw0, x0 + scale, my - 6, x0 + scale, my + 24, { stroke: C("--ink"), "stroke-width": 2 });
    tx(draw0, x0 + scale, my + 40, "1", { cls: "svg-val", size: 12.5 });
    tx(draw0, x0 + w, my - 7, over ? `used ${F.n(b, 3)}: no prefix-free code` : `used ${F.n(b, 3)}`, { anchor: "end", cls: "svg-val", size: 13, fill: over ? C("--red") : C("--ink") });
    fig._v = { total, b };
  }
  const go = morph((m) => { for (const [s, v] of m) shown.set(s, v.l); draw(); }, 400);
  const setAll = (src) => { src.forEach((l, s) => len.set(s, l)); go(new Map(items.map((it) => [it.sym, { l: len.get(it.sym) }]))); };
  items.forEach((it) => {
    const h = rect(handles, 0, 0, 10, 10, { rx: 4, fill: C("--blue"), tabindex: 0, role: "slider", "aria-label": `code length of ${SH(it.sym)}` });
    h.style.cursor = "ns-resize"; H_[it.sym] = h;
    const set = (l) => { l = clamp(Math.round(l), 1, MAXL); if (l !== len.get(it.sym)) { len.set(it.sym, l); shown.set(it.sym, l); draw(); } };
    dragPx(svg, h, (x, y) => set((base - y) / rowH));
    h.addEventListener("keydown", (e) => { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); set(len.get(it.sym) + (e.key === "ArrowUp" ? 1 : -1)); } });
  });
  F.seg("co-pre", (v) => setAll(v === "huff" ? HUFF : new Map(items.map((it) => [it.sym, 3]))));
  geom(); go(new Map(items.map((it) => [it.sym, { l: 3 }])), true);
  L.onTheme.push(() => { Object.values(H_).forEach((h) => h.setAttribute("fill", C("--blue"))); draw(); }); onResize(() => { geom(); draw(); });
  L.test("cost as area: fixed 3 bits = 51 within budget; i at 2 bits = 46 but over budget; Huffman = 46 within budget", () => {
    $("co-pre")._pick("fixed"); const a = { ...fig._v };
    H_["i"].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown" })); const b = { ...fig._v };
    $("co-pre")._pick("huff"); const c = { ...fig._v }; $("co-pre")._pick("fixed");
    return a.total === 51 && a.b === 1 && b.total === 46 && b.b > 1 && c.total === 46 && Math.abs(c.b - 1) < 1e-12;
  });
});

/* ---------- 9. Huffman's algorithm, one merge at a time ---------- */
L.onReady(() => {
  const fig = $("w-huff"); if (!fig) return;
  const svg = fig.querySelector("svg"); let W = 760, Hh = 300;
  let Hf = null, k = 0, geo = null;
  const go = morph(render, 520);
  function render(m) {
    clear(svg); svg.setAttribute("viewBox", `0 0 ${W} ${Hh}`);
    if (!Hf || !Hf.leaves.length) { tx(svg, W / 2, 60, "type something below", { cls: "svg-tick" }); return; }
    const forest = Hf.states[k], { r, f, showCode } = geo, nextTwo = k < Hf.merges.length ? [forest[0], forest[1]] : [];
    const made = k > 0 ? Hf.merges[k - 1].n : null;
    // boxes around the two lightest trees: they are merged next
    nextTwo.forEach((t) => { const ids = []; const c = (n) => { ids.push(n.id); kids(n).forEach(c); }; c(t);
      const ps = ids.map((id) => m.get(id)).filter(Boolean); if (!ps.length) return;
      const xa = Math.min(...ps.map((p) => p.x)) - r - 5, xb = Math.max(...ps.map((p) => p.x)) + r + 5, ya = Math.min(...ps.map((p) => p.y)) - r - 6, yb = Math.max(...ps.map((p) => p.y)) + r + (showCode ? 34 : 20);
      rect(svg, xa, ya, xb - xa, yb - ya, { rx: 10, fill: "none", stroke: C("--amber"), "stroke-width": 1.5, "stroke-dasharray": "5 4" }); });
    // edges, then nodes
    const all = []; forest.forEach((t) => { const c = (n) => { all.push(n); kids(n).forEach(c); }; c(t); });
    all.forEach((n) => kids(n).forEach((c, i) => { const a = m.get(n.id), b = m.get(c.id); if (!a || !b) return;
      line(svg, a.x, a.y, b.x, b.y, { stroke: C("--faint"), "stroke-width": 1.5 });
      if (geo.unit >= 30) tx(svg, (a.x + b.x) / 2 + (i ? 7 : -7), (a.y + b.y) / 2 - 2, String(i), { cls: "svg-val", fill: C("--muted"), size: 11, anchor: i ? "start" : "end" }); }));
    const codes = new Map(); forest.forEach((t) => { const w = (n, c) => { if (n.leaf) codes.set(n.id, c); else { w(n.left, c + "0"); w(n.right, c + "1"); } }; w(t, ""); });
    all.forEach((n) => { const p = m.get(n.id); if (!p) return;
      if (n.leaf) {
        circ(svg, p.x, p.y, r, { fill: C("--surface"), stroke: C("--ink"), "stroke-width": 1.75 });
        tx(svg, p.x, p.y + f * 0.36, SH(n.sym), { mono: true, size: f, weight: 700 });
        tx(svg, p.x, p.y + r + 13, String(n.w), { cls: "svg-tick", size: Math.min(12, f) });
        const c = codes.get(n.id); if (showCode && c) tx(svg, p.x, p.y + r + 28, c, { cls: "svg-val", mono: true, size: 12, fill: C("--blue") });
      } else {
        const isNew = n === made;
        circ(svg, p.x, p.y, r * 0.86, { fill: C("--surface") });
        circ(svg, p.x, p.y, r * 0.86, { fill: isNew ? tint("--amber", 22) : C("--surface"), stroke: isNew ? C("--amber") : C("--faint"), "stroke-width": isNew ? 2.5 : 1.5 });
        tx(svg, p.x, p.y + f * 0.33, String(n.w), { cls: "svg-val", size: Math.min(13, f * 0.9), fill: isNew ? C("--amber") : C("--muted") });
      } });
    F.set("hf-pos", `${k} of ${Hf.merges.length}`);
    F.set("hf-sum", Hf.merges.slice(0, k).reduce((s, q) => s + q.n.w, 0));
  }
  function target() {
    const forest = Hf.states[k], m = new Map(); let x = (W - geo.unit * Hf.leaves.length) / 2;
    forest.forEach((t) => { layoutTree(t, x, geo.unit, 30, geo.rowH, m); x += slotsOf(t) * geo.unit; });
    // every tree hangs from the same top line; deeper trees just reach further down
    for (const [id, p] of m) m.set(id, { x: p.x, y: p.y, op: 1 });
    return m;
  }
  function rebuild() {
    W = stageW(fig); Hf = huffman(countSyms(Text.v)); k = Math.min(k, Hf.merges.length);
    const N = Hf.leaves.length; if (!N) { go(new Map(), true); return; }
    const unit = Math.min(74, (W - 20) / N), maxD = depthOf(Hf.root);
    const f = Math.max(10, Math.min(16, unit * 0.45)), r = Math.max(8, Math.min(16, unit * 0.36));
    const maxCode = Math.max(...[...Hf.codes.values()].map((c) => c.length));
    const showCode = unit >= maxCode * 7.4 + 4;
    const rowH = Math.max(34, Math.min(62, 380 / Math.max(1, maxD)));
    geo = { unit, f, r, rowH, showCode };
    Hh = 30 + maxD * rowH + r + (showCode ? 40 : 24);
    go(target(), true);
  }
  const reset = () => { k = 0; go(target()); };
  const next = () => { if (!Hf || k >= Hf.merges.length) return false; k++; go(target()); return k < Hf.merges.length; };
  F.player({ play: "hf-play", step: "hf-step", reset: "hf-reset" }, next, reset, 1.4);
  $("hf-back").addEventListener("click", () => { if (k > 0) { k--; go(target()); } });
  k = 4; Text.subs.push(() => { k = 0; rebuild(); }); rebuild();   // open part-way, with a few trees already built
  L.onTheme.push(() => go(target(), true)); onResize(rebuild);
  L.test("huffman: mississippi river takes 7 merges and 46 bits, the sum of the merge weights", () => {
    const keep = Text.v; Text.set("mississippi river"); next(); const one = $("hf-sum").textContent;
    while (next() !== false && k < Hf.merges.length); while (k < Hf.merges.length) next();
    const items = countSyms(Text.v), bits = items.reduce((s, it) => s + it.w * Hf.codes.get(it.sym).length, 0);
    const ok = Hf.merges.length === 7 && $("hf-sum").textContent === "46" && bits === 46 && one === "2" && svg.querySelectorAll("circle").length === 8 + 2 * 7;
    Text.set(keep); return ok;
  });
});

/* ---------- 10. The exchange argument: swap letters on a fixed tree shape ---------- */
L.onReady(() => {
  const fig = $("w-swap"); if (!fig) return;
  const svg = fig.querySelector("svg"); let W = 760; const H = 352;
  const items = countSyms("mississippi river"), cnt = new Map(items.map((it) => [it.sym, it.w]));
  const root = huffman(items).root, leaves = []; const coll = (n) => { if (n.leaf) leaves.push(n); else { coll(n.left); coll(n.right); } }; coll(root);
  const where = new Map();   // leaf id -> symbol sitting there
  const lay = new Map(); let sel = null;
  const base = layer(svg), top = layer(svg);
  const depth = (id) => lay.get(id).d;
  const total = () => leaves.reduce((s, l) => s + cnt.get(where.get(l.id)) * depth(l.id), 0);
  const order = () => leaves.slice().sort((a, b) => depth(a.id) - depth(b.id) || lay.get(a.id).x - lay.get(b.id).x);
  const best = () => order().forEach((l, i) => where.set(l.id, items[i].sym));
  const worst = () => order().forEach((l, i) => where.set(l.id, items[items.length - 1 - i].sym));
  const groups = new Map();
  const go = morph((m) => {
    for (const [s, p] of m) { const g = groups.get(s); g.setAttribute("transform", `translate(${p.x},${p.y})`); g._ring.setAttribute("stroke", s === sel ? C("--amber") : C("--ink")); g._ring.setAttribute("stroke-width", s === sel ? 3.5 : 1.75); }
  }, 520);
  function geom() {
    W = stageW(fig); const pad = W < 500 ? 34 : 70;
    lay.clear(); layoutTree(root, pad, (W - pad - 10) / leaves.length, 34, 60, lay);
  }
  function drawBase() {
    base.clear(); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    for (let d = 1; d <= 4; d++) tx(base, 6, 34 + d * 60 + 5, W < 500 ? `${d}` : `${d} bit${d > 1 ? "s" : ""}`, { cls: "svg-tick", anchor: "start" });
    const ed = (n) => kids(n).forEach((c) => { const a = lay.get(n.id), b = lay.get(c.id); line(base, a.x, a.y, b.x, b.y, { stroke: C("--faint") }); ed(c); }); ed(root);
    const inner = (n) => { if (n.leaf) return; const a = lay.get(n.id); circ(base, a.x, a.y, 5, { fill: C("--surface"), stroke: C("--faint"), "stroke-width": 1.5 }); kids(n).forEach(inner); }; inner(root);
    const T = total(), diff = T - 46;
    tx(base, W - 12, H - 10, `${T} bits` + (diff ? `, ${diff} more than Huffman` : ", same as Huffman"), { anchor: "end", cls: "svg-val", size: 14, fill: C("--blue") });
    fig._v = { T };
  }
  function place(instant) { drawBase(); go(new Map(leaves.map((l) => { const p = lay.get(l.id); return [where.get(l.id), { x: p.x, y: p.y }]; })), instant); }
  items.forEach((it) => {
    const g = L.el("g", { tabindex: 0, role: "button", "aria-label": `letter ${SH(it.sym)}, count ${it.w}` }, top); g.style.cursor = "pointer";
    circ(g, 0, 0, 17, { fill: C("--surface") }); g._ring = circ(g, 0, 0, 17, { fill: "none" });
    g._t = L.el("text", { y: 6, "text-anchor": "middle", class: "svg-lab", style: "font-family:var(--mono);font-size:16px;font-weight:700" }, g); g._t.textContent = SH(it.sym);
    g._c = L.el("text", { y: 34, "text-anchor": "middle", class: "svg-tick" }, g); g._c.textContent = "×" + it.w;
    g._paint = () => { g._t.setAttribute("fill", C("--ink")); g.firstChild.setAttribute("fill", C("--surface")); };
    g._paint(); groups.set(it.sym, g);
    const pick = () => {
      if (!sel) { sel = it.sym; place(true); return; }
      if (sel === it.sym) { sel = null; place(true); return; }
      const la = leaves.find((l) => where.get(l.id) === sel), lb = leaves.find((l) => where.get(l.id) === it.sym);
      where.set(la.id, it.sym); where.set(lb.id, sel); sel = null; place();
    };
    g.addEventListener("click", pick); g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
  });
  F.seg("sw-pre", (v) => { sel = null; (v === "best" ? best : worst)(); place(); });
  geom(); worst(); place(true);
  L.onTheme.push(() => { groups.forEach((g) => g._paint()); place(true); }); onResize(() => { geom(); place(true); });
  L.test("exchange: common-deepest costs 62, one swap lowers it, rarest-deepest gives Huffman's 46", () => {
    $("sw-pre")._pick("worst"); const a = fig._v.T;
    groups.get("i").dispatchEvent(new MouseEvent("click")); groups.get(where.get(order()[0].id)).dispatchEvent(new MouseEvent("click")); const b = fig._v.T;
    $("sw-pre")._pick("best"); const c = fig._v.T; $("sw-pre")._pick("worst");
    return a === 62 && b < a && c === 46;
  });
});

/* ---------- 11. Your text, encoded, against the entropy floor ---------- */
L.onReady(() => {
  const S = stripFigure("w-enc", "en-mode", "en-total", { floor: true, after: (text, total) => {
    const items = countSyms(text), n = Math.max(1, text.length);
    F.set("en-H", F.n(entropy(items), 3)); F.set("en-bps", F.n(total / n, 3));
  } });
  if (!S) return;
  L.test("encoder: the Huffman bits decode back to the text and H ≤ bits/char < H + 1", () => {
    const keep = Text.v; Text.set("mississippi river"); S.pick("huff");
    const bits = [...S.st.cells.values()].map((c) => c.bits).join(""), { codes } = huffman(countSyms(Text.v));
    const inv = new Map([...codes].map(([s, c]) => [c, s])); let out = "", cur = "";
    for (const b of bits) { cur += b; if (inv.has(cur)) { out += inv.get(cur); cur = ""; } }
    const Hs = entropy(countSyms(Text.v)), bps = S.st.total / 17;
    const ok = out === "mississippi river" && S.st.total === 46 && bps >= Hs && bps < Hs + 1 && Math.abs(S.st.floorBits - 45.877) < 0.01;
    Text.set(keep); return ok;
  });
});

/* ---------- 12. Skew: from uniform to very lopsided ---------- */
L.onReady(() => {
  const fig = $("w-skew"); if (!fig) return;
  const svg = fig.querySelector("svg"), syms = "ABCDEFGH".split(""), sl = $("sk-s");
  const dist = (s) => { const r = 1 - 0.95 * s, w = syms.map((_, i) => Math.pow(r, i)), z = w.reduce((a, b) => a + b, 0); return syms.map((sym, i) => ({ sym, w: w[i] / z })); };
  const stats = (s) => { const it = dist(s), h = huffman(it); return { it, codes: h.codes, H: entropy(it), L: avgLen(it, h.codes) }; };
  const curve = []; for (let i = 0; i <= 100; i++) { const q = stats(i / 100); curve.push([i / 100, q.H, q.L]); }
  let s = 0.5, W = 760, P, bars, lay2, hd;
  const TOPH = 200, BOTH = 300;
  function setup() {
    W = stageW(fig); clear(svg); svg.setAttribute("viewBox", `0 0 ${W} ${TOPH + BOTH}`);
    bars = layer(svg);
    const inner = L.el("svg", { x: 0, y: TOPH, width: W, height: BOTH }, svg);
    P = L.plot(inner, { xmin: 0, xmax: 1, ymin: 0, ymax: 3.4, w: W, h: BOTH, pad: 40, ticks: "edge" });
    const st = P.layer(); st.clear();
    F.poly(P, curve.map((c) => [c[0], c[2]]), { stroke: C("--amber"), "stroke-width": 2.5 }, st);
    F.poly(P, curve.map((c) => [c[0], c[1]]), { stroke: C("--teal"), "stroke-width": 2.5 }, st);
    P.line(0, 3, 1, 3, { stroke: C("--faint"), "stroke-dasharray": "6 5", "stroke-width": 1.5 }, st);
    const labs = P.unclipped();
    F.label(P, 0.03, 3.12, "fixed 3-bit code", C("--muted"), labs);
    tx(labs, 40, 28, "bits per symbol", { cls: "svg-tick", anchor: "start" });
    lay2 = P.layer();
    hd = F.handle(P, C("--amber"), (x) => { s = clamp(Math.round(x * 100) / 100, 0, 1); sl.value = s; const o = document.querySelector('output[for="sk-s"]'); if (o) o.textContent = s.toFixed(2); draw(); return [s, stats(s).L]; }, "skew");
  }
  function draw() {
    const q = stats(s); bars.clear(); lay2.clear();
    const x0 = 40, slot = (W - 80) / 8, bw = Math.min(46, slot * 0.7), base = TOPH - 30, hmax = 120;
    line(bars, x0, base, W - 40, base, { class: "svg-axis" });
    q.it.forEach((it, i) => { const cx = x0 + slot * (i + 0.5), h = hmax * it.w / q.it[0].w, l = q.codes.get(it.sym).length;
      rect(bars, cx - bw / 2, base - h, bw, Math.max(h, 0.8), { rx: 3, fill: C("--blue"), "fill-opacity": 0.75 });
      tx(bars, cx, base + 18, it.sym, { mono: true, size: 14, weight: 650 });
      tx(bars, cx, base - h - 8, W < 500 ? `${l}b` : `${l} bit${l > 1 ? "s" : ""}`, { cls: "svg-val", size: 12.5, fill: C("--amber") }); });
    tx(bars, x0, 18, `top symbol: p = ${F.n(q.it[0].w, 2)}`, { anchor: "start", cls: "svg-val", size: 12.5, fill: C("--muted") });
    P.line(s, 0, s, 3.4, { stroke: C("--faint"), "stroke-width": 1 }, lay2);
    // name the two curves well away from the moving point
    // above-right of a falling curve and below-left of it are both empty
    const li = s > 0.6 ? 40 : 74, lx = li / 100;
    F.label(P, lx + 0.01, curve[li][2] + 0.24, "Huffman", C("--amber"), lay2, "start");
    F.label(P, lx - 0.01, curve[li][1] - 0.3, "entropy H", C("--teal"), lay2, "end");
    P.dot(s, q.H, 5, { fill: C("--teal") }, lay2);
    // the curves fall to the right: the space above-right of the point and below-left of it is empty
    const rt = s < 0.86, lf = s > 0.14;
    F.val(P, rt ? s + 0.025 : s - 0.025, q.L + 0.24, F.n(q.L, 2), C("--amber"), lay2, rt ? "start" : "end");
    F.val(P, lf ? s - 0.025 : s + 0.025, q.H - 0.32, F.n(q.H, 2), C("--teal"), lay2, lf ? "end" : "start");
    hd.place(s, q.L, C("--amber"));
    fig._v = { H: q.H, L: q.L };
  }
  setup();
  L.slider(sl, (v) => { s = v; draw(); }, (v) => v.toFixed(2));
  L.onTheme.push(() => { setup(); draw(); }); onResize(() => { setup(); draw(); });
  L.test("skew: uniform gives L = H = 3; very skewed keeps H ≤ L < H + 1 with a visible gap", () => {
    F.fire(sl, 0); const a = fig._v; F.fire(sl, 1); const b = fig._v; F.fire(sl, 0.5);
    return Math.abs(a.L - 3) < 1e-9 && Math.abs(a.H - 3) < 1e-9 && b.L >= b.H && b.L < b.H + 1 && b.L - b.H > 0.3 && curve.every(([, Hh, Lh]) => Lh >= Hh - 1e-9 && Lh < Hh + 1);
  });
});

/* ---------- LZ77 (shared by figures 13 and 14) ---------- */
function lz77(s, minLen = 3, maxLen = 258, win = 32768) {
  const out = []; let i = 0;
  while (i < s.length) {
    let bl = 0, bd = 0;
    for (let j = Math.max(0, i - win); j < i; j++) {
      let l = 0; while (l < maxLen && i + l < s.length && s[j + l] === s[i + l]) l++;
      if (l > bl || (l === bl && l > 0 && i - j < bd)) { bl = l; bd = i - j; }
    }
    if (bl >= minLen) { out.push({ d: bd, len: bl, at: i }); i += bl; } else { out.push({ lit: s[i], at: i }); i++; }
  }
  return out;
}
const unlz = (tokens) => { let s = ""; for (const t of tokens) { if (t.lit !== undefined) s += t.lit; else for (let k = 0; k < t.len; k++) s += s[s.length - t.d]; } return s; };
const LZT = { v: '<li><a href="/docs">docs</a></li><li><a href="/blog">blog</a></li>', subs: [],
  set(v) { this.v = v.replace(/[^\x20-\x7e]/g, "").slice(0, 96); document.querySelectorAll("input.lzin").forEach((i) => { if (i.value !== this.v) i.value = this.v; }); this.subs.forEach((f) => f()); } };
L.onReady(() => {
  document.querySelectorAll("input.lzin").forEach((i) => { i.maxLength = 96; i.value = LZT.v; i.addEventListener("input", () => LZT.set(i.value)); });
  document.querySelectorAll("[data-lz]").forEach((b) => (b.onclick = () => LZT.set(b.dataset.lz === "random" ? randomLetters(90) : b.dataset.lz)));
});

/* ---------- 13. LZ77, one token at a time ---------- */
L.onReady(() => {
  const fig = $("w-lz"); if (!fig) return;
  const svg = fig.querySelector("svg"); let W = 760, Hh = 300;
  let T = [], k = 0, sel = -1, fly = null, cancel = () => {}, geo;
  function layout() {
    W = stageW(fig); const s = LZT.v, cw = W < 500 ? 21 : 24, perRow = Math.floor((W - 24) / cw), rows = Math.max(1, Math.ceil(s.length / perRow));
    const cell = (i) => ({ x: 12 + (i % perRow) * cw, y: 44 + Math.floor(i / perRow) * 40 });
    // token chips, laid out once for the whole list so nothing jumps while stepping
    const ty0 = 44 + rows * 40 + 20; let x = 12, y = ty0; const chips = [];
    T.forEach((t) => { const w = t.d ? 18 + (`${t.d},${t.len}`.length) * 7.8 + 12 : 22; if (x + w > W - 12) { x = 12; y += 32; } chips.push({ x, y, w }); x += w + 4; });
    geo = { cw, cell, chips, ty0 }; Hh = (chips.length ? chips[chips.length - 1].y : ty0) + 36;
  }
  function draw() {
    clear(svg); svg.setAttribute("viewBox", `0 0 ${W} ${Hh}`);
    const s = LZT.v, { cw, cell, chips } = geo, done = k ? T[k - 1].at + (T[k - 1].d ? T[k - 1].len : 1) : 0, t = T[sel];
    const src = t && t.d ? [t.at - t.d, t.at - t.d + t.len] : null, dst = t && t.d ? [t.at, t.at + t.len] : null;
    [...s].forEach((ch, i) => { const p = cell(i), isSrc = src && i >= src[0] && i < src[1], isDst = dst && i >= dst[0] && i < dst[1];
      rect(svg, p.x + 1, p.y, cw - 2, 30, { rx: 3, fill: isDst ? tint("--amber", 22) : isSrc ? tint("--purple", 16) : C("--sunken"),
        stroke: isDst ? C("--amber") : isSrc ? C("--purple") : C("--rule"), "stroke-width": isDst || isSrc ? 1.75 : 1 });
      const hidden = fly && isDst;   // letters being copied are drawn in flight instead
      if (!hidden) tx(svg, p.x + cw / 2, p.y + 20, SH(ch), { mono: true, size: 14, weight: 600, fill: i < done ? C("--ink") : C("--faint") }); });
    if (src) { const a = cell(src[0]), b = cell(dst[0]), ax = a.x + cw / 2, bx = b.x + cw / 2, lift = 26 + Math.min(40, Math.abs(bx - ax) / 6);
      const sameRow = a.y === b.y, ctl = sameRow ? `${(ax + bx) / 2},${a.y - (a.y < 50 ? lift : 18)}` : `${(ax + bx) / 2},${Math.min(a.y, b.y) - 10}`;
      L.el("path", { d: `M${ax},${a.y} Q${ctl} ${bx},${b.y}`, fill: "none", stroke: C("--purple"), "stroke-width": 1.75, "marker-end": "" }, svg);
      circ(svg, bx, b.y, 3, { fill: C("--purple") }); }
    if (fly) fly.forEach((f) => tx(svg, f.x, f.y, f.ch, { mono: true, size: 14, weight: 700, fill: C("--amber") }));
    T.slice(0, k).forEach((q, i) => { const c = chips[i], on = i === sel;
      const g = L.el("g", q.d ? { role: "button", tabindex: 0, "aria-label": `back-reference distance ${q.d} length ${q.len}` } : {}, svg);
      rect(g, c.x, c.y, c.w, 26, { rx: 5, fill: on && q.d ? C("--amber") : q.d ? tint("--amber", 12) : C("--surface"), stroke: q.d ? C("--amber") : C("--rule-strong") });
      tx(g, c.x + c.w / 2, c.y + 18, q.d ? `↶${q.d},${q.len}` : SH(q.lit), { mono: true, size: 13, weight: 600, nohalo: on && q.d, fill: on && q.d ? C("--surface") : q.d ? C("--amber") : C("--ink") });
      if (q.d) { g.style.cursor = "pointer"; const pick = () => { sel = i; draw(); }; g.addEventListener("click", pick); g.addEventListener("keydown", (e) => { if (e.key === "Enter") pick(); }); } });
    const lits = T.slice(0, k).filter((q) => !q.d).length;
    F.set("lz-tok", `${k} of ${T.length}`); F.set("lz-lit", lits); F.set("lz-ref", k - lits);
  }
  function rerun() { cancel(); fly = null; T = lz77(LZT.v); k = 0; sel = -1; layout(); draw(); }
  function next() {
    if (k >= T.length) return false;
    const t = T[k++]; sel = k - 1; cancel(); fly = null;
    if (t.d) { const { cw, cell } = geo;
      const from = Array.from({ length: t.len }, (_, j) => cell(t.at - t.d + j)), to = Array.from({ length: t.len }, (_, j) => cell(t.at + j));
      const chars = LZT.v.slice(t.at, t.at + t.len);
      cancel = tween(520, (u) => { fly = from.map((a, j) => ({ x: lerp(a.x, to[j].x, u) + cw / 2, y: lerp(a.y, to[j].y, u) + 20 - Math.sin(Math.PI * u) * 18, ch: SH(chars[j]) })); draw(); }, () => { fly = null; draw(); });
    } else draw();
    return k < T.length;
  }
  F.player({ play: "lz-play", step: "lz-step", reset: "lz-reset" }, next, rerun, 1.5);
  LZT.subs.push(rerun); rerun();
  // open on the first back-reference, so the figure shows the idea before anyone touches it
  while (k < T.length && !T[k].d) next(); if (k < T.length) next(); cancel(); fly = null; draw();
  L.onTheme.push(draw); onResize(() => { layout(); draw(); });
  L.test("LZ77: tokens decode to the input; 'abcabcabcabc' uses one overlapping copy", () => {
    const keep = LZT.v; LZT.set("abcabcabcabc"); while (next() !== false && k < T.length); while (k < T.length) next();
    const ok = unlz(T) === "abcabcabcabc" && T.length === 4 && T[3].d === 3 && T[3].len === 9 && $("lz-ref").textContent === "1";
    LZT.set(keep); return ok && unlz(T) === keep;
  });
});

/* ---------- 14. What LZ77 buys before Huffman runs: a DEFLATE-style bit count ---------- */
/* Length and distance codes as in RFC 1951 §3.2.5: a Huffman-coded symbol picks a range, extra raw bits pick the value. */
function lenCode(l) {                      // 3..258 -> [symbol, extra bits]
  if (l === 258) return [285, 0];
  if (l <= 10) return [254 + l, 0];
  let base = 11, sym = 265;
  for (let eb = 1; eb <= 5; eb++) for (let j = 0; j < 4; j++) { const span = 1 << eb; if (l < base + span) return [sym, eb]; base += span; sym++; }
  return [284, 5];
}
function distCode(d) {                     // 1..32768 -> [symbol, extra bits]
  if (d <= 4) return [d - 1, 0];
  let base = 5, sym = 4;
  for (let eb = 1; eb <= 13; eb++) for (let j = 0; j < 2; j++) { const span = 1 << eb; if (d < base + span) return [sym, eb]; base += span; sym++; }
  return [29, 13];
}
const huffBits = (counts) => { const items = [...counts].map(([sym, w]) => ({ sym: String(sym), w })); if (!items.length) return 0; const { codes } = huffman(items); return items.reduce((s, it) => s + it.w * codes.get(it.sym).length, 0); };
function deflateBits(s) {
  const T = lz77(s), ll = new Map(), dd = new Map(); let extra = 0;
  const inc = (m, k) => m.set(k, (m.get(k) || 0) + 1);
  T.forEach((t) => { if (t.d) { const [a, ea] = lenCode(t.len), [b, eb] = distCode(t.d); inc(ll, a); inc(dd, b); extra += ea + eb; } else inc(ll, t.lit.charCodeAt(0)); });
  inc(ll, 256);                            // end of block
  return huffBits(ll) + huffBits(dd) + extra;
}
L.onReady(() => {
  const fig = $("w-deflate"); if (!fig) return;
  const svg = fig.querySelector("svg"); let W = 760; const H = 190;
  const ROWS = [["raw", "8 bits per character"], ["huff", "Huffman on characters"], ["defl", "LZ77, then Huffman"]];
  const go = morph((m) => {
    clear(svg); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const x0 = 14, max = m.get("raw").v || 1, w = W - x0 - 90;
    ROWS.forEach(([k, name], i) => { const r = m.get(k), y = 28 + i * 56, col = k === "defl" ? C("--amber") : k === "huff" ? C("--blue") : C("--faint");
      tx(svg, x0, y - 6, name, { anchor: "start", size: 13.5, fill: C("--muted") });
      rect(svg, x0, y, w * r.v / max, 22, { rx: 3, fill: col, "fill-opacity": 0.8 });
      tx(svg, x0 + w * r.v / max + 8, y + 16, `${Math.round(r.v)} bits`, { anchor: "start", cls: "svg-val", size: 13, fill: col === C("--faint") ? C("--muted") : col }); });
  }, 380);
  function update(instant) {
    W = stageW(fig); const s = LZT.v, n = s.length;
    const v = { raw: 8 * n, huff: n ? huffBits(new Map(countSyms(s).map((it) => [it.sym, it.w]))) : 0, defl: n ? deflateBits(s) : 0 };
    fig._v = v; go(new Map(Object.entries(v).map(([k, x]) => [k, { v: x }])), instant);
  }
  LZT.subs.push(() => update()); update(true);
  L.onTheme.push(() => update(true)); onResize(() => update(true));
  L.test("DEFLATE-style count: repeats shrink far below Huffman alone; code tables match RFC 1951", () => {
    const keep = LZT.v; LZT.set("ab".repeat(40)); const a = fig._v; LZT.set(keep);
    const tables = lenCode(3)[0] === 257 && lenCode(11).join() === "265,1" && lenCode(130).join() === "280,4" && lenCode(257).join() === "284,5"
      && distCode(5).join() === "4,1" && distCode(32768).join() === "29,13" && distCode(24577).join() === "29,13" && distCode(24576).join() === "28,13";
    return tables && a.raw === 640 && a.huff === 80 && a.defl < 40;
  });
});

/* ---------- 15. No compressor shrinks every file: count them ---------- */
L.onReady(() => {
  const fig = $("w-pigeon"); if (!fig) return;
  const svg = fig.querySelector("svg"), sl = $("pg-n"); let W = 760; const H = 420;
  let n = 3, k = 0, grow = 1, cancel = () => {};
  const files = () => Array.from({ length: 1 << n }, (_, v) => v.toString(2).padStart(n, "0"));
  const shorter = () => { const out = ["(empty)"]; for (let l = 1; l < n; l++) for (let v = 0; v < 1 << l; v++) out.push(v.toString(2).padStart(l, "0")); return out; };
  function draw() {
    clear(svg); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const L1 = files(), R = shorter(), rowH = 22, y0 = 46 + (16 - L1.length) * rowH / 2;
    const xl = W < 500 ? 60 : 170, xr = W < 500 ? W - 150 : W - 260;
    const ry0x = 46 + (16 - (1 << n) + 1) * rowH / 2;
    const nar = W < 500;
    tx(svg, nar ? 12 : xl, y0 - 22, `${L1.length} files of ${n} bits`, { anchor: nar ? "start" : "end", size: 13.5 });
    tx(svg, nar ? W - 12 : xr, ry0x - 22, `${R.length} shorter files`, { anchor: nar ? "end" : "start", size: 13.5 });
    const ry0 = 46 + (16 - R.length) * rowH / 2, used = new Map();
    L1.forEach((f, i) => tx(svg, xl, y0 + i * rowH + 5, f, { anchor: "end", mono: true, size: 13, fill: i < k ? C("--ink") : C("--faint") }));
    R.forEach((f, j) => tx(svg, xr, ry0 + j * rowH + 5, f, { anchor: "start", mono: true, size: 13, fill: C("--ink") }));
    for (let i = 0; i < k; i++) {
      const j = i < R.length ? i : R.length >> 1, clash = i >= R.length, last = i === k - 1, g = last ? grow : 1;
      const ya = y0 + i * rowH, yb = ry0 + j * rowH, xa = xl + 8, xb = xr - 8;
      const xe = lerp(xa, xb, g), ye = lerp(ya, yb, g);
      line(svg, xa, ya, xe, ye, { stroke: clash ? C("--red") : C("--blue"), "stroke-width": clash ? 2.5 : 1.5, opacity: clash ? 1 : 0.7 });
      if (clash && g === 1) { circ(svg, xb + 2, yb, 4, { fill: C("--red") });
        tx(svg, xr + R[j].length * 8 + 12, yb + 5, "already taken", { anchor: "start", fill: C("--red"), size: 13 }); }
      used.set(j, (used.get(j) || 0) + 1);
    }
    fig._v = { left: L1.length, right: R.length, k, clash: k > R.length };
  }
  function reset() { cancel(); k = 0; grow = 1; draw(); }
  function next() { if (k >= (1 << n)) return false; k++; cancel(); cancel = tween(300, (t) => { grow = t; draw(); }); return k < (1 << n); }
  F.player({ play: "pg-play", step: "pg-step", reset: "pg-reset" }, next, reset, 3);
  L.slider(sl, (v) => { n = v; W = stageW(fig); reset(); for (let i = 0; i < (1 << n) - 2; i++) k++; grow = 1; draw(); }, (v) => String(v));
  L.onTheme.push(draw); onResize(() => { W = stageW(fig); draw(); });
  L.test("counting: 2^n files but only 2^n − 1 shorter ones, so the last mapping collides", () => {
    F.fire(sl, 3); $("pg-reset").click(); for (let i = 0; i < 8; i++) next(); const a = fig._v;
    F.fire(sl, 1); $("pg-reset").click(); next(); const b = fig._v; next(); const c = fig._v; F.fire(sl, 3);
    return a.left === 8 && a.right === 7 && a.clash && b.right === 1 && !b.clash && c.clash;
  });
});
