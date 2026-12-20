#!/usr/bin/env python3
"""Extract every checkable claim from a lesson into a ledger that must be filled in before delivery.

Usage:  python3 claim_audit.py FILE [FILE ...] [--out LEDGER.md] [--json]
        (.html, .md, .tex, .typ, .ipynb, .txt)

A prose lint catches tells; it cannot tell whether a sentence is true. This script finds the sentences that
make a claim someone could check, and writes them as a table with two empty columns, `source` and `status`.
The author (or an auditor agent) fills them in:

  source   how the claim was checked: the code or widget state that prints it ("w5-trace state 'round 10' readout"),
           a script run in this session, a numbered derivation step, a solved exercise, or a retrieved citation
  status   ok / fixed (old → new) / reworded as observation / cut

Claim kinds (a sentence may have several):
  NUM      contains a number or percentage: recompute it
  CMP      a comparison ("lower than", "beats", "twice"): recompute both sides
  CAUSE    a causal or universal claim ("because", "so", "always", "never", "guarantees"): check the reason is the real one
  FIG      describes what a figure, slider or readout shows: open that state and read the actual values
  GEN      a general statement about practice or other data ("in practice", "usually", "on many data sets"): needs a
           citation, or reword it as an observation on this lesson's data
  ANS      an exercise's expected answer (data-ans, answer keys): solve it independently, by a different route
  INSIGHT  a figure's data-insight: the figure must actually make it visible

Nothing here is judged automatically; the point is that no claim is skipped because nobody listed it.
"""
import json, re, sys
from html.parser import HTMLParser
from pathlib import Path

KINDS = {
    "CMP": r"\b(?:more|less|fewer|better|worse|higher|lower|larger|smaller|bigger|faster|slower|beats?|outperforms?|exceeds?|than|twice|half|times as|at least|at most|below|above)\b",
    "CAUSE": r"\b(?:because|so that|therefore|hence|thus|which is why|that is why|causes?|leads? to|means that|guarantees?|ensures?|always|never|cannot|can't|must|only if|every time|whenever)\b",
    "FIG": r"\b(?:figure|curve|plot|panel|slider|readout|drag|preset|press|click|the (?:line|bars?|points?|dots?|boundary|band|region|histogram|heat ?map)|on screen|the picture)\b",
    "GEN": r"\b(?:in practice|usually|typically|often|commonly|in general|on (?:many|most|real) (?:data|problems|tasks)|widely|popular|most (?:people|practitioners|implementations|libraries)|state of the art|famous)\b",
}
NUM = r"(?<![A-Za-z§#])(?:\d+(?:[.,]\d+)?\s*%|\d+\.\d+|\d{2,}|[2-9]\b|\d+/\d+)"


class Doc(HTMLParser):
    SKIP = {"script", "style", "code", "pre", "svg", "nav", "head", "button", "label", "output", "select"}

    def __init__(self):
        super().__init__(); self.stack = []; self.skip = 0; self.section = "(top)"; self.h = None
        self.blocks = []; self.buf = []; self.answers = []; self.insights = []

    def flush(self):
        t = re.sub(r"\s+", " ", "".join(self.buf)).strip()
        if t: self.blocks.append((self.section, t))
        self.buf = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "input" and a.get("data-ans") is not None: self.answers.append((self.section, a.get("data-ans")))
        if tag in ("input", "br", "img", "meta", "link", "hr"): return
        self.stack.append(tag)
        if tag in self.SKIP: self.skip += 1
        if tag in ("p", "li", "figcaption", "td", "th", "div", "details", "summary", "h1", "h2", "h3"): self.flush()
        if tag in ("h2", "h3"): self.h = []
        if tag == "figure" and a.get("data-insight"): self.insights.append((self.section, f"#{a.get('id', '?')}: {a['data-insight']}"))
        for k, v in a.items():
            if k.startswith("data-ans") and k != "data-ans" and v: self.answers.append((self.section, f"{k}={v}"))

    def handle_endtag(self, tag):
        while self.stack:
            t = self.stack.pop()
            if t in self.SKIP: self.skip = max(0, self.skip - 1)
            if t in ("h2", "h3") and self.h is not None:
                self.section = re.sub(r"\s+", " ", "".join(self.h)).strip()[:70]; self.h = None; self.buf = []
            if t == tag: break
        if tag in ("p", "li", "figcaption", "td", "th", "div", "details"): self.flush()

    def handle_data(self, d):
        if self.skip: return
        if self.h is not None: self.h.append(d); return
        self.buf.append(d)


def sentences(text):
    text = re.sub(r"\$\$(.*?)\$\$", lambda m: " [" + m.group(1).strip()[:60] + "] ", text, flags=re.S)
    parts = re.split(r"(?<=[.!?])\s+(?=[A-Z(\"“])", text)
    return [p.strip() for p in parts if len(p.strip()) > 12]


def classify(s):
    plain = re.sub(r"\$[^$]*\$", lambda m: m.group(0) if re.search(r"\d", m.group(0)) else " ", s)
    plain = re.sub(r"\b(?:Parts?|Checkpoint|Problem|Exercise|Step|Lab|Figure|Section|§)\s*\d+(?:\s*[–-]\s*\d+)?", " ", plain)
    kinds = ["NUM"] if re.search(NUM, plain) else []
    kinds += [k for k, pat in KINDS.items() if re.search(pat, s, re.I)]
    return kinds


def extract(path: Path):
    raw = path.read_text(encoding="utf-8", errors="replace")
    rows = []
    if path.suffix in (".html", ".htm"):
        d = Doc(); d.feed(raw); d.flush()
        for sec, block in d.blocks:
            for s in sentences(block):
                k = classify(s)
                if k: rows.append((sec, k, s))
        rows += [(sec, ["ANS"], f"expected answer {a}") for sec, a in d.answers]
        rows += [(sec, ["INSIGHT"], i) for sec, i in d.insights]
    else:
        if path.suffix == ".ipynb":
            raw = "\n".join("".join(c.get("source", "")) for c in json.loads(raw).get("cells", []) if c.get("cell_type") == "markdown")
        sec = "(top)"
        for para in re.split(r"\n\s*\n", re.sub(r"```.*?```", " ", raw, flags=re.S)):
            h = re.match(r"\s*(?:#+|\\(?:sub)*section\{)\s*(.+)", para)
            if h: sec = h.group(1).strip("} ")[:70]; continue
            for s in sentences(" ".join(para.split())):
                k = classify(s)
                if k: rows.append((sec, k, s))
    return rows


def main():
    args = sys.argv[1:]
    if not args: print(__doc__); sys.exit(2)
    out = None; as_json = "--json" in args
    if "--out" in args: i = args.index("--out"); out = args[i + 1]; del args[i:i + 2]
    args = [a for a in args if a != "--json"]
    ledger, lines, total = {}, [], 0
    for a in args:
        rows = extract(Path(a)); ledger[a] = rows; total += len(rows)
        counts = {}
        for _, k, _ in rows:
            for x in k: counts[x] = counts.get(x, 0) + 1
        print(f"── {a}: {len(rows)} claims  " + "  ".join(f"{k} {v}" for k, v in sorted(counts.items())))
        lines += [f"\n## {a}\n", "| id | section | kind | claim | source | status |", "|---|---|---|---|---|---|"]
        for n, (sec, k, s) in enumerate(rows, 1):
            lines.append(f"| {Path(a).stem}-{n} | {sec.replace('|', '/')} | {','.join(k)} | {s.replace('|', '/')} |  |  |")
    if as_json:
        text = json.dumps({f: [{"id": f"{Path(f).stem}-{n}", "section": s, "kind": k, "claim": c, "source": "", "status": ""}
                               for n, (s, k, c) in enumerate(r, 1)] for f, r in ledger.items()}, ensure_ascii=False, indent=1)
    else:
        text = "# Claim ledger\n\nFill `source` (how it was checked) and `status` (ok / fixed: old → new / reworded / cut) for every row.\n" + "\n".join(lines) + "\n"
    if out: Path(out).write_text(text, encoding="utf-8"); print(f"ledger: {out}  ({total} claims to check)")
    else: print(text)


if __name__ == "__main__":
    main()
