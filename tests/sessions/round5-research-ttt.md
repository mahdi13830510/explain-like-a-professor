Research mode, mapping the field. I'm assuming chat/Markdown since you're in a terminal, and that you know how a transformer is trained with next-token prediction and what fine-tuning and LoRA are, but haven't read this literature yet. If you'd rather have any one piece taught as a full lesson (for example the TTT-layer derivation), say `learn: TTT layers`.

This map is a snapshot taken on 14 December 2026 from the arXiv API, OpenAlex (keyword search plus papers citing three seed papers) and Semantic Scholar. Every paper below was retrieved and checked in this session. The reference list at the end says, for each one, whether I read only the abstract or parts of the paper itself, and you should treat my descriptions accordingly.

### The problem the field is working on

A language model is trained once and then frozen. Everything it does afterwards, on every prompt, it does with the same weights. When the prompt contains something the weights don't already handle well (a new kind of puzzle, a domain the pretraining data barely covered, a 300-page contract), the model has exactly one way to adapt: read the prompt through attention. That mechanism is called in-context learning, and it has two weaknesses. It is limited by what a forward pass with fixed weights can extract from the context, and its cost grows with the length of the context, quadratically for full attention.

Now ask the naive question. Fine-tuning is the most reliable way we know to make a model better at something. Why do we only ever fine-tune before deployment, on a dataset, and never on the one input we're actually facing? The obvious objection is that at test time we have no labels. Test-time training (TTT) is the family of answers to that objection: you invent a loss you *can* compute at test time, take a few gradient steps on it, answer with the updated weights, and (usually) throw the update away.

Written down, every method in this map is an instance of one template:

```
θ_x  =  θ − η · ∇_θ ℓ_aux(θ; D_x)          a few gradient steps, starting from the trained weights θ
ŷ    =  model(x; θ_x)                       predict with the adapted weights
```

Here x is the test input, D_x is some data you can build from it without labels, ℓ_aux is a loss you can compute on D_x, and η is a step size. The entire field is a set of different answers to four questions: what is D_x, what is ℓ_aux, which part of θ gets updated, and who pays for the gradient steps. Keep those four questions in mind; the comparison table near the end is organised by them.

One warning before we start, because it confuses almost everyone entering this area. Since 2024, "test-time training" names two quite different things. The first is the template above applied to a whole pretrained LLM: per-prompt fine-tuning. The second is a family of *architectures* in which a layer's hidden state is itself a small model that gets trained by gradient descent as the sequence is read, so "training at test time" happens inside every forward pass. They share a name, an origin and several authors, and since late 2025 they have started to merge, but when you read a paper, first decide which of the two it means. A third term, "test-time scaling" or "test-time compute", is different again: there the weights stay frozen and the model spends extra computation on sampling, search, voting or longer reasoning (surveyed by Zhang et al., 2025). TTT is one way of spending test-time compute, and some of the most interesting recent papers compare the two directly.

### Why a gradient step on the wrong loss can help with the right one

The idea that unlabeled test inputs can improve predictions comes from computer vision. Sun et al. (ICML 2020) trained an image classifier jointly on its real task and on a self-supervised auxiliary task (predicting by how many degrees an image had been rotated), with the two tasks sharing a feature extractor. At test time, faced with one corrupted image, they took gradient steps on the rotation loss for that single image, which needs no label, and then classified it with the updated features (their Eq. 3). For an input stream they also kept the updates from one sample to the next instead of resetting.

Why should improving rotation prediction improve classification? It shouldn't, in general, and the paper's theorem says exactly when it does. Let g_m be the gradient of the main loss ℓ_m (the one we care about, which we can't compute at test time because it needs the label) and g_s the gradient of the auxiliary loss ℓ_s, both at the current weights θ. Take one step θ' = θ − η·g_s. The question is whether ℓ_m went down.

Here is the derivation. The only tool we need is β-smoothness, which says a loss can't curve upward faster than a parabola of curvature β: for any two points, ℓ(θ') ≤ ℓ(θ) + ⟨∇ℓ(θ), θ' − θ⟩ + (β/2)·‖θ' − θ‖².

```
ℓ_m(θ')  ≤  ℓ_m(θ) + ⟨g_m, θ' − θ⟩ + (β/2)‖θ' − θ‖²          β-smoothness of ℓ_m
         =  ℓ_m(θ) − η⟨g_m, g_s⟩ + (β/2)η²‖g_s‖²              substitute θ' − θ = −η g_s
         ≤  ℓ_m(θ) − ηε + (β/2)η²G²                           assume ⟨g_m, g_s⟩ > ε and ‖g_s‖ ≤ G
```

The middle line is the whole story. The step helps through the term −η⟨g_m, g_s⟩, which is negative only if the two gradients point in roughly the same direction, and it hurts through the curvature term, which is always positive. Choosing η = ε/(βG²) minimises the last line and gives a guaranteed decrease of ε²/(2βG²). Sun et al. state this as their Theorem 1, under the additional assumptions that ℓ_m is convex and gradients are bounded; the derivation above is mine, and as far as I can see it only uses smoothness for this one-step inequality. They then show empirically, on deep non-convex networks, that the measured inner product between the two gradients correlates strongly with how much TTT helped (their Fig. 4). That inner product, gradient alignment between the loss you can compute and the loss you care about, is the single most useful idea to carry through the rest of this map.

A small example makes the two terms visible. Let the parameter be two-dimensional, start at θ = (1, 3), and let the main loss be ℓ_m(θ) = ½‖θ − (5, 5)‖², so ℓ_m(θ) = ½(16 + 4) = 10 and g_m = θ − (5, 5) = (−4, −2). Every auxiliary loss below has the same shape, ½‖θ − b‖², so its gradient is g_s = θ − b, its curvature is 1, and a step with η = 1 lands exactly on b.

```
auxiliary target b     g_s          ⟨g_m, g_s⟩    ½‖g_s‖²    new θ      ℓ_m after   check: 10 − ⟨g_m,g_s⟩ + ½‖g_s‖²
(3, 3)                 (−2,  0)        8            2         (3, 3)        4         10 − 8 + 2 = 4
(1, 5)                 ( 0, −2)        4            2         (1, 5)        8         10 − 4 + 2 = 8
(−1, 3)                ( 2,  0)       −8            2         (−1, 3)      20         10 + 8 + 2 = 20
```

Because these losses are exactly quadratic, the smoothness inequality holds with equality, so the right-hand column is not a bound but the exact answer. The same auxiliary step size gives a main loss of 4, 8 or 20 depending only on the angle between the gradients. And notice that a first-order guess that drops the curvature term (10 − 8 = 2 in the first row) is wrong by exactly the curvature cost, which is why the theorem needs a strictly positive margin ε and not merely "the gradients aren't opposed".

Before reading on, try this: with the same θ and ℓ_m, take b = (0, 5). Compute ⟨g_m, g_s⟩ and the main loss after the step. What does the answer say about an auxiliary task that is merely unrelated to the main task? (Answer at the end.)

This lens explains a lot. In language modelling the auxiliary loss is very often next-token prediction itself, on some text related to the input. Then ℓ_s and ℓ_m are the *same kind* of loss on related text, which is the best case for alignment, and it's one reason TTT turned out to transfer so naturally to LMs. It also tells you in advance where TTT will fail: whenever the text you train on pulls the weights somewhere the question doesn't want them to go.

The language-modelling community had in fact been doing a version of this already. Dynamic evaluation (Krause et al., ICML 2018) adapts a sequence model by gradient descent on the recent history it has just scored, so that patterns that occurred earlier in a document get higher probability when they recur. In the template's terms, D_x is the prefix you've already read, ℓ_aux is next-token loss, and the update is carried along the stream. Keep this one in mind: the newest long-context methods at the end of the map are, in a sense, dynamic evaluation done with a decade more machinery.

Vision went on to develop a large literature on test-time adaptation, including methods with no auxiliary head at all, such as Tent (Wang et al., 2020), which minimises the entropy of the model's own predictions on test batches. Two surveys (Liang, He & Tan, IJCV 2024; Xiao & Snoek, 2024) cover that literature; you need it mainly for vocabulary and for the failure modes it already catalogued.

### Thread 1: fine-tune the pretrained LLM on something built from the prompt

The first LLM-scale baseline was deliberately simple. Hardt & Sun (ICLR 2024) built a nearest-neighbour index over text embeddings of the Pile. For each test input they retrieved neighbours and fine-tuned the model on their text with the ordinary training loss, then evaluated it on the input. Retrieving and training on as few as 20 neighbours, one gradient step each, substantially improved language modelling across more than 20 Pile tasks and narrowed the gap between a small GPT-2 and a GPT-Neo model more than ten times its size; they also note that index quality and size matter (abstract). An independent reproducibility report (Zhou, Lindqvist & Li, 2025) confirms the perplexity gains and finds them largest on structured domains such as GitHub and EuroParl.

Compare this to retrieval-augmented generation, which puts the neighbours in the context instead. Hardt & Sun's argument is that putting them in the weights avoids the quadratic cost of a longer context and doesn't require the model to have been trained to use retrieved context. Their method answers the "what is D_x" question with "the most similar text we have", and that answer has a flaw that the next paper is built around.

Nearest-neighbour retrieval returns redundant data. If the index contains five near-copies of one document, you'll fine-tune on the same information five times. Hübotter et al. (2024) proved that nearest-neighbour selection tends to pick redundant data and proposed SIFT, which selects examples to reduce the model's uncertainty about its response to the prompt, combining retrieval with active learning. On the same Pile setting SIFT consistently beat nearest neighbours, and its uncertainty estimate predicts how much test-time fine-tuning will help, which they use to spend more test-time compute where it pays off (abstract). That last point matters for a thesis: it is one of the few results that tells you *in advance*, per input, whether TTT is worth running.

The result that made TTT fashionable for LLMs replaced retrieved text with the prompt itself. Akyürek et al. (ICML 2025) took few-shot tasks, where the prompt contains a handful of solved examples, and fine-tuned the model on those examples before answering. On the Abstraction and Reasoning Corpus (ARC) this gave up to 6× higher accuracy than fine-tuned baselines, 53.0% on the public validation set with an 8B model and 61.9% when ensembled with program synthesis; on BIG-Bench Hard it beat 10-shot prompting by 7.3 points (50.5% to 57.8%) (abstract). The striking part is the comparison with in-context learning: the same examples help more when trained on than when merely read. Their framing is that in-context learning is limited on structurally novel tasks.

From here the thread asks where else D_x can come from:

- Hu et al.'s TLM (2025) uses only unlabeled test inputs from a target domain and minimises their perplexity, selecting high-perplexity samples and updating through LoRA to limit forgetting; they report at least 20% improvement over the original models on a domain-adaptation benchmark they introduce (abstract). This is the closest LLM analogue of vision's test-time adaptation.
- Zweiger et al.'s SEAL (NeurIPS 2025) lets the model write its own fine-tuning data and update directives ("self-edits"), and trains it with reinforcement learning to write self-edits that make the updated model perform better (abstract). D_x is now generated, and the generator is learned.
- Acikgoz et al. (2025) find the inputs an agent is uncertain about, generate similar examples, and fine-tune on them at test time, reporting a 5.48-point average gain across agent benchmarks with far fewer training samples than standard approaches (abstract).

A second family drops supervised fine-tuning for reinforcement learning, which needs a reward rather than a target. Zuo et al.'s TTRL (NeurIPS 2025) has no labels at test time, so it takes the majority vote over many sampled answers as a pseudo-label and rewards samples that agree with it. They report a roughly 211% relative improvement in pass@1 for Qwen-2.5-Math-7B on AIME 2024 using only unlabeled test problems, and performance that exceeds the initial model's own majority-vote accuracy (abstract). Yuksekgonul et al.'s TTT-Discover (2026) pushes this to single hard problems with continuous rewards, where the goal is one excellent solution rather than good average behaviour, and reports new best results on problems in mathematics, GPU kernel engineering, algorithm design and biology (abstract). Wu et al. (2026) use test-time training to consolidate many agents' reasoning trajectories into a LoRA adapter before writing a final solution (abstract).

All of this is expensive: a fresh fine-tuning run per prompt. Two papers attack the cost by moving it to training time. Bertolissi et al. (2025) train many expert models in advance and, at test time, merge the experts relevant to the prompt, which they show approximates TTT and reach more than 100× faster test-time cost than TTT with a 1B base model (abstract). Liu et al.'s SHINE (2026) trains a hypernetwork that maps a context directly to LoRA weights in one forward pass, with no gradient steps at test time (abstract). In the template's terms these replace the inner gradient loop with a learned function that predicts its result.

Finally, why does any of this work on in-distribution data, where there's no "shift" to adapt to? Two theory papers give different answers. Hübotter et al. (2025) argue that foundation models are globally underparameterised, and TTT lets the model spend its limited capacity on the few concepts relevant to the current task ("specialization after generalization"); they formalise this under the linear representation hypothesis and support it with scaling studies (abstract). Gozeten et al. (2025) analyse one gradient step of TTT on in-context demonstrations for linear transformers and characterise how alignment between the pretraining distribution and the target task controls the gain and how much TTT reduces the number of in-context examples needed (abstract). My reading is that both are versions of the gradient-alignment story from Sun et al., made quantitative for the transformer setting.

### Thread 2: make the hidden state a model, and train it while reading

The second thread starts from a different problem: long context. Attention stores every past token in its key–value cache, so its memory grows with the sequence and its per-token cost grows too. Recurrent layers compress the past into a fixed-size state, which is cheap, but the state's limited expressiveness caps how much of a long context they can use. Can a fixed-size state be made much more expressive?

The answer Sun et al. (ICML 2025; arXiv 2024) give is to make the hidden state the weights W of a small model f, and to make the update rule a gradient step of self-supervised learning on the current token. I read Section 2 of this paper, so here are its actual equations. Each token x_t is projected three ways by learned matrices, a "training view" θ_K·x_t, a "label view" θ_V·x_t and a "test view" θ_Q·x_t. The inner model learns to map training views to label views:

```
ℓ(W; x_t)  =  ‖ f(θ_K x_t; W) − θ_V x_t ‖²            inner loss: reconstruct one view from another
W_t        =  W_{t−1} − η ∇ℓ(W_{t−1}; x_t)            update rule: one gradient step per token
z_t        =  f(θ_Q x_t; W_t)                          output rule: apply the freshly trained model
```

There are two loops. The inner loop trains W, token by token, during every forward pass, including at inference, which is why the layer is called a TTT layer. The outer loop is ordinary pretraining, which learns θ_K, θ_V, θ_Q, the initial W_0 and the step size, so the network learns *which* self-supervised task is worth solving in its own inner loop. They build two versions, TTT-Linear (f is linear) and TTT-MLP (f is a two-layer MLP), and at 125M to 1.3B parameters both keep lowering perplexity as context grows, while Mamba stops improving after 16k tokens (abstract). They also say plainly that TTT-MLP still has memory-I/O problems.

The paper's Theorem 1 is worth deriving yourself because it ties this thread to everything else. Take f(x; W) = W·x, start at W_0 = 0, use η = ½, and use batch gradient descent, meaning every token's gradient is taken at W_0 rather than at the current W. Write k_s = θ_K x_s, v_s = θ_V x_s and q_t = θ_Q x_t.

```
∇ℓ(W; x_s)     = 2 (W k_s − v_s) k_sᵀ                     gradient of a squared error in W
∇ℓ(W_0; x_s)   = −2 v_s k_sᵀ                               set W = W_0 = 0
W_t            = W_0 − ½ Σ_{s≤t} ∇ℓ(W_0; x_s)              batch GD: all gradients at W_0, η = ½
               = Σ_{s≤t} v_s k_sᵀ
z_t            = W_t q_t = Σ_{s≤t} v_s (k_sᵀ q_t)           output rule
```

The last line is linear attention: self-attention with the softmax removed, which can be computed as a running sum. So linear attention is "test-time training" of a linear model with the crudest possible optimiser. Now change one thing and use online gradient descent, where token t's gradient is taken at the current W_{t−1}:

```
W_t  =  W_{t−1} − ½ · 2 (W_{t−1} k_t − v_t) k_tᵀ
     =  W_{t−1} + (v_t − W_{t−1} k_t) k_tᵀ
```

This is my derivation, not the paper's, but it's two lines from theirs: the update now writes only the *error* between what the memory currently returns for key k_t and the value it should return. That is the delta-rule update that Schlag, Irie & Schmidhuber (ICML 2021) proposed as a replacement for the purely additive outer products of linear attention, after showing that linear attention is equivalent to the "fast weight programmers" of the early 1990s (abstract). So the lineage of this thread runs fast weights → linear attention → delta rule → TTT layers, and each step is a better optimiser or a richer inner model for the same regression problem.

That regression view became the organising idea of the thread. Wang, Shi & Fox (2025) cast linear attention, state-space models, fast-weight programmers, online learners and softmax attention as "test-time regression", each defined by three choices: how past tokens are weighted, the function class of the regressor, and the optimisation algorithm (abstract). Behrouz et al.'s Miras (2025) proposes a similar four-way design space (memory architecture, inner objective, retention or forgetting gate, and learning algorithm) and reinterprets forgetting gates as regularisation of the inner problem (abstract); their Titans (2025) adds a neural long-term memory trained at test time alongside attention, reporting scaling to contexts beyond 2M tokens on needle-in-a-haystack tasks (abstract). Their later Nested Learning paper (2025) generalises further to models built from nested optimisation problems (abstract). Von Oswald et al.'s MesaNet (2025) takes the regression view to its limit: instead of one gradient step, it solves the inner regression to optimality at every time step with conjugate gradients, trading extra inference FLOPs for lower perplexity (abstract).

Two practical problems run through this thread. The first is hardware: the token-by-token update is sequential. Sun et al. use mini-batches of tokens, and Zhang et al.'s LaCT (2025) argue that small mini-batches leave GPUs under 5% utilised; they instead update on very large chunks (2K to 1M tokens), which lets the fast weights grow to a large fraction of the model's parameters and admits optimisers like Muon (abstract). Zhong et al.'s E²-TTT (2026) derive a closed-form chunk update that keeps per-token learning-rate and momentum dynamics while staying parallel (abstract). The second problem is conceptual, and it's one of the most interesting open questions in the map. Liu et al. (2026) report phenomena that contradict the interpretation of TTT layers as memorising a key–value mapping, and show that a broad class of these layers can be rewritten as a learned linear-attention operator (abstract). If that holds up, the "learning at test time" story for this thread is a useful design language rather than a description of what the layer is doing.

### Thread 3: long context by training on the context

Since late 2025 the two threads have been converging on one question: should a long document live in the context window or in the weights?

Mao et al.'s LIFT (2025) fine-tunes an ordinary short-context LLM on each long input, with LLM-generated synthetic tasks to promote comprehension beyond memorisation, so the model can answer questions about information no longer in its context (abstract). Bansal et al. (2025) attack the claim that thinking tokens are the best use of inference compute for long contexts: in controlled experiments, extra thinking shows rapidly diminishing returns, which they attribute to "score dilution" in static self-attention, and targeted gradient updates on the context give 12.6 and 14.1 point gains for Qwen3-4B on subsets of LongBench-v2 and ZeroScrolls (abstract).

Tandon et al.'s TTT-E2E (2025) is the cleanest statement of the merged view. They keep a standard transformer with sliding-window attention, let it keep training on the context with ordinary next-token prediction as it reads, and use meta-learning during pretraining to find an initialisation that learns well at test time. For 3B models trained on 164B tokens, it scales with context length the way full attention does, while Mamba 2 and Gated DeltaNet don't, and it is 2.7× faster than full attention at 128K context because its latency per token is constant (abstract). Compare it with dynamic evaluation from 2018: the same inner loss, but now the outer training loop knows the inner loop exists and prepares the weights for it. That is the step from "TTT as a trick" to "TTT as part of the model's design", and I think it's the most important conceptual move in the field so far (my interpretation).

Several 2026 papers make this work with already-released checkpoints instead of models pretrained for it. Feng et al.'s In-Place TTT (2026) treats the final projection matrix of existing MLP blocks as fast weights and replaces the generic reconstruction objective with one aligned to next-token prediction, letting a 4B model handle contexts up to 128k (abstract). Ouyang, Cai & Hu's TTT-NTP (2026) ask what each fast-weight write should store and supervise it with the model's own next contextual hidden state, reporting consistent RULER gains of about 3 to 4 points across four released models (abstract). Wang et al.'s TTCD (2026) uses a long-window teacher to tell a short-window student's fast weights what is worth remembering for later (abstract). Notice that all three are arguments about ℓ_aux, the inner loss, which is the same question Sun et al. raised for images in 2019 and for TTT layers in 2024.

### The main approaches side by side

| Approach | D_x (what is trained on) | ℓ_aux | What is updated | Who pays | Main reported result (source) | Limitation |
|---|---|---|---|---|---|---|
| TTT with self-supervision (Sun et al. 2020) | the test image, augmented | rotation prediction | shared feature extractor | per input, at test time | gain tracks gradient alignment (Thm 1, Fig. 4) | needs an aux task aligned with the main one |
| Dynamic evaluation (Krause et al. 2018) | text already read | next-token loss | whole model, carried along the stream | every token | state-of-the-art perplexities on PTB, WikiText-2 at the time (abstract) | sequential; no training-time preparation |
| TTT on nearest neighbours (Hardt & Sun 2024) | retrieved neighbours | next-token loss | whole model, reset per input | retrieval + ~20 steps per input | small GPT-2 narrows gap to 10× larger model (abstract) | needs a large, good index; redundant neighbours |
| SIFT (Hübotter et al. 2024) | actively selected data | next-token loss | whole model | selection + steps | beats nearest neighbours on the Pile (abstract) | still per-input fine-tuning cost |
| TTT on demonstrations (Akyürek et al. 2025) | the prompt's few-shot examples, augmented | supervised loss on demos | LoRA adapters | per task | ARC 53.0% (8B), BBH +7.3 over 10-shot (abstract) | needs demonstrations in the prompt |
| TTRL (Zuo et al. 2025) | the unlabeled test problems | RL with majority-vote reward | policy weights | many samples + RL steps | ~211% pass@1 gain, AIME 2024 (abstract) | relies on the majority being informative (my reading) |
| TTT layers (Sun et al. 2025) | tokens of the sequence itself | learned reconstruction | fast weights W inside each layer | built into every forward pass | perplexity keeps falling past 16k, unlike Mamba (abstract) | memory I/O; interpretation contested (Liu et al. 2026) |
| TTT-E2E (Tandon et al. 2025) | the context being read | next-token loss, meta-learned init | model weights, sliding-window transformer | constant per token | full-attention-like scaling, 2.7× faster at 128K (abstract) | must be pretrained for it |

### What's still open

Each item is tied to the paper that raises it, or labelled as my own reading. For a master's thesis, the ones marked as tractable at small scale are the ones I'd look at first.

1. **What should the inner loss be?** Every generation of the field has reopened this. Sun et al. (2025) leave "bigger and different families of self-supervised tasks" to future work in their Section 2.3; In-Place TTT, TTT-NTP and TTCD (2026) each propose a different answer for LLMs and none is settled. Tractable at small scale: comparing inner objectives on a fixed backbone and a fixed long-context benchmark is a clean, cheap experiment design.

2. **When does TTT help, and can you tell in advance?** The gradient-alignment theorem (Sun et al. 2020), the specialisation account (Hübotter et al. 2025) and the linear-transformer analysis (Gozeten et al. 2025) are partial answers, and SIFT's uncertainty estimate (Hübotter et al. 2024) is the only per-input predictor I found. My reading: a cheap, reliable "should I run TTT on this prompt?" signal for real LLM tasks is open, and it's tractable with small models because you can measure the actual gain for every input.

3. **Does a TTT layer learn, or is it attention in disguise?** Liu et al. (2026) argue the latter for a broad class of layers; Theorem 1 of Sun et al. shows the simplest case is exactly linear attention. Which TTT designs escape that reduction, and whether it matters for performance, is open.

4. **Do the metrics measure what the claims are about?** Song et al. (2026) argue that perplexity and reward are weak evidence for claims about memory or personalisation, and show a controlled case where one-step LoRA updates lower the loss on new facts while the model's free-form recall of those facts stays at zero (abstract). An evaluation thesis here (does TTT on a document let the model *use* that document later, compared with keeping it in context or in a retrieval store?) needs little compute, and I found only this one paper making the case for it.

5. **Fair comparison with test-time scaling at matched compute.** Bansal et al. (2025) claim gradient updates beat thinking tokens for long context; Akyürek et al. (2025) compare against in-context learning. My reading: a systematic, compute-matched comparison of TTT versus sampling-and-voting versus longer reasoning across task types does not exist yet in what I found, and it's exactly the kind of careful empirical study a master's thesis can do well.

6. **Cost and serving.** Per-input fine-tuning breaks the assumption of shared static weights that batched LLM serving relies on; Yang et al.'s RW-TTT (2026) formulate this as a serving problem and report a 9.31× throughput gain over sequential serving (abstract). Amortisation (Bertolissi et al. 2025; SHINE, Liu et al. 2026) is the other route. Both are early.

7. **Stability over a stream.** Resetting the weights after every input avoids accumulating damage but also throws away what was learned; keeping updates, as dynamic evaluation and online TTT do, risks forgetting and drift. TLM uses LoRA to limit forgetting (Hu et al. 2025), and outside TTT, Chen et al. (2025) find that RL forgets less than supervised fine-tuning because of on-policy data (abstract). My reading: how a TTT-adapted model should accumulate updates across a long stream of user inputs without degrading is largely open, and it's where TTT meets continual learning.

8. **Self-generated rewards and labels.** TTRL trains on majority votes, SEAL on self-written data. My reading: what happens when the majority is confidently wrong, and whether the model then reinforces its own error, is the natural failure case to study; I didn't verify a paper that studies it systematically, so check before building on this.

### Reading order

Start with Sun et al. (2020), Sections 2 and 4 only: the template and the gradient-alignment theorem are the foundation for everything, and the paper is short. Then read Hardt & Sun (2024) to see the template at LLM scale in its simplest form, and Akyürek et al. (2025) for the result that made the field take off; in the latter, look at what they train on (how they augment the few demonstrations) and at the comparison with in-context learning. Next read Sun et al. (2025), Section 2, and derive Theorem 1 yourself; then skim Wang, Shi & Fox (2025) to see the whole architecture thread as regression. Then read TTT-E2E (Tandon et al. 2025), where the two threads meet, with Bansal et al. (2025) alongside it for the comparison with thinking tokens. Finish with the two papers that question the field's own claims, Liu et al. (2026) and Song et al. (2026), because a thesis that anticipates those objections will be much stronger. For breadth, keep the survey by Niu et al. (2026) at hand; it relates test-time adaptation, test-time learning and test-time scaling in one framework (abstract), and its reference list will save you weeks.

### Questions to check yourself

1. In the worked example, b = (0, 5) gives g_s = (1, −2). Compute ⟨g_m, g_s⟩ and ℓ_m after the step. What does it show?
2. Check Theorem 1 of Sun et al. (2025) on numbers. Take two tokens with k₁ = (1, 2), v₁ = (3, 1), k₂ = (2, 1), v₂ = (1, 2) and a query q = (1, 3). Compute W₂ = v₁k₁ᵀ + v₂k₂ᵀ, then z = W₂q, and confirm it equals the linear-attention form Σ v_s (k_sᵀ q).
3. Hardt & Sun reset the weights after each input; dynamic evaluation and TTT-E2E carry them forward. Name one thing each choice buys and one thing it costs.

Answers. (1) ⟨g_m, g_s⟩ = (−4)(1) + (−2)(−2) = 0 and ½‖g_s‖² = 5/2, so ℓ_m goes from 10 to 12.5. An auxiliary task that is merely unrelated still hurts, because the curvature term is always paid; you need positive alignment, not just the absence of conflict. (2) W₂ = [[3, 6], [1, 2]] + [[2, 1], [4, 2]] = [[5, 7], [5, 4]], so W₂q = (5 + 21, 5 + 12) = (26, 17); and k₁ᵀq = 7, k₂ᵀq = 5 give 7·(3, 1) + 5·(1, 2) = (26, 17), the same. (3) Resetting gives isolation between inputs and no accumulated drift, at the cost of relearning from scratch every time; carrying updates lets earlier text help later predictions, at the cost of stability and, for serving, the shared-weights assumption.

If you tell me which thread you're leaning toward, the natural next step is a full lesson on it (the TTT-layer thread especially rewards a careful derivation from linear attention to the delta rule to TTT-MLP), or a deeper second-round search around one open problem.

### References

Searched 14 Dec 2026: arXiv API (title/abstract queries), OpenAlex (title search; forward citations of Akyürek et al., Hardt & Sun, Tandon et al.), Semantic Scholar (batch metadata). "Abstract read" means my description comes only from the abstract.

Founding and background
- Krause, Kahembwe, Murray, Renals (2018). Dynamic Evaluation of Neural Sequence Models. ICML. arXiv:1709.07432. Abstract read.
- Sun, Wang, Liu, Miller, Efros, Hardt (2020). Test-Time Training with Self-Supervision for Generalization under Distribution Shifts. ICML. arXiv:1909.13231. Paper read (Sections 2 and 4, Theorem 1).
- Wang, Shelhamer, Liu, Olshausen, Darrell (2020). Tent: Fully Test-time Adaptation by Entropy Minimization. arXiv:2006.10726. Abstract read.
- Schlag, Irie, Schmidhuber (2021). Linear Transformers Are Secretly Fast Weight Programmers. ICML. arXiv:2102.11174. Abstract read.

Surveys
- Liang, He, Tan (2024). A Comprehensive Survey on Test-Time Adaptation under Distribution Shifts. IJCV. doi:10.1007/s11263-024-02181-w, arXiv:2303.15361. Abstract read.
- Xiao, Snoek (2024). Beyond Model Adaptation at Test Time: A Survey. arXiv:2411.03687. Abstract read.
- Zhang et al. (2025). A Survey on Test-Time Scaling in Large Language Models: What, How, Where, and How Well? arXiv:2503.24235. Abstract read.
- Niu et al. (2026). A Survey on Self-Improving Test-Time Intelligence: Feedback-Driven Adapting, Learning, and Scaling at Inference. arXiv:2609.01679. Abstract read.

Thread 1: per-input fine-tuning of LLMs
- Hardt, Sun (2024). Test-Time Training on Nearest Neighbors for Large Language Models. ICLR. arXiv:2305.18466. Abstract read.
- Zhou, Lindqvist, Li (2025). Reproducibility Report: Test-Time Training on Nearest Neighbors for Large Language Models. arXiv:2511.16691. Abstract read.
- Hübotter, Bongni, Hakimi, Krause (2024). Efficiently Learning at Test-Time: Active Fine-Tuning of LLMs. arXiv:2410.08020. Abstract read.
- Akyürek, Damani, Zweiger, Qiu, Guo et al. (2025). The Surprising Effectiveness of Test-Time Training for Few-Shot Learning. ICML. arXiv:2411.07279. Abstract read.
- Hu, Zhang, Chen, Wen, Shuai et al. (2025). Test-Time Learning for Large Language Models. arXiv:2505.20633. Abstract read.
- Zweiger, Pari, Guo, Akyürek, Kim et al. (2025). Self-Adapting Language Models. NeurIPS. arXiv:2506.10943. Abstract read.
- Acikgoz, Qian, Ji, Hakkani-Tür, Tur (2025). Self-Improving LLM Agents at Test-Time. arXiv:2510.07841. Abstract read.
- Zuo, Zhang, Sheng, Qu, Cui et al. (2025). TTRL: Test-Time Reinforcement Learning. NeurIPS. arXiv:2504.16084. Abstract read.
- Yuksekgonul, Koceja, Li, Bianchi, McCaleb et al. (2026). Learning to Discover at Test Time. arXiv:2601.16175. Abstract read.
- Wu, Chen, Zhao, Bosselut (2026). Consolidating Reasoning with Test-Time Training. arXiv:2611.02104. Abstract read.
- Bertolissi, Hübotter, Hakimi, Krause (2025). Local Mixtures of Experts: Essentially Free Test-Time Training via Model Merging. arXiv:2505.14136. Abstract read.
- Liu, Wang, Mao, Gelberg, Maron et al. (2026). SHINE: A Scalable In-Context Hypernetwork for Mapping Context to LoRA in a Single Pass. arXiv:2602.06358. Abstract read.
- Hübotter, Wolf, Shevchenko, Jüni, Krause et al. (2025). Specialization after Generalization: Towards Understanding Test-Time Training in Foundation Models. arXiv:2509.24510. Abstract read.
- Gozeten, Ildiz, Zhang, Soltanolkotabi, Mondelli et al. (2025). Test-Time Training Provably Improves Transformers as In-context Learners. arXiv:2503.11842. Abstract read.

Thread 2: TTT as an architecture
- Sun, Li, Dalal, Xu, Vikram et al. (2025). Learning to (Learn at Test Time): RNNs with Expressive Hidden States. ICML. arXiv:2407.04620. Paper read (Section 2, Theorem 1, Table 1).
- Wang, Shi, Fox (2025). Test-time regression: a unifying framework for designing sequence models with associative memory. arXiv:2501.12352. Abstract read.
- Behrouz, Zhong, Mirrokni (2025). Titans: Learning to Memorize at Test Time. arXiv:2501.00663 (listed as NeurIPS by Semantic Scholar). Abstract read.
- Behrouz, Razaviyayn, Zhong, Mirrokni (2025). It's All Connected: A Journey Through Test-Time Memorization, Attentional Bias, Retention, and Online Optimization. arXiv:2504.13173. Abstract read.
- Behrouz, Razaviyayn, Zhong, Mirrokni (2025). Nested Learning: The Illusion of Deep Learning Architectures. arXiv:2512.24695. Abstract read.
- von Oswald, Scherrer, Kobayashi, Versari, Yang et al. (2025). MesaNet: Sequence Modeling by Locally Optimal Test-Time Training. arXiv:2506.05233. Abstract read.
- Zhang, Bi, Hong, Zhang, Luan et al. (2025). Test-Time Training Done Right. arXiv:2505.23884 (listed as ICLR by Semantic Scholar). Abstract read.
- Zhong, Chen, Martin, Diederichs, Gall et al. (2026). Rethinking Expressivity and Efficiency in Test-Time Training. arXiv:2608.21308. Abstract read.
- Liu, Elflein, Litany, Gojcic, Li (2026). Test-Time Training with KV Binding Is Secretly Linear Attention. arXiv:2602.21204. Abstract read.

Thread 3: long context through training on the context
- Mao, Xu, Li, Meng, Yang et al. (2025). LIFT: A Novel Framework for Enhancing Long-Context Understanding of LLMs via Long Input Fine-Tuning. arXiv:2502.14644. Abstract read.
- Bansal, Zhang, Tiwari, Madaan, Duvvuri et al. (2025). Let's (not) just put things in Context: Test-Time Training for Long-Context LLMs. arXiv:2512.13898. Abstract read.
- Tandon, Dalal, Li, Koceja, Rød et al. (2025). End-to-End Test-Time Training for Long Context. arXiv:2512.23675. Abstract read.
- Feng, Luo, Hua, Zhang, He et al. (2026). In-Place Test-Time Training. arXiv:2604.06169. Abstract read.
- Ouyang, Cai, Hu (2026). Test-Time Training with Next-Token Prediction. arXiv:2606.21803. Abstract read.
- Wang, Dang, Zhu, Wen, Fu et al. (2026). Learning What to Remember: Test-Time Training via Context Distillation. arXiv:2608.01672. Abstract read.

Evaluation, serving, forgetting
- Song, Chen, Kong, Xie, Dong et al. (2026). Beyond Perplexity: A Behavioral Evaluation Framework for Deployment-Memory Claims in LLM Test-Time Training. arXiv:2607.00368. Abstract read.
- Yang, Kou, Tian, Zhang, Chen et al. (2026). RW-TTT: Batched Serving for Request-Owned Test-Time Training State. arXiv:2605.28053. Abstract read.
- Chen, Razin, Narasimhan, Chen (2025). Retaining by Doing: The Role of On-Policy Data in Mitigating Forgetting. arXiv:2510.18874. Abstract read.
