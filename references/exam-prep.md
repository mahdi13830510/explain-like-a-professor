# Exam Preparation

Learning a subject and getting ready to be examined on it are different jobs. A lesson succeeds when the student understands; exam prep succeeds when the student can **produce answers to unseen questions of the exam's type, in the exam's time, without help**. The research on how that is achieved is unusually clear, and it shapes everything below:

- **Retrieval beats rereading.** Practice testing and spaced practice are the two strategies rated highest in Dunlosky et al.'s (2013) review of ten study techniques; rereading, highlighting and summarising are rated low. The testing advantage shows up at a delay: restudying wins a test five minutes later, testing wins after two days and a week (Roediger & Karpicke, 2006). A meta-analysis of 272 effects finds practice tests beat restudy across formats (Adesope et al., 2017).
- **Spacing beats cramming,** and students believe the opposite: in Kornell (2009) spacing was better for about 90% of learners while 72% thought cramming had worked better. Fluency feels like learning; it isn't evidence of it.
- **Mixed practice teaches *which method applies*.** Blocked practice (ten problems of the same type) lets the student skip the hardest exam skill, recognising the problem type. Interleaved sets roughly doubled delayed test scores in a classroom study (Rohrer, Dedrick & Stershic, 2015).
- **Practise in the form you'll be tested in** (transfer-appropriate processing, Morris, Bransford & Franks, 1977). Proof exams need proof practice; calculation exams need timed calculation.
- **Worked examples help novices and hinder experts** (Sweller & Cooper, 1985; Kalyuga et al., 2003, expertise reversal). Fade them out as competence grows (Renkl & Atkinson, 2003).
- **Students misjudge their readiness,** weaker students most (Hacker et al., 2000). Confidence ratings and an error log make the misjudgement visible.

So the output of exam mode is **mostly problems the student attempts before seeing a solution** (aim for about 70% of the material), not notes to read.

## 1. The exam profile

Before producing anything, know five things. Infer what you can from the request and the conversation; ask only for what's missing, in **one** structured question (combined with the format question from SKILL.md), with sensible defaults offered:

| Question | Why it changes the output | Default if unknown |
|---|---|---|
| **When is the exam?** (tomorrow / within a week / weeks away) | decides the plan (§2) | a single session, no schedule |
| **What kind of questions?** calculation, derivation/proof, short conceptual answers, multiple choice, code, mixed | problems must match the exam's form | mixed, weighted to calculation and short derivation |
| **Closed book, formula sheet, or open book?** | decides what must be memorised and whether to build a sheet (§6) | closed book |
| **Scope**: syllabus, topics, slides, past papers | what to cover and how to weight it (§3) | the topic as the student named it |
| **Which parts feel weak?** | triage | find out from a diagnostic set (§4) |

If the student says "just give me practice problems", don't interrogate them: use the defaults, state them in one line ("Closed-book, mixed problems; tell me if your exam differs"), and go.

## 2. The plan depends on the time left

**Exam tomorrow or within hours.** Don't start teaching new material from scratch; there isn't time for it to consolidate.
1. Triage: weight each topic by how likely it is to be examined (past papers, syllabus emphasis) times how weak the student is on it.
2. One mixed retrieval pass over the high-weight topics: short problems, answers checked immediately.
3. A second pass on the errors only, each with the fix explained in a sentence or two and one new similar problem.
4. A short timed mini-mock (20–40 minutes) under exam conditions.
5. A one-page cram sheet (summary depth, `modes.md`) built around what went wrong, not around everything.
6. Say once, plainly, that sleep before the exam protects what they've learned better than another late hour of review.

**Exam in two or three days.** Two working sessions and a final evening. Session 1: re-teach the named weak spots briefly (below), then a mixed set across the syllabus. Session 2: the errors from session 1 retested with new numbers, then a mini-mock (30–45 minutes). Final evening: the cram sheet built from the error log, morning recall questions, sleep.

**Exam within a week.** One session per day. Each session opens with a 5-minute recall warm-up on earlier topics (no notes), then works one or two topics in depth, then ends with a mixed set that includes earlier topics. Re-test every missed item until it is answered correctly once, then test it again in a later session (*successive relearning*: in a real course this raised exam scores by about a letter grade, Rawson, Dunlosky & Sciartelli, 2013). Put a full mock two days before the exam, leaving a day to fix what it reveals.

**Exam weeks away.** A spaced schedule: each topic appears in at least three sessions, with the gap between reviews around 10–30% of the time remaining (Cepeda et al., 2008: the best gap is about 20–40% of the retention interval for a week, shrinking to 5–10% for a year). Every session mixes topics. Mocks near the end, the last one several days before the exam. Give the plan as a dated table the student can follow, and offer to set up the next session's questions when they return.

## 3. Past papers

When the student provides past exams, analyse them before writing anything:
- Tag every question by topic, question type (calculation, derivation, proof, conceptual, MCQ, code) and marks.
- Report a compact **topic × type** table with counts and total marks, and point out recurring forms ("every year: derive an MLE, then compute it on data").
- Weight practice by marks × weakness.
- Write *new* problems in the same style and at the same difficulty. Don't present guesses about this year's questions as predictions; call them "the kind of question that has come up".
- If the student wants to practise on the past papers themselves, mark their answers the way the paper's marks suggest (method marks, not only final answers).

## 4. Writing the problems

**Start with a short diagnostic** (4–6 mixed problems) when you don't know the student's weak spots. Their answers decide what comes next. When the student has named their weak spots, skip it and start there.

**How much teaching.** When the student names something they "don't get", re-teach it inside exam mode, but compactly: the one key idea, one worked example built for the exam's question type, and the typical mistake, in a few hundred words per weak spot. Keep re-teaching to about a quarter of the output; the rest is problems and their solutions. If a topic needs a real lesson, say so in one line and offer it ("this needs the full lesson; want it after this set?") instead of turning exam prep into a lecture. With weeks to go, full lessons on weak topics belong in the plan.

**Match the exam.** Same question forms, same notation style, similar length, realistic marks and an estimated time per problem.

**Three tiers, interleaved:**
1. **Recall and apply**: direct use of one idea or formula.
2. **Multi-step**: two ideas combined, or a choice of method.
3. **Transfer or derive**: an unfamiliar setting, a derivation to reconstruct, or a "what changes if…" twist.

Mix topics within a set; never give ten problems of one type in a row.

**"Identify the method" drills.** Six short mixed problems; the student names the method and the first step for each, without solving. This trains the skill exams actually test and blocked practice never does.

**Numbers.** Follow `numbers.md`: concrete, exact, hand-friendly, and *distinguishing* (the likely wrong method gives a different answer than the right one). Build every problem backwards from its answer and verify it with `scripts/nice_numbers.py` or code before presenting it. A problem whose arithmetic takes longer than its idea tests the wrong thing.

**Solve every problem yourself first** (with code where possible). Wrong answer keys are the worst failure exam mode can have.

## 5. Solutions and feedback

Solutions come **after** the problems: in chat after a clear break, or only when the student asks or answers; in HTML inside `<details>`; in a PDF at the end. Tell the student once to attempt each problem before looking.

Each solution has:
- **the key insight** in one sentence (what you had to notice);
- the full working, every step reproducible, written the way a marker wants to see it;
- **the common wrong path** and what it produces ("forgetting the Jacobian gives 1/2 instead of 1/4");
- a mark breakdown when the exam awards method marks;
- one **self-explanation prompt** for the student: "why is step 3 allowed?" (prompting students to explain steps to themselves causes larger gains, Chi et al., 1994).

**When the student answers,** mark it like an examiner who also teaches: what earns marks, exactly where it goes wrong, which misconception that reveals (`assessment.md`, "When the student makes a mistake"), then one new problem aimed at that gap.

**Novices: fade the worked examples.** For a problem type the student can't yet do: one fully worked example, then the same kind of problem with the last step left for them, then the last two steps, then the whole problem (backward fading). Once they solve this type reliably, stop giving worked examples for it and give problems only.

## 6. Confidence and the error log

Before checking each answer, the student rates their confidence 1–5. Mismatches are the useful signal: high confidence on a wrong answer marks a misconception; low confidence on a right answer marks a fragile skill to retest.

Keep an **error log** across the session (a small table in chat or the artifact):

| Problem | Topic | Error type | What fixes it | Retest |
|---|---|---|---|---|

Error types: **concept** (wrong idea), **method** (right idea, wrong procedure or choice), **slip** (arithmetic, sign, copying), **misread** (answered a different question). Every logged error becomes a problem in the next pass or session.

## 7. Formula sheets and what to memorise

- **If a formula sheet is allowed:** the student drafts it *from memory* first; you then mark what's missing or wrong. Writing a sheet doesn't by itself teach the material: students do better on the same questions with their sheet than without it (Dickson & Miller, 2005), so the sheet supports the exam; it doesn't replace retrieval practice. A good sheet has a **"use it when…" column** next to each formula, plus the conditions it needs.
- **If closed book:** a short must-memorise list, and for each formula a **regeneration hook**, the fastest derivation that rebuilds it if memory fails ("the normal equations are just ∂/∂w of ‖Xw − y‖² set to zero").

## 8. The mock exam

A timed, closed-book set in the real exam's format and length (or a scaled-down version for a mini-mock), with total marks and a time limit stated at the top. The student works under exam conditions and sends the answers; you mark them with the mark breakdown, update the error log, and turn the weakest areas into the next session.

## 9. Output skeleton

**Length.** One session is about 2,000–3,500 words in chat: one practice set (6–10 problems), its solutions, and whatever plan, drill or sheet the time left calls for. More sets, the mock and its marking come in later turns, as the student works; offer them at the end instead of front-loading everything. Exam mode doesn't need figures in a terminal; in an HTML or PDF practice sheet, figures go where a problem is about a picture (a transformation, a distribution, a graph).

**In a single chat message**, put the solutions after the problems under a clear **Solutions** heading with a "try first" line, and keep mock answers for the student's reply (or at the very end if they asked for everything at once). Bold problem labels are fine; lint with `--structured`.

For a full exam-prep session (drop what doesn't apply):

1. One line stating the profile (date, question type, book rule) and the plan length.
2. The topic weight table (with past papers) or the diagnostic set (without them).
3. The plan: tomorrow / this week / weeks-away schedule.
4. Practice set(s): tiered, interleaved, with marks and times; an identify-the-method drill.
5. Solutions, after a break or hidden.
6. Error log, kept up to date as the student answers.
7. Formula sheet work or the must-memorise list with regeneration hooks.
8. A mock exam, now or scheduled.
9. 3–5 recall questions for the morning of the exam.

Lists, tables and headings are right here; exam prep is for efficient work. Explanations inside solutions still follow the voice rules: plain, exact sentences, no stock phrases.

## Honesty in exam mode

Never claim a topic "will be on the exam". Don't promise grades. If the student's material and the standard treatment disagree (a different convention, a different definition), use the course's version for the exam and note the difference once.
