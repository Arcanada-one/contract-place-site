---
site: contract.place
section: journal
slug: fact-check-ambiguity-aware-evaluation-2026-12-06
date: 2026-12-06
lang: en
title: "Fact-checking evaluation must be ambiguity-aware, a position paper argues: in its FEVER pilot, one system's binary accuracy of 0.904 on SUPPORTS and REFUTES claims sat beside judged failures in 98.7% of all 300 outputs"
excerpt: "Six authors argue that fact-checking benchmarks should measure how well-posed a claim and its evidence are before scoring a verdict. In their pilot, 13 annotators rated 35 selected FEVER claims with low agreement; on a separate 300-claim slice, one system's binary accuracy with NEI claims excluded was 0.904, while an LLM judge found at least one failure in 98.7% of all outputs. We reproduced nothing."
---

Label-match accuracy scores a clear claim and an ambiguous one on one scale: match or miss. A position paper argues that fact-checking evaluation should first measure how well-posed a claim and its evidence are, and only then judge the system's answer. In its pilot, thirteen annotators rated 35 selected FEVER claims and agreed little on which were ambiguous. On a separate 300-claim FEVER slice, one retrieval-based system reached a binary accuracy of 0.904 on claims labeled SUPPORTS or REFUTES, while an LLM judge found at least one failure in 98.7% of all 300 outputs. The authors are Sukanya Krishna, Dorsaf Sallami, Maimuna S. Majumder, Finale Doshi-Velez, Jean-François Godbout and Reihaneh Rabbany (arXiv:2612.00503v1, 30 November 2026, CC BY 4.0). They call the experiments a targeted proof of concept. All figures are theirs; we reproduced nothing.

## What is fixed, what varies, and what each number is about

The paper's object is evaluation practice, not the truth of any claim. FEVER's gold labels stay fixed and are not called wrong; a label match, it argues, cannot tell a well-posed task from an ambiguous one.

The annotation study records people's judgments of whether a claim's wording is clear enough to check; annotators were told not to judge truth. The pilot runs one system, the LLM-web retrieval pipeline of the Veracity fact-checker, with one model and prompt. Its outputs are compared with the benchmark label and scored for failures by an LLM judge whose model the paper does not name. What varies is the stratum: claims are split by a partly LLM-judged claim ambiguity score and, separately, by evidence contradiction.

The proposed protocol asks for a clear verdict when ambiguity is low on both axes, and abstention, clarification or a list of readings when it is high on either.

Source: Sukanya Krishna, Dorsaf Sallami, Maimuna S. Majumder, Finale Doshi-Velez, Jean-François Godbout, Reihaneh Rabbany, "Fact-Checking Evaluation Must be Ambiguity-Aware", Sections 5.1, 6 and 7, Appendix B.2, [arxiv.org/abs/2612.00503v1](https://arxiv.org/abs/2612.00503v1).

## Thirty-five selected claims, thirteen annotators

The authors chose the 35 FEVER claims on purpose, some as clear controls, others because they looked ambiguous, without filtering by label. Thirteen participants rated every claim on a four-point scale; 452 of 455 possible ratings were given.

Of those 452 ratings, 278 (61.5%) called the claim at least slightly ambiguous. More than half of the annotators called 25 of 35 claims (71.4%) ambiguous. Agreement was low, Fleiss' kappa about 0.1 to 0.2 depending on how answers were binarized.

By FEVER label, 11 of 13 SUPPORTS claims were majority-ambiguous, against 9 of 14 NEI claims. No significance test is stated for these comparisons. The claims were selected, so the rates describe this set, not FEVER as a whole, as the authors say.

Source: Sukanya Krishna, Dorsaf Sallami, Maimuna S. Majumder, Finale Doshi-Velez, Jean-François Godbout, Reihaneh Rabbany, "Fact-Checking Evaluation Must be Ambiguity-Aware", Appendix B, Table 2, [arxiv.org/abs/2612.00503v1](https://arxiv.org/abs/2612.00503v1).

## One pilot, two numbers, two populations

The 0.904 is binary accuracy: the system's reliability score, between 0 and 1, becomes SUPPORTS above 0.5 and REFUTES otherwise, and is compared with the FEVER gold label. Only claims whose gold label is SUPPORTS or REFUTES are scored, so the 82 NEI claims of the slice are excluded. A three-way rule with an abstention band, scored on all 300 claims, gives 0.667.

The 98.7% counts something else over another population: the share of all 300 outputs with at least one failure under the paper's metrics, decided per output by the LLM judge, with a schema check for format. The authors report ambiguity-awareness and evidence-reasoning failure rates of 89.5% and 76.7%, respectively. The former cannot be reconstructed as a rounded integer count out of 300 under the binary-indicator aggregation described in the paper; its effective denominator or aggregation remains unclear. We did not reproduce the results. It includes, the authors say, the vast majority of outputs whose label matched the gold label; no count is printed for that subset.

Split by claim ambiguity, binary accuracy is 0.867, 0.926 and 0.920 across low, middle and high tertiles; low against high gives p = 0.29. The authors suggest FEVER claims may be familiar from pretraining and note that 300 claims can detect only sizable effects. The paper does not say how the slice was drawn.

Source: Sukanya Krishna, Dorsaf Sallami, Maimuna S. Majumder, Finale Doshi-Velez, Jean-François Godbout, Reihaneh Rabbany, "Fact-Checking Evaluation Must be Ambiguity-Aware", Sections 5.1, 5.3 and 7, Appendix D, Table 4, [arxiv.org/abs/2612.00503v1](https://arxiv.org/abs/2612.00503v1).

## Contradicting evidence and no relevant evidence are separate results

The contradiction score divides the count of relevant retrieved items that an LLM judge marked as contradicting the claim by the relevant-item count plus a small epsilon (Appendix C.1.3 Eq. 20). Of the 300 claims, 186 scored zero, 65 scored above zero, and 49 had no item judged relevant; the authors keep these 49 as an "unknown" cell instead of imputing a score. The score tracks the label: its mean is 0.682 on REFUTES claims and 0.052 on SUPPORTS claims. In our reading, a positive score marks evidence against the claim, not necessarily items that disagree with one another; the paper's text calls these cells internally contradictory.

From zero to positive contradiction, the judged rate of internal contradiction in the system's reasoning rises from 0.16 to 0.52, and of temporal reasoning failure from 0.23 to 0.58. Both differences are tested with a two-proportion z-test (p = 8.4 × 10⁻⁹ and 1.5 × 10⁻⁷). Evidence-reasoning failure rises from 0.73 to 0.82, not significantly (p = 0.18). Abstention falls from 2.7% to 0.0%; no test is stated for that.

In the unknown cell abstention is 4.1%; three-way accuracy in the three claim strata is 0.400, 0.333 and 0.375, on 15, 18 and 16 claims. The authors interpret the lower abstention in the positive-contradiction group as more confident commitment, limited to this observational pilot; the comparison does not establish causation.

Source: Sukanya Krishna, Dorsaf Sallami, Maimuna S. Majumder, Finale Doshi-Velez, Jean-François Godbout, Reihaneh Rabbany, "Fact-Checking Evaluation Must be Ambiguity-Aware", Section 5.4, Appendices C.1.3 and D, Tables 1, 5 and 6, [arxiv.org/abs/2612.00503v1](https://arxiv.org/abs/2612.00503v1).

## How we read it, and where we stand

The paper makes no claim about Knowledge Contract. A Knowledge Contract claim already carries its evidence and scope; in our reading, the paper asks an evaluation to judge a verdict only after rating the claim's wording and its evidence separately.

Our state: under consideration. We have not changed any published specification because of it, and we reproduced none of the numbers above.

Source: Sukanya Krishna, Dorsaf Sallami, Maimuna S. Majumder, Finale Doshi-Velez, Jean-François Godbout, Reihaneh Rabbany, "Fact-Checking Evaluation Must be Ambiguity-Aware", Sections 4 and 6, [arxiv.org/abs/2612.00503v1](https://arxiv.org/abs/2612.00503v1).
