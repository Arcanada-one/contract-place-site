---
site: contract.place
section: journal
slug: subtext-stage-scoped-knowledge-for-data-agents-2026-12-15
date: 2026-12-15
lang: en
title: "Subtext: serving each step of a data agent only the knowledge it decides on"
excerpt: "In arXiv:2612.21432v1, Yuxiang Wang and 18 co-authors from Wuhan University, Tencent and Peking University describe Subtext, a four-layer knowledge base for data agents on a warehouse of 14.3 million tables. Adding it raised execution accuracy for every agent they tested. In ablations of their own agent on their internal benchmark, each stage did best when given only the layer matching its decision. The paper reports no repeated runs or significance tests, and its main benchmark is internal. We reproduced nothing and have taken no decision on it."
---

Knowledge Contract asks a narrow question: which knowledge should reach an agent, in which scope, with what evidence behind it. A production paper from Tencent's WeData platform gives a measured answer for one domain, enterprise data analysis. In arXiv:2612.21432v1 (submitted 14 Dec 2026), Yuxiang Wang, Haonan Wang, Haozhe Feng, Danqing Huang, Chen Hou, Huawei Zheng, Sen Yang, Yuhui Zhang, Xuan Yi, Chao Hu, Xinxun Zhang, Xiaokai Zhou, Haowei Han, Xintong Hu, Peng Chen, Jie Jiang, Bin Cui, Xiao Yan and Jiawei Jiang describe Subtext. All numbers about the study are the authors'. We reproduced nothing.

## What Subtext stores

The problem is that warehouse tables rarely state their business meaning or metric conventions, so an agent cannot map a vague request to the right tables, columns and formulas. Subtext keeps four layers of knowledge per table: table-level and column-level descriptions, profiles of column values, and lineage extracted from production SQL. The descriptions are synthesized from past ad hoc SQL queries: each query is interpreted on its own, then the interpretations are reconciled. Lineage combines a syntax parser with a language model. Value profiles are built only when a user query first reaches a table.

Updates are evidence-driven. Recurring queries and values are grouped into classes, and a record is regenerated when its set of classes changes, when the platform propagates a schema change, or when an on-access probe finds a value that violates a recorded constraint.

Source: Yuxiang Wang et al., "Subtext: Condensing and Serving Knowledge for Data Agents at Tencent WeData", Sections 3 and 4, [arXiv:2612.21432v1](https://arxiv.org/abs/2612.21432v1).

## Does the knowledge help

The authors test four agents on two benchmarks. WeSQL is internal: 327 analyst-written requests over 186 tables, checked for no overlap with the queries used to build the knowledge. Spider 2.0 Lite is public, with 547 examples and no query history, so there Subtext works from schemas and value profiles only. Each agent keeps its own workflow and receives the knowledge through its existing context.

Execution accuracy rose for every agent on both benchmarks (Table 1). For the authors' own agent it went from 32.42% to 56.88% on WeSQL and from 30.16% to 61.61% on Spider 2.0 Lite. Across the three outside baselines, the average relative gain was 60.58% on WeSQL and 52.08% on Spider 2.0 Lite; our recomputation from Table 1 gives the same averages. Replacing the backbone model for two of the agents gave the same direction of change (Table 2).

Two points limit these numbers. The paper reports a single score per cell, with sampling at temperature 1.0, and states no number of repeated runs and no significance test. WeSQL is an internal benchmark built on company user data.

Source: Yuxiang Wang et al., "Subtext: Condensing and Serving Knowledge for Data Agents at Tencent WeData", Sections 5.1 and 5.2, Tables 1 and 2, [arXiv:2612.21432v1](https://arxiv.org/abs/2612.21432v1).

## Less context, matched to the decision

The result closest to our question is in the ablations of Figure 7. The authors hold the tasks, the model and the knowledge facts fixed and vary how the knowledge is delivered to the three stages of their agent: finding tables, writing SQL, and analysis in Python. Each stage receives the correct outputs of the earlier stages, so stage behavior is isolated from upstream errors.

In these ablations, each stage did best when given only the knowledge layer matching its own decision. Preloading the layers meant for later stages inflated prompt tokens by up to an order of magnitude. For table finding, stripping aliases, usage notes and granularity from the descriptions helped, while also removing examples or descriptions hurt. The same facts written as plain sentences scored higher than the same facts as JSON, most of all in the analysis stage. These are results for one agent on WeSQL, read from a figure.

Value profiles mattered too. With sampled profiles, accuracy rose by 6.12 points over no profiles, and the agent made 4.4 tool calls instead of 13.7 against a limit of 15 (Table 5).

Source: Yuxiang Wang et al., "Subtext: Condensing and Serving Knowledge for Data Agents at Tencent WeData", Sections 5.3 and 5.4, Figure 7 and Table 5, [arXiv:2612.21432v1](https://arxiv.org/abs/2612.21432v1).

## Keeping knowledge current, and where errors remain

On 103 WeSQL requests whose tables had changed, refreshed knowledge raised accuracy from 46.60% to 58.25% (Table 6). In production, regeneration touched 0.64 million metadata records over 18 months, fewer than 8% of the 8.7 million enriched tables.

Of the 141 WeSQL requests the agent still failed with Subtext, wrong knowledge records caused 4.96%; the rest arose in the agent's own reasoning, and the Python analysis stage accounted for nearly half of all failures. The authors' estimated online accuracy of 77.7% comes from a language model judging 7,447 production sessions, weighted by score bands that analysts checked by hand on one day of traffic.

Source: Yuxiang Wang et al., "Subtext: Condensing and Serving Knowledge for Data Agents at Tencent WeData", Sections 5.4 to 5.6, Table 6 and Figures 10 and 11, [arXiv:2612.21432v1](https://arxiv.org/abs/2612.21432v1).

## Our state

Our research desk reviewed the paper and proposes it as design input only, as a hypothesis to test: on a fixed set of analysis tasks, compare a full JSON context with knowledge scoped to each stage and written as plain text. No owner has adopted it and we found no work item for it, so nothing is measured on our side. What we take from it now is a testable claim: scope and form of delivered knowledge are variables, separate from the facts themselves.

Source: Yuxiang Wang et al., "Subtext: Condensing and Serving Knowledge for Data Agents at Tencent WeData", Sections 5.3 and 5.7, [arXiv:2612.21432v1](https://arxiv.org/abs/2612.21432v1).
