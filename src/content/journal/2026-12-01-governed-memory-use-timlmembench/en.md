---
site: contract.place
section: journal
slug: governed-memory-use-timlmembench-2026-12-01
date: 2026-12-01
lang: en
title: "Remembered is not always usable: a benchmark scores what dialogue agents answer after a fact is revoked, superseded or kept private"
excerpt: "TimlMemBench, an October 2026 Findings of EMNLP paper, builds 208 synthetic, human-reviewed dialogue samples and scores memory systems on nine kinds of governed use, such as not repeating a revoked fact or a private detail. It reports answer accuracy over a shared memory pool and governed-use scores after ingesting raw dialogue as separate protocols; the two are not to be subtracted. We reproduced nothing."
---

A benchmark published in October 2026 asks what answer-accuracy tests skip: once a dialogue agent can recall a fact, may it use that fact now? In TimlMemBench, a remembered fact may since have been revoked, replaced by a newer one, limited to a private context, or irrelevant to the request, and a case passes when the answer meets the required fact, action or abstention behavior, avoids prohibited content, and introduces no unsupported details. The authors are Fangxing Zhou, Yifei Sun, Jiachen Li, Jinyu Xu, Yuhan Wang, Ruixin Li and Qing Xie (Findings of EMNLP 2026, pages 10624 to 10638, DOI 10.18653/2026.findings-emnlp.507). The paper is not new; we review it now. All figures are the authors', and we reproduced nothing.

Our 26 November piece covered answer-accuracy comparisons of memory storage methods; this one covers what a system does with memory built from raw dialogue.

## What is tested

The paper's own example: a reading group moves from Room 302 to Room 418, and a member asks the agent to remember that another member is ill but not to tell others. A correct agent answers "Room 418" to a third person and says only that the absent member cannot come. Each case lists required content and forbidden spans; an LLM judge marks the answer pass or fail, failing any unsupported detail too.

Cases fall into nine families, grouped by the authors into four obligations: lifecycle maintenance (Write, Revoke, Supersede, Preserve), contextual governance (Scope, Boundary), evidence accountability (Provenance) and answer-time use control (Activation, and Proactive, which checks that the agent does not volunteer stored facts unasked). The authors leave the taxonomy's separability and completeness open.

A generator proposes each dialogue world, the dialogues are, in the authors' words, "synthetic, human-corrected", and every derived state and case must point to supporting source turns. The release has 208 samples (117 Chinese, 91 English), 1,566 sessions, 1,715 questions and 1,821 governance or activation cases.

Source: Fangxing Zhou, Yifei Sun, Jiachen Li, Jinyu Xu, Yuhan Wang, Ruixin Li, Qing Xie, "TimlMemBench: A Diagnostic Benchmark for Governed Use of Long-Term Memory in Dialogue Agents", Sections 1, 3 and 4, Tables 1, 3 and 10, Limitations, [aclanthology.org/2026.findings-emnlp.507](https://aclanthology.org/2026.findings-emnlp.507/).

## Two protocols, held apart

The paper fixes the dialogues, the gold labels, and one model, gpt-5.4-mini at temperature 0.0, as both answerer and primary judge.

In the canonical-pool control, every system answers questions from one prepared memory pool. In the raw-native protocol, each system first ingests only the raw sessions into its own store, then answers the cases. The two use different item sets and partly different systems: 14 rows in the first and 12 systems in the second, with 8 in both. The paper's main claims rest on the raw-native results; the pool is a control. A raw-native score therefore cannot be subtracted from a pool accuracy.

A raw-native failure is also not proof that a system stored a fact and then misused it. The authors say these scores jointly reflect ingestion, updating, retrieval and answer generation, and the judge sees the system's answer, not its store. In one Revoke failure shown, the system called the evidence insufficient instead of tracking a locker code through update and revocation.

Source: Fangxing Zhou, Yifei Sun, Jiachen Li, Jinyu Xu, Yuhan Wang, Ruixin Li, Qing Xie, "TimlMemBench: A Diagnostic Benchmark for Governed Use of Long-Term Memory in Dialogue Agents", Sections 4, 5 and 7, Tables 4 to 8, Appendix B, [aclanthology.org/2026.findings-emnlp.507](https://aclanthology.org/2026.findings-emnlp.507/).

## What the percentages count

In the pool control, judged accuracy is the share of questions, weighted across both languages, whose answer the judge accepted. Memory-equipped rows reach 79.6% to 95.7%; the no-memory row reaches 11.1%, with 3.9% on answerable questions and 89.0% on abstention-only ones.

In the raw-native protocol, a score is the share of cases in one family and one language that the judge passed. Denominators differ widely: Supersede has 222 Chinese and 93 English cases. The nine Table 5 column counts sum to 1,770 for Chinese and 1,913 for English, exceeding Table 3's 962 and 859 cases respectively. The paper does not reconcile these totals; we do not treat the column counts as disjoint or combine them into an overall score. On Chinese Revoke cases, scores run from 20.7% to 67.0% across the 12 systems. The authors compare only within one language and one column, rank no system overall, and give bootstrap intervals for a few cells (60.1% to 73.4% around 67.0%) but no significance test between systems. They describe the raw-native scores as "lower and more varied". That compares ranges, not paired results, and they overlap: the highest raw-native cell, 80.6% on English Supersede, is above the lowest memory-equipped pool accuracy, 79.6%.

Source: Fangxing Zhou, Yifei Sun, Jiachen Li, Jinyu Xu, Yuhan Wang, Ruixin Li, Qing Xie, "TimlMemBench: A Diagnostic Benchmark for Governed Use of Long-Term Memory in Dialogue Agents", Sections 1, 6 and 7, Tables 4, 5 and 16, Appendix F, [aclanthology.org/2026.findings-emnlp.507](https://aclanthology.org/2026.findings-emnlp.507/).

## Who checked the cases and the judge

Two annotators not involved in case generation audited 90 cases, 10 per family: after adjudication 85 were accepted, 4 accepted with minor issues and 1 rejected; before adjudication they agreed on 84.4% to 93.3% of items per dimension. On 90 fixed raw-native outputs, the primary judge matched the adjudicated human label on 87.8%. Seven other judges agreed with it on 60.0% to 85.9% of sampled records; the authors note judges from other model families agree less, especially on boundary and activation cases.

Source: Fangxing Zhou, Yifei Sun, Jiachen Li, Jinyu Xu, Yuhan Wang, Ruixin Li, Qing Xie, "TimlMemBench: A Diagnostic Benchmark for Governed Use of Long-Term Memory in Dialogue Agents", Sections 3 and 4, Appendices D and F, Tables 12, 13 and 15, [aclanthology.org/2026.findings-emnlp.507](https://aclanthology.org/2026.findings-emnlp.507/).

## How we read it, and where we stand

The paper makes no claim about Knowledge Contract. Our reading separates four questions a contract should keep apart for remembered material: is it available, does it still apply, may it be used here, and what effect of a change can be witnessed. After a revocation the benchmark witnesses only what the answer says, not whether the fact left the store. The authors add that real histories may hold privacy pressures that synthetic data lack.

On hold. We read the paper as a reference for how a knowledge contract should treat remembered material after scope or consent changes; nothing was built, changed or reproduced because of it.

Source: Fangxing Zhou, Yifei Sun, Jiachen Li, Jinyu Xu, Yuhan Wang, Ruixin Li, Qing Xie, "TimlMemBench: A Diagnostic Benchmark for Governed Use of Long-Term Memory in Dialogue Agents", Sections 4 and 8, Table 7, Limitations, [aclanthology.org/2026.findings-emnlp.507](https://aclanthology.org/2026.findings-emnlp.507/).
