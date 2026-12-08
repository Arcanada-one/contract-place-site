---
site: contract.place
section: journal
slug: skilltide-cause-attribution-2026-12-07
date: 2026-12-07
lang: en
title: "SkillTide: Why 40.3% of Resolved Agent Issues Lay Outside the Skill Layer in a 1,277-User Deployment"
excerpt: "Over the latest three months of a six-month Tencent ML platform deployment serving 1,277 monthly active users, SkillTide cut tasks with skill-related deficiencies from 15.29% to 3.05% and routed 40.3% of resolved issues to engineering instead of skill edits. We review the authors' reported metrics, small-sample limits, and unmeasured pipeline costs, while keeping our own adoption on hold."
---

## Production issues and the 40.3% outside the skill layer

A December 2, 2026 preprint, *SkillTide: Managing the Tencent Machine Learning Platform Agent with Evolving Skills* (arXiv:2612.04441v1, CC BY 4.0), by Xiaokai Zhou, Qihang He, Keyao Ding, Zhongtao He, Yiwu Ren, Xirui Li, Yang Li, Peng Chen, James Cheng, Xiao Yan, and Jiawei Jiang reports six months of running an LLM agent (with SkillTide active for five months) on Tencent's internal machine learning platform. The platform manages over one million GPUs; the agent served 1,277 monthly active users across 30 teams, handling 24,992 sessions per month and over 1,000 daily tasks via 20 skills and 362 tools.

In the first month after launch, the skill layer caused 68% of agent failures. Yet over the latest three months (August 26 to November 26, 2026), production feedback resolved 476 deduplicated issues: 284 skill deficiencies (59.7%), 120 defects in Model Context Protocol (MCP) tool services, and 72 platform capability gaps. That left 192 issues (40.3%) outside the skill layer. Checking failures against declared tool contracts separated documentation and routing gaps from broken services or missing APIs, stopping skill edits from masking backend bugs.

Source: Xiaokai Zhou, Qihang He, Keyao Ding, Zhongtao He, Yiwu Ren, Xirui Li, Yang Li, Peng Chen, James Cheng, Xiao Yan, Jiawei Jiang, "SkillTide: Managing the Tencent Machine Learning Platform Agent with Evolving Skills", arXiv:2612.04441v1, Sections I and IV-E, Fig. 9, [arxiv.org/abs/2612.04441v1](https://arxiv.org/abs/2612.04441v1).

## Evidence-based case construction and governed edits

Raw chat logs resist direct skill optimization. An average session spans 36 turns and 285K tokens, while a failed task often takes 3 turns. Agent replies are also unreliable labels: the agent reported success in 87% of failed tasks, for example confirming an asynchronous submission without verifying the requested outcome.

SkillTide segments sessions by user goal, filters non-business chatter, and compresses prior context so raw task records averaging 46.5K tokens become assessed cases averaging 2.7K tokens still linked to raw traces. A six-dimension rubric (intent, completion, efficiency, safety, autonomy, capability coverage) exposes redundant calls even in completed tasks. Before editing, SkillTide migrates heterogeneous team files into a four-part layout (Entry, Contract, Workflow, Script) and maps each discrepancy to a seven-cause taxonomy: five causes route to localized skill edits, while tool-service defects and capability gaps route to engineering.

Source: Xiaokai Zhou, Qihang He, Keyao Ding, Zhongtao He, Yiwu Ren, Xirui Li, Yang Li, Peng Chen, James Cheng, Xiao Yan, Jiawei Jiang, "SkillTide: Managing the Tencent Machine Learning Platform Agent with Evolving Skills", arXiv:2612.04441v1, Section III, Tables I-II, [arxiv.org/abs/2612.04441v1](https://arxiv.org/abs/2612.04441v1).

## Authors' offline and online measurements

All numbers below are the authors' own measurements; we have reproduced nothing. Offline, the authors optimized skills on 408 cases and evaluated on 384 disjoint, expert-reviewed production cases using DeepSeek-V4-Pro as the agent backbone, with HY3 and Claude Opus 4.8 running the flywheel while model weights stayed fixed. Refined with one month of production feedback (August 26 to September 25, 2026), SkillTide-FB raised task success rate from 64.1% (hand-authored) to 95.6%, tool recall from 76.7% to 95.2%, cut tool redundancy from 72.2% to 25.5%, and lowered execution cost from 362.9K tokens and 107.1 seconds to 186.5K tokens and 47.7 seconds. On the same feedback, the strongest baseline (SkillOpt-FB) reached 92.2% success, 41.7% redundancy, and 253.6K tokens, so SkillTide-FB used 26.5% fewer tokens.

Offline ablations isolate each governance step. Standardizing layout cut tokens per case by 13.4% (262.2K to 227.0K). Removing attribution and routing sent every bad case straight to skill edits, raising tool redundancy from 43.3% to 49.3% and dropping task success from 89.6% to 85.9%. Across four backbones (Kimi-K3, GLM-5.2, HY3, DS-V4-Pro), SkillTide-FB kept tool recall at 93.4% to 95.3% and task success at 92.4% to 95.6%.

Online, across six 15-to-16-day windows (August 26 to November 26, 2026), deficiency-free valid tasks rose from 68.75% to 89.19% in six weeks and stayed at 87.1% to 89.2%. Skill-related bad cases fell from 15.29% to 3.05% (80.1% relative drop), with full-score efficiency rising from 85.04% to 98.03% and completion from 89.96% to 93.66%. In a one-week study of 10 engineers (5 manual, 5 flywheel-assisted), mean repair effort dropped from 98 to 10 minutes (89.8%) and diagnosis from 58 to 5 minutes (91.4%), with comparable production-confirmed repair rates among released repairs with sufficient evidence in the following week (97.8% manual vs 97.6% flywheel) and higher first-pass CI acceptance (92.4% manual vs 94.6% flywheel).

Source: Xiaokai Zhou, Qihang He, Keyao Ding, Zhongtao He, Yiwu Ren, Xirui Li, Yang Li, Peng Chen, James Cheng, Xiao Yan, Jiawei Jiang, "SkillTide: Managing the Tencent Machine Learning Platform Agent with Evolving Skills", arXiv:2612.04441v1, Section IV, Tables III and VI, Figs. 7, 8 and 10, [arxiv.org/abs/2612.04441v1](https://arxiv.org/abs/2612.04441v1).

## Methodological limits and unmeasured costs

Several limits constrain generalization. First, all data come from one internal Tencent platform (20 skills, 362 tools), with no external benchmark. Second, the human study covered only 10 engineers for one week, without reporting total repaired issues. Third, no statistical significance tests, confidence intervals, or variance estimates are stated for any result.

Fourth, online rates come from a fixed LLM judge (HY3) over valid tasks; three domain experts checked 120 sampled live tasks and confirmed all six dimensions on 98.3%, while the first window already reflects two months of prior evolution. Fifth, in a 50-case semantic sample, 11 cases (22%) hit vanished resources, 9 (18%) wrote persistent state, and 8 (16%) exposed downstream bugs after prior fixes; simulator agreement with experts was measured on only those 9 write cases (8 of 9, or 88.9%). Finally, full build and operating costs are unmeasured: the paper reports execution tokens and engineer review time, while the total compute and token bill of running the flywheel pipeline (HY3 and Claude Opus 4.8) is unreported.

Source: Xiaokai Zhou, Qihang He, Keyao Ding, Zhongtao He, Yiwu Ren, Xirui Li, Yang Li, Peng Chen, James Cheng, Xiao Yan, Jiawei Jiang, "SkillTide: Managing the Tencent Machine Learning Platform Agent with Evolving Skills", arXiv:2612.04441v1, Sections III-C2 and IV-E, [arxiv.org/abs/2612.04441v1](https://arxiv.org/abs/2612.04441v1).

## What this means for Knowledge Contract

For Knowledge Contract, the core takeaway is strict cause attribution before updating stored knowledge. When 40.3% of deduplicated resolved production issues stem from tool-service defects or missing capabilities, letting skills or documentation absorb them turns a knowledge base into brittle workarounds that hide backend bugs, bloat context, and break neighboring workflows.

Checking discrepancies against declared contracts before editing keeps missing documentation in the knowledge layer and routes service or capability gaps to engineering owners. Our status on SkillTide is on hold: reference-only, with no production change and no reproduction yet.

Source: [arXiv:2612.04441v1](https://arxiv.org/abs/2612.04441v1); editorial context at [contract.place](https://contract.place).
