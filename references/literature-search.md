# Mapping a Field: Finding and Presenting Related Papers

Use this when the student wants to know what research exists on a topic ("related work on X", "state of the art", "what came after this paper", "is there research on…"), or when a lesson ends with a map of where an idea came from and where it went. Teaching one specific paper is `research-papers.md`; the two combine.

## The rule that comes first: no paper from memory

Language models invent references at alarming rates, and get the details of real ones wrong. Measured on literature-review prompts, 55% of GPT-3.5's citations and 18% of GPT-4's were fabricated, and many of the real ones had substantive errors (Walters & Wilder, 2023, *Scientific Reports*). A 2025 study of GPT-4o still found about 20% fabricated, and far more on less familiar topics (about 6% vs 28–29%, Linardon et al., *JMIR Mental Health*). Fabricated references look exactly like real ones.

So:
1. **Every listed paper was retrieved in this session from a live source**: an OpenAlex, Semantic Scholar, Crossref or arXiv response, or the publisher's or arXiv's page. Memory can suggest *what to search for*; it never supplies the citation.
2. **Verify before listing**: the DOI or arXiv ID resolves; the title, first author and year in the record match what you write; and anything you say the paper *does or finds* appears in text you actually read (abstract at least).
3. **Mark what you read**: `abstract read`, `paper read` (method/results sections), or `metadata only` (title and venue; say nothing about its content beyond what the title makes plain).
4. **The more obscure the topic, the more careful the checking**, because that is where fabrication rises. A confident memory of a niche paper is exactly the case to distrust.
5. **No tools, or the lookups fail?** Say so plainly. Give search queries and the names of venues or surveys worth searching, labelled as unverified suggestions, never formatted as references. Continue the lesson without a literature section rather than with an unchecked one.

A wrong citation does more damage than a missing one: the student may cite it, or waste an afternoon looking for it.

**Scope.** These rules govern papers and other citable works you name as sources. Naming a well-known idea or phenomenon ("double descent", "the Poisson limit theorem") needs no citation. Historical datasets, statistics and facts quoted as real are covered by the general rule: check load-bearing ones with a live source and say where they come from.

## Tools, in order of preference

- **Installed literature skills** if available: `literature-search`, `paper-lookup`, `literature-search-openalex`, `literature-search-arxiv`, `huggingface-papers`, `read-arxiv-paper`. Use them; they return structured, verifiable records.
- **APIs directly** (via WebFetch or code):
  - OpenAlex: `https://api.openalex.org/works?search=<query>`; one work by DOI: `https://api.openalex.org/works/doi:<DOI>` (its `referenced_works` are the papers it cites); papers citing it: `https://api.openalex.org/works?filter=cites:<OpenAlex ID>`. Free, no key.
  - Semantic Scholar Graph API: `https://api.semanticscholar.org/graph/v1/paper/search?query=<q>&fields=title,year,authors,venue,citationCount,externalIds,abstract`, plus `/paper/{id}/references` and `/paper/{id}/citations`. Rate-limited without a key: after a 429, wait and retry once, then switch to OpenAlex or arXiv rather than stalling.
  - arXiv: `http://export.arxiv.org/api/query?search_query=all:<q>`; abstracts at `https://arxiv.org/abs/<id>`.
  - Crossref: `https://api.crossref.org/works/<DOI>` to confirm metadata.
- **Web search** as a fallback, followed by opening the paper's own page to confirm it.

Send only the topic as the query: never the student's name, institution or personal details.

## The search: seeds, then snowballing

Following citations in both directions from a few good starting papers finds the relevant work more reliably than keyword search alone (Wohlin, 2014, "snowballing").

1. **Surveys first.** Search for 1–3 recent surveys or reviews ("<topic> survey", "<topic> review"). A good survey hands you the field's own structure.
2. **Seed set (3–6 papers)**: the paper that started the idea, the most-cited method, one or two recent strong results, and one from a different community or angle, so the map isn't one group's view.
3. **Backward**: from each seed's references, keep what's relevant (where the idea came from).
4. **Forward**: from papers citing each seed, keep what's relevant (what fixed, extended or challenged it). Sort by citations relative to age, so recent work isn't buried under old citation counts.
5. **One or two rounds**, then stop when new results stop adding new *ideas* (new papers that only repeat known approaches don't extend the map).
6. **Note the date and the sources searched.** A field map is a snapshot; the student should know when it was taken.

For a quick answer ("is there research on X?"), steps 1–2 and a short list are enough. For a related-work section or a thesis chapter, go two rounds deep.

## Presenting the field

Don't hand over a list. Teach the field the way you would teach a concept: start from the problem, and let each line of work arrive as a response to the limitation of the one before.

1. **The problem the field is working on**, in concrete terms, and what made it hard.
2. **The lineage**: a short narrative or timeline. For each key paper: the idea it introduced, the limitation it fixed, and the one it left open. "Paper A made X possible but needed Y; B removed Y by…".
3. **Threads or schools**, when the field has split into different approaches, each with its core bet.
4. **A comparison table** of the main methods: core idea · assumptions · cost · guarantee or main result (only numbers read in the source, with where they're from) · limitation. Keep it to the 4–8 methods that matter.
5. **Open problems**, each tied to a paper that names it, or labelled as your own reading.
6. **Reading order**: survey → the founding paper → 2–3 representative ones → the frontier, each with a sentence on *why* read it and what to look for.
7. **The reference list**: authors, year, title, venue, and a link (DOI or arXiv), each marked `abstract read`, `paper read` or `metadata only`, plus the search date and sources.

**Which lesson rules apply.** A field map is taught, but it isn't a full lesson on every method. It keeps: the problem first, the voice rules, claim labelling, and two or three check questions at the end. It uses one worked example or derivation only where it reveals the mechanism the whole field shares (the common template that the threads vary), with clean numbers (`numbers.md`). It does not derive each paper's method; offer to teach any one of them in full (`research-papers.md`). In an artifact (HTML, PDF), a timeline or a lineage diagram is worth making; in terminal chat, the table and the narrative carry it.

**Length.** A quick "is there research on X?": a paragraph and 3–8 papers. An overview for a project: about 1,500–2,500 words and 10–20 papers. A thesis-level map: up to about 4,000 words of prose (the reference list doesn't count) and 20–40 papers; past that, split it by thread across turns.

**Metadata.** Title, authors, year and arXiv ID come from the record you retrieved. A venue taken from an API record is fine; if sources disagree, or the venue appears only in one aggregator, write it as the record gives it ("ICLR, per Semantic Scholar") or leave the arXiv ID alone.

Throughout, keep three voices apart: what a paper claims (paraphrased faithfully, cited), your synthesis ("my reading is…"), and anything unverified (labelled). Never strengthen a paper's claim in the retelling. When a method's prerequisites haven't been taught, the map names them and offers to teach them; it doesn't pretend the student knows them.

## Weaving citations into a lesson

In a learn lesson on a research-level method, a verified citation can appear where a component enters ("this normalisation trick comes from layer normalisation (Ba et al., 2016)"), as a quiet tag, not a tour (`research-papers.md`, "Know the exact location, and keep it quiet"). Same verification rules: if you couldn't check it, don't cite it; describe the idea without the attribution.
