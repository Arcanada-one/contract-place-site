---
site: contract.place
section: journal
slug: agents-are-systems-repeated-runs-2026-12-13
date: 2026-12-13
lang: en
title: "Agents Are Systems, Not Models: What Configuration Changes, and How Many Runs It Takes"
excerpt: "Wiedmann and co-authors vary five agent settings in a full grid on four tasks. They report that, in the main grid of three Qwen3.5 models, task information had the largest effect, a prompt to verify the weakest, and that 42% of configurations completed in some of five runs but not in others."
---

Luis Wiedmann, Leander Girrbach, Cordelia Schmid and Zeynep Akata vary an agent's configuration instead of treating it as fixed. In the main grid of three Qwen3.5 models on four tasks, the information given to the agent had the largest effect and a prompt to verify the smallest. All numbers below are the authors' own; we ran and reproduced nothing.

## What was varied, and what is counted

A coding agent must find and run a specialist model on four tasks: redshift estimation, astronomy questions, promoter prediction and RNA folding. Five axes are crossed in full: information (none, identity, interface, protocol), reasoning (three styles), verification (none, asked, reported, binding), time budget (5, 10 or 20 minutes) and model (three Qwen3.5 sizes). That gives 432 configurations (cells) per task, each run five times: 2,160 runs per task (Sections 3.1 and 4.1, Table 2).

A run "completes" if the agent submits an answer with the finish tool before its budget ends; incomplete runs get no score. A "genuine attempt" is a completed run scoring above a trivial baseline by a set margin. The score, gap closed, exists for three of the four tasks.

Source: Luis Wiedmann, Leander Girrbach, Cordelia Schmid, Zeynep Akata, "Agents Are Systems, Not Models: Rethinking Agentic Evaluation", Sections 3 and 4.1, [arXiv:2610.01618v2](https://arxiv.org/abs/2610.01618v2).

## Repeated runs disagree about finishing

Across the four tasks, 42% of cells complete in some of their five runs but not in others; by task, 40.3%, 18.1%, 36.1% and 72.0% (Section 4.2, Table 2). It is a descriptive share of cells, not runs; we found no significance test or interval.

The authors take "about five runs" from a reliability formula (Spearman and Brown), solved for a reliability of 0.8 when comparing cells within one task. Their text says five suffice on average among genuine attempts; Table 9 is less tidy: pooled over the three scored tasks the figure is 4.7 runs among genuine attempts and 6.2 over all runs, and for the astronomy-questions task it is 54.0 among genuine attempts. The interval of one cell's mean stays wide even at five runs.

Source: Luis Wiedmann, Leander Girrbach, Cordelia Schmid, Zeynep Akata, "Agents Are Systems, Not Models: Rethinking Agentic Evaluation", Section 4.2, Tables 2 and 9, Appendix A.4, [arXiv:2610.01618v2](https://arxiv.org/abs/2610.01618v2).

## Information first, prompted verification last

An axis's effect is the range of its mean gap closed across levels, divided by the within-cell standard deviation (Table 3). For information it is 1.925 on promoter prediction, 1.452 on redshift estimation and 1.496 on RNA folding; for the verification prompt, 0.131, 0.130 and 0.077 on the same tasks. Information ranks first and verification fifth of five on each. Information ranks first in at least 99% of bootstrap samples (Appendix A.11). No test is stated for verification ranking last. In a linear model its partial η² is 0.000 to 0.003, with 95% bootstrap intervals reaching at most 0.012, and on redshift estimation Budget falls below it by that measure (Appendix A.11, Table 20). That ranking is the main grid's; ranked separately over four axes, Qwen-122B and Step-3.7-Flash put verification at a mean rank of 3.00 to 3.67 of four, with or without the oracle (Table 14). With the closed model Claude Sonnet 5, Budget ranked first and Information second on all three scored tasks (Section 4.3, Table 17).

Lower information levels also cost more and run longer, and more information lowers calibration error, most at the protocol level (Section 4.2). Calibration error is predicted minus actual score, scaled; agents predict only at the reported and binding verification levels. Cost and runtime figure values were not read.

Source: Luis Wiedmann, Leander Girrbach, Cordelia Schmid, Zeynep Akata, "Agents Are Systems, Not Models: Rethinking Agentic Evaluation", Sections 4.2 and 4.3, Tables 3, 14, 17 and 20, Appendices A.9 and A.11, [arXiv:2610.01618v2](https://arxiv.org/abs/2610.01618v2).

## An oracle tool helps; misuse was checked

In a separate full-grid rerun with two models, agents could call an oracle scoring their submission against the reference. Pooled over the three scored tasks (Table 13), Qwen-122B rises from 0.822 to 0.923 gap closed and its calibration error falls from 0.093 to 0.002; Step-3.7-Flash rises from 0.865 to 0.889 and falls from 0.073 to 0.026. Cost per run rises from 0.245 to 0.358 and from 0.126 to 0.177 US dollars (estimated from token counts at list prices).

Test-label scoring permits answer search. The authors flag a run as likely hill-climbing if it calls the oracle at least five times and at least half of the repeated calls follow only file edits. By that heuristic 4.4% of oracle runs (210 of 4,800) are flagged. Excluding them moves pooled scores from 0.923 to 0.922 and from 0.889 to 0.878, still above the baselines of 0.822 and 0.865 (Appendix A.14).

Source: Luis Wiedmann, Leander Girrbach, Cordelia Schmid, Zeynep Akata, "Agents Are Systems, Not Models: Rethinking Agentic Evaluation", Section 4.3, Table 13, Appendices A.8, A.9 and A.14, [arXiv:2610.01618v2](https://arxiv.org/abs/2610.01618v2).

## Limits the authors state

The full grid covers four tasks in two scientific domains; memory and multi-agent coordination are excluded. Their finding that some behaviours respond more to system design than to prompting is shown on one behavioural dimension, verification. Appendix A.12 adds that only completed runs have scores, and that part of the small model's drop with more budget is a selection effect. As support rather than a limit, they report: on two added medical tasks, mixed-completion cells were 14% and 8%, against 42% on the matching subset of the four tasks (Appendix A.10, Table 19). They conclude that single-run unreliability depends on the task, but repeated runs remain necessary.

Source: Luis Wiedmann, Leander Girrbach, Cordelia Schmid, Zeynep Akata, "Agents Are Systems, Not Models: Rethinking Agentic Evaluation", Section 4.3, Limitations, Appendices A.10 and A.12, [arXiv:2610.01618v2](https://arxiv.org/abs/2610.01618v2).

## Our state

Proposed. The preregistration requirements of our agent-reliability pilot already ask for at least three runs per arm (decision of 2026-12-12). The paper's estimate of about five runs motivates our proposal of five runs per arm, or a stopping rule declared in advance. The paper's four tasks do not let us transfer its number directly.

The pilot's preregistration item and its orchestration experiment are open with no assignee (read 2026-12-13 04:19 UTC). Nothing has been run.

Our capability gateway's evaluation reference already requires paired same-task measurement, complete costs, independent acceptance and uncertainty reporting. It does not claim memory or multi-agent coverage.

Earlier coverage: [Towards a Science of AI Agent Reliability](https://contract.place/en/journal/science-of-agent-reliability-2026-12-08/). No public pull request exists for our side, so we link the paper only.

Source: Luis Wiedmann, Leander Girrbach, Cordelia Schmid, Zeynep Akata, "Agents Are Systems, Not Models: Rethinking Agentic Evaluation", [arXiv:2610.01618v2](https://arxiv.org/abs/2610.01618v2).
