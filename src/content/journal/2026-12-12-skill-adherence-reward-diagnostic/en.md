---
site: contract.place
section: journal
slug: skill-adherence-reward-diagnostic-2026-12-12
date: 2026-12-12
lang: en
title: "Rewarding Agents for Following Skills, and Where Following Misleads"
excerpt: "Huang et al. add a skill-adherence score to the reinforcement-learning reward and report higher success than outcome-only training with the same skills. Their own appendix shows a fully adherent run that failed and a low-adherence run that succeeded, so our evaluation plan admits adherence only as a diagnostic beside an independent outcome."
---

Jianxin Huang and six co-authors score how closely an agent follows a supplied skill, add that score to the training reward, and report higher success than training on outcome alone with the same skills. The same paper documents a fully adherent run that failed and a low-adherence run that succeeded. All numbers below are the authors' own; we ran and reproduced nothing.

## Rewarding adherence

Jianxin Huang, Fengyuan Lu, Weinong Wang, Haotian Xu, Jingyi Peng, Takashi Isobe and Qi Fan define Skill Adherence as a score from 0 to 1: an LLM scorer that does not receive the task-outcome label judges a trajectory against rubrics derived from the supplied skill, and the rubric scores are combined as a weighted average. Skills and rubrics are refined by a multi-agent process on trial tasks drawn from the training sets and then kept fixed. GRPO training combines adherence and outcome reward at a 1:5 ratio.

Against outcome-only GRPO with the same refined skills, Qwen2.5-7B-Instruct on ALFWorld rises from 87.5% to 95.3% success, and on ALFWorld the method reaches matched success rates in 44.3% fewer training steps on average. Success is the benchmark environment's task completion, measured on 128 tasks sampled from the official held-out evaluation set; each figure comes from the checkpoint with the highest success within 150 trainer steps, so the evaluation that selects the checkpoint is also the one reported. On the visual EB-ALFRED benchmark with ERA-3B, the selected checkpoint rises from 76.7% to 83.3%. In Appendix B.1 the checkpoint is chosen on 30 validation tasks and then run on 100 separate test tasks; there success rises from 42.0% to 51.0%. We found no seeds or significance tests reported for these comparisons.

Source: Jianxin Huang, Fengyuan Lu, Weinong Wang, Haotian Xu, Jingyi Peng, Takashi Isobe and Qi Fan, "From Refined Skills to Better Agents: Rewarding Skill Adherence", arXiv:2612.08883v1, Sections 3.1 to 4.5, Tables 1, 4 and 13, Appendix B.1, [arxiv.org/abs/2612.08883v1](https://arxiv.org/abs/2612.08883v1).

## Where adherence misleads

The paper also shows the limits of its own score. On 2,404 released SkillsBench trajectories from 84 tasks and six models, scored by DeepSeek-V4-Pro without outcome labels and judged by the benchmark's own checks, 56.0% of failed trajectories had high adherence (0.6 or more) and 19.8% of successful ones had low adherence.

In Appendix A.2, a Claude Opus 4.5 run scores 100.0% adherence and still fails the benchmark's anonymisation check; the authors note that the prescribed verification checks document preservation but does not fully test anonymisation. In Appendix A.1, a Claude Sonnet 4.5 run correctly identifies all three fabricated references with 36.8% adherence; the authors say the correct answer masks a weakness in the agent's verification, and that some prescribed steps may exceed what the task requires.

In Section 4.6, on WebShop with Qwen3-4B-Instruct, both heavier adherence ratios (1:3 and 1:2) gave higher adherence than 1:5 (70.6 and 69.4 against 68.9, on a 0 to 100 scale) but lower success (78.9% and 72.7% against 82.0%). The authors conclude that outcome reward remains essential.

Source: Jianxin Huang, Fengyuan Lu, Weinong Wang, Haotian Xu, Jingyi Peng, Takashi Isobe and Qi Fan, "From Refined Skills to Better Agents: Rewarding Skill Adherence", arXiv:2612.08883v1, Section 4.6, Appendix A, [arxiv.org/abs/2612.08883v1](https://arxiv.org/abs/2612.08883v1).

## Earlier work: fetching a skill is not using it

Adherence is the second half of a question we covered before: does a retrieved skill change the outcome of the task it was retrieved for? Seonghyeon Cho and Chanjun Park separate two measures. Aggregate retrieval lift compares a skill-enabled run's accuracy on tasks where retrieval returned a skill with its accuracy on the other tasks, sets the agent chose itself. The retrieval-invoked effect (RAE) compares skill-enabled and skill-disabled runs on the same tasks where a skill was returned, with prompt, seed and decoding held fixed; correctness is decided by EvalPlus tests. On an 80-task MBPP+ sample, Gemini-2.5-Flash-lite shows an aggregate lift of +6.2 percentage points but an RAE of −15.6. We described this paper on arcanada.ai on 2 December: [A skill was retrieved. Did it improve the task?](https://arcanada.ai/en/blog/skill-retrieval-actual-effect-2026-12-02/)

Source: Seonghyeon Cho and Chanjun Park, "Skill Following: Evaluating Actual Skill Use in Retrieval-Enabled LLM Agents", Findings of EMNLP 2026 (preprint arXiv:2609.00549v1), Sections 3 to 5.1, Table 3, Appendix L, [aclanthology.org/2026.findings-emnlp.244](https://aclanthology.org/2026.findings-emnlp.244/).

## What we changed

Knowledge Contract holds that reuse of knowledge must be evidenced, not assumed. Neither "the skill was retrieved" nor "the skill was followed" is such evidence alone: retrieval can coincide with harm on the tasks it touched, and a fully adherent run can execute an insufficient procedure.

We added evaluation fields to our existing skill-evaluation plan. For any comparison with a retrieval step, the fields call for the overall paired effect and the retrieval-invoked effect side by side, never the second alone, with task-level helpful and harmful transitions. The plan also defines a skill-adherence score from 0 to 1, or not measured, to be recorded only as a diagnostic next to an independent outcome, never as a gate, admission signal or reward; our score is the fraction of prescribed steps a run followed, simpler than the weighted rubric of Huang et al. These fields are currently not applicable, because our current evaluation harness has no retrieval arm; whether they become binding once such an arm exists is under review. Both works are author-reported.

Source: Jianxin Huang, Fengyuan Lu, Weinong Wang, Haotian Xu, Jingyi Peng, Takashi Isobe and Qi Fan, "From Refined Skills to Better Agents: Rewarding Skill Adherence", [arxiv.org/abs/2612.08883v1](https://arxiv.org/abs/2612.08883v1); Seonghyeon Cho and Chanjun Park, "Skill Following: Evaluating Actual Skill Use in Retrieval-Enabled LLM Agents", [aclanthology.org/2026.findings-emnlp.244](https://aclanthology.org/2026.findings-emnlp.244/).
