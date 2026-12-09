---
site: contract.place
section: journal
slug: ager-certificate-reinspection-unknowns-2026-12-09
date: 2026-12-09
lang: en
title: "Certificate-Guided Reinspection for Neuro-Symbolic LLM Reasoning: What AGER Measures and What Default-False Certificates Assume"
excerpt: "Nghia Quang Nguyen, Hoang-Loc Cao, Truong Thanh Hung Nguyen, Tai Le Quy, Duc-Lung Vu, and Hung Cao introduce AGER and AskCert across five legal and regulatory tasks and two 8-9B models, showing targeted reinspection beats prompting and closed-world symbolic baselines while highlighting how default-false closure bounds certificate meaning."
---

Symbolic engines execute Boolean logic exactly, yet neuro-symbolic pipelines fail when an LLM misreads text or leaves facts unresolved. In "Which Facts Deserve a Second Look? Certificate-Guided Evidence Reinspection for Neuro-Symbolic LLM Reasoning" (arXiv:2612.07766v1), Nghia Quang Nguyen, Hoang-Loc Cao, Truong Thanh Hung Nguyen, Tai Le Quy, Duc-Lung Vu, and Hung Cao introduce AGER (AskCert-Guided Evidence Reinspection) so the rule engine selects which facts to recheck. All figures come from the authors' reported runs; we did not reproduce them.

## How AGER Selects Facts to Reinspect

AGER separates LLM extraction from Boolean evaluation over an acyclic rule card (atoms, rules, goal). Extraction proposes Boolean values or unresolved statuses with quotes and interpretations; grounding accepts a value only if its verbatim quote appears in the text, leaving missing or unmatched items unknown. AskCert compiles each card into a reduced ordered binary decision diagram (ROBDD) and evaluates completion-based semantics over all Boolean completions. When all completions agree, AskCert outputs TRUE or FALSE with a subset-minimal certificate via lexicographic greedy deletion; otherwise it returns UNKNOWN and decision-relevant unknowns (residual diagram variables). By Proposition 1 (Decision locality) and Corollary 1 (Error localization), any error in a decided outcome against a reference reading under the same rule puts at least one wrong or unsupported assignment in the certificate, while assigning all relevant unknowns guarantees a decision as long as the accepted evidence stays fixed. Algorithm 1 uses at most three AskCert calls per goal and three LLM calls per case (extraction, certificate verification accepting only quote-backed revisions, unknown resolution), then re-certifies with provenance tags (quoted, revised, assumed).

Source: Nghia Quang Nguyen, Hoang-Loc Cao, Truong Thanh Hung Nguyen, Tai Le Quy, Duc-Lung Vu, and Hung Cao, "Which Facts Deserve a Second Look? Certificate-Guided Evidence Reinspection for Neuro-Symbolic LLM Reasoning", arXiv:2612.07766v1, Sections 3.1-3.2, 4.1-4.5, Proposition 1, Corollary 1, Algorithm 1, [arxiv.org/abs/2612.07766v1](https://arxiv.org/abs/2612.07766v1).

## Benchmark Scope and Headline Comparisons

Evaluation covers five tasks and 736 test cases: four LegalBench tasks (hearsay, 94 binary; personal jurisdiction, 50 binary; successor liability, 47 multi-label across four exceptions; Abercrombie, 95 five-class trademark cases) and PrivaCI-Bench's EU AI Act task (450 synthetic cases split evenly across permit, prohibit, not applicable). Qwen3.5-9B and Llama-3.1-8B-Instruct run in BF16 via vLLM on one NVIDIA GB10 (1,024-token cap), drafting and revising rule cards on five training examples before freezing them. In Table 1, AGER achieves top accuracy in all ten task-model settings and top macro-F1 in nine (except Llama on Abercrombie: Self-Refine 0.441 vs. AGER 0.418). Accuracy gains over the strongest baseline span 1.1 to 12.8 percentage points, peaking on successor liability with Llama (0.532 vs. CoT 0.404; 25 vs. 19 of 47). Pooled over 736 cases, AGER scores 82.7% (609) with Qwen and 74.3% (547) with Llama, beating Self-Consistency (78.1% and 67.4%) in at most three calls vs. five (EU AI Act gains: 3.3 and 5.1 points). On identical cards, AGER beats closed-world LLM+PYTHEN in all ten settings, peaking on Abercrombie with Qwen (77 vs. 31 of 95).

Source: Nghia Quang Nguyen, Hoang-Loc Cao, Truong Thanh Hung Nguyen, Tai Le Quy, Duc-Lung Vu, and Hung Cao, "Which Facts Deserve a Second Look? Certificate-Guided Evidence Reinspection for Neuro-Symbolic LLM Reasoning", arXiv:2612.07766v1, Sections 5, 6.1, Table 1, [arxiv.org/abs/2612.07766v1](https://arxiv.org/abs/2612.07766v1).

## Ablations, Target Selection, and the Default-False Assumption

Qwen3.5-9B ablations on hearsay (94) and personal jurisdiction (50) show full AGER beats no reinspection by 6.4 points on hearsay (0.840 vs. 0.777; 79 vs. 73) and 6.0 on personal jurisdiction (0.900 vs. 0.840; 45 vs. 42). Disabling verification (0.745, 0.820) or resolution (0.734, 0.820) alone trails no reinspection, indicating sequential complementarity. In Table 3, certificate-guided selection matches or beats All-Fact reinspection (0.840 vs. 0.819; 0.900 vs. 0.900) while revisiting 24 to 31% fewer atoms (1.9 vs. 2.5; 1.8 vs. 2.6) and 6 to 8% fewer tokens (3,203 vs. 3,417; 3,569 vs. 3,892), with smaller gains over ten-seed Random (0.7 and 1.2 points). To force a prediction, Algorithm 1 tags unquoted resolution outputs as assumed and, on line 11, sets remaining relevant unknowns to 0 (false) tagged assumed. Proposition 2 guarantees a decided status and a SAT-checkable subset-minimal certificate absent computational error.

Source: Nghia Quang Nguyen, Hoang-Loc Cao, Truong Thanh Hung Nguyen, Tai Le Quy, Duc-Lung Vu, and Hung Cao, "Which Facts Deserve a Second Look? Certificate-Guided Evidence Reinspection for Neuro-Symbolic LLM Reasoning", arXiv:2612.07766v1, Sections 4.3-4.4, 6.2-6.3, Algorithm 1, Proposition 2, Tables 2-3, [arxiv.org/abs/2612.07766v1](https://arxiv.org/abs/2612.07766v1).

## Reported Limitations

Section 7 notes seven limits: ablations span two tasks and one backbone; gains over Random lack significance tests and transition analysis; prompting baselines lack rule clarifications, atom questions, and matched call budgets; LLM-drafted cards lack expert review; lexical quote matching does not prove semantic support; verification can repeat extraction errors; and certificates may depend on assumed or unreinspected facts. The authors emphasize that AGER is strictly a research prototype and does not constitute legal counsel; decisions affecting rights still require qualified legal review.

Source: Nghia Quang Nguyen, Hoang-Loc Cao, Truong Thanh Hung Nguyen, Tai Le Quy, Duc-Lung Vu, and Hung Cao, "Which Facts Deserve a Second Look? Certificate-Guided Evidence Reinspection for Neuro-Symbolic LLM Reasoning", arXiv:2612.07766v1, Sections 4.5, 5, 7, [arxiv.org/abs/2612.07766v1](https://arxiv.org/abs/2612.07766v1).

## What This Means for Knowledge Contract

In our Knowledge Contract analysis (distinct from the authors' claims), AGER clarifies the boundary between formal derivability and operational authorization. AskCert's provenance tags separate quoted from assumed assignments, and because Algorithm 1 applies default-false closure only on the undecided path (and a subset-minimal certificate can exclude defaulted atoms), Proposition 2's certificate may depend on assumed or defaulted assignments: it proves conditional rule entailment under the committed state, not real-world truth or authority to act. Operational pipelines should hold unresolved relevant unknowns as UNKNOWN or trigger evidence acquisition instead of defaulting to false, and require semantic verification plus audited rules beyond lexical quotes. Status for this paper only: reference-only; no production change or reproduction of these experiments.

Source: Nghia Quang Nguyen, Hoang-Loc Cao, Truong Thanh Hung Nguyen, Tai Le Quy, Duc-Lung Vu, and Hung Cao, "Which Facts Deserve a Second Look? Certificate-Guided Evidence Reinspection for Neuro-Symbolic LLM Reasoning", arXiv:2612.07766v1, Sections 4.3-4.4, 7, Algorithm 1, Proposition 2, [arxiv.org/abs/2612.07766v1](https://arxiv.org/abs/2612.07766v1).
