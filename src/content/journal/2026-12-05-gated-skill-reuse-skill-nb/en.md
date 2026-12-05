---
site: contract.place
section: journal
slug: gated-skill-reuse-skill-nb-2026-12-05
date: 2026-12-05
lang: en
title: "A stored agent skill that carries its own conditions: SKILL.nb gates every step and, on one web benchmark, its authors report 91.7% three-run retention conditional on first-round success"
excerpt: "SKILL.nb, a June 2026 arXiv paper, stores a web-agent procedure as a notebook whose steps have state gates and a natural-language fallback, with evidence thresholds for formalizing or demoting a step and retiring the workflow. On WebArena-Verified the authors report 91.7% retention over three re-runs among tasks solved in a first round, with method-specific populations and repair paths. We reproduced nothing."
---

A June 2026 paper describes a reusable agent skill that carries its own conditions of use. Each stored step has state checks before and after it runs, a fallback from code to a natural-language procedure once its precondition holds, and accumulated evidence that decides when the step becomes code, when it reverts, and when the whole skill is retired. On the 812-task WebArena-Verified benchmark, the authors report that 91.7% of the tasks their system solved in a first round were solved again in all three perturbed re-runs of the frozen skill. The authors are Amine El Hattami, Nicolas Chapados and Christopher Pal (arXiv:2606.08049v1, submitted 6 June 2026). The paper is not new, only new to our reading. All figures are the authors'; we reproduced nothing.

## What a stored skill carries

SKILL.nb stores each procedure as a versioned Jupyter notebook. Each step holds a local intent, a natural-language procedure, an optional executable realization, and two gates: a precondition and a postcondition.

A gate is a deterministic predicate over browser-observable state and task-provided expected values, such as URLs, form values and page text. The authors state gates never call the benchmark evaluator or hidden success labels.

At run time each step checks its precondition. If a mismatch is attributed to environmental drift and a local repair succeeds, execution may proceed; otherwise the step fails before attempting any realization. Once admitted, the step tries code, the natural-language procedure, then the bare intent, until one satisfies the postcondition. Workflow-level recovery is separate (Algorithm 1). If none does within the retry budget, the run is unresolved, its trace goes to offline maintenance, and the stored skill changes only after offline validation accepts a repair or replacement.

Source: Amine El Hattami, Nicolas Chapados, Christopher Pal, "SKILL.nb: Selective Formalization and Gated Execution for Durable Agent Workflows", Sections 3.1 and 3.4, Appendices A.5 and A.6, Table 5, [arxiv.org/abs/2606.08049v1](https://arxiv.org/abs/2606.08049v1).

## Evidence rules for formalizing, demoting and retiring

A retired workflow leaves active retrieval but is kept for rollback and analysis. A step gets executable code when enough validated execution segments support it. Its code is demoted to natural-language guidance when the count of accepted repairs reaches a threshold and maintenance review accepts the change. Retirement uses a repair burden between 0 and 1: accepted repair token cost per step, capped and averaged over steps.

Thresholds are picked by replaying candidates on historical logs; a candidate is kept when a one-sided Wilson upper bound on its estimated violation rate stays within a budget of 0.05. The authors call this replay-relative, not a guarantee under future interface shifts. They add that a gate false positive can admit an invalid execution or repair, and that their benchmarks exercise creation and formalization more thoroughly than demotion and retirement.

Source: Amine El Hattami, Nicolas Chapados, Christopher Pal, "SKILL.nb: Selective Formalization and Gated Execution for Durable Agent Workflows", Sections 3.2, 3.3 and 5, Appendices A.5, A.7, A.8, B.1, Tables 5 and 6, [arxiv.org/abs/2606.08049v1](https://arxiv.org/abs/2606.08049v1).

## What the WebArena-Verified percentages count

The authors re-ran all methods in one harness with the same model, tool access and execution budget; reasoning-effort and temperature settings differ by method. Success is decided by the benchmark's evaluator.

First round, all 812 tasks, every method starting without stored state: SKILL.nb succeeds on 53.7% of tasks, the next-best method, ReasoningBank, on 49.8%. The 3.9-point lead is checked with a two-sided continuity-corrected McNemar test on paired per-task outcomes, p=0.029; no other significance test is stated.

Retention. The population is the tasks each method solved in the first round, so it differs by method; counts are not printed. The state behind each success is frozen and re-executed three times with varied start URLs and paraphrased task templates. A task counts only if all three runs succeed without edits: 91.7% for SKILL.nb, 76.2% for ReasoningBank, 71.6% for AWMonline. The figure is conditional on first-round success.

Repair. Artifacts that failed re-execution are repaired through each method's own update path. At a budget of 2 attempts, 72.9% of SKILL.nb's failed artifacts return to success, against 63.0% for ReasoningBank and 58.0% for AWMonline. Regression, the share of previously passing tasks that fail after an accepted update, is 4.2% against 15.0% and 17.0% in the same order. It is measured per method, on that method's earlier passes with cached traces. SKILL.nb makes a repair pass promotion; no common gate was imposed. The authors say the comparison characterizes native update behavior, not a matched ablation.

Source: Amine El Hattami, Nicolas Chapados, Christopher Pal, "SKILL.nb: Selective Formalization and Gated Execution for Durable Agent Workflows", Section 4, Appendix B, Tables 1, 5, 8 and 10, Figure 1, [arxiv.org/abs/2606.08049v1](https://arxiv.org/abs/2606.08049v1).

## Version drift, transfer and the token figure

GitLab. On 180 single-site GitLab tasks, state built on GitLab 15.7 was frozen and restored before each task on versions 16.11 and 18.9. On 18.9 SKILL.nb solved 110 of 180 tasks fresh and 111 with the frozen state; on 16.11, 111 fresh and 108 frozen. The authors call this consistent with gated fallback. AWMonline went from 88 to 62 of 180 on 18.9, ReasoningBank from 90 to 70. This covers one application.

Mind2Web: one round, the benchmark's own metrics, point estimates without intervals or tests. On the cross-domain split (912 in the header) task success is 1.9% for SKILL.nb and 1.6% for the best baseline; step success is 39.7% against 36.6%. On the cross-task split (252 in the header) SKILL.nb's task success, 4.7%, is below ReasoningBank's 4.8%.

Tokens. Over five WebArena-Verified rounds, SKILL.nb's maintenance tokens per successful task fall to 69.2% of its round-1 value. It counts LLM input and output tokens of maintenance, not wall-clock latency, storage or human review, and no baseline is reported beside it.

Source: Amine El Hattami, Nicolas Chapados, Christopher Pal, "SKILL.nb: Selective Formalization and Gated Execution for Durable Agent Workflows", Sections 3.2, 4 and 5, Appendices A.8 and B, Tables 2 and 12, Figure 11, [arxiv.org/abs/2606.08049v1](https://arxiv.org/abs/2606.08049v1).

## How we read it, and where we stand

The paper makes no claim about Knowledge Contract. Our reading: a stored procedure that is reused only while its stated preconditions hold, that refuses a step whose precondition fails unrepaired, and has an evidence rule for retirement, is the shape a knowledge contract asks for.

On hold. We read the paper as a reference; nothing was built, changed or reproduced because of it.

*Correction, 2026-12-05: an earlier version let the fallback follow any failed gate. In Algorithm 2 (Appendix A.6) a failed, unrepaired precondition stops the step.*

Source: Amine El Hattami, Nicolas Chapados, Christopher Pal, "SKILL.nb: Selective Formalization and Gated Execution for Durable Agent Workflows", Sections 3 and 5, Appendices A.6 and A.8, [arxiv.org/abs/2606.08049v1](https://arxiv.org/abs/2606.08049v1).
