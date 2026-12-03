---
site: contract.place
section: journal
slug: skill-library-growth-routing-2026-11-27
date: 2026-11-27
lang: en
title: "In a growing skill library, look-alike newcomers pushed unchanged skills out of the router's selection"
excerpt: "In a benchmark built by adding similar, confusable skills until the library held 731, an LLM router reading only names and descriptions selected every required skill for 36.4% of 198 queries at the last checkpoint. Rewriting only each newcomer's name and description raised that to 76.3%. Both figures measure skill selection, not task completion. We reproduced nothing."
---

A skill that nobody edits can still stop being selected. In a benchmark where a library grows from 27 to 731 skills, mostly by adding skills that resemble earlier ones, an LLM router that reads only names and descriptions selected all required skills for 36.4% of 198 queries at the final checkpoint. When only the name and description of each incoming skill were rewritten against its closest predecessor, the figure was 76.3%. Both numbers measure which skills the router picked, not whether tasks were completed. They come from arXiv 2611.00544v1 (31 October 2026); we reproduced none of them.

## What FC@5 counts, and over which queries

The primary metric, FC@K (full coverage at K), is the share of queries for which every required skill is among the router's top K choices, with K set to 5. A query scores 1 only if every annotated required skill is among the five selected. Annotations come from the benchmark, and a substitute skill earns no credit.

Each checkpoint scores all queries released so far (40 at the first, 198 at the last), so a falling curve mixes a larger library with a larger query set.

The growth is built to be hard. Incoming skills had to be similar to a required skill, confusable when a model read only names and descriptions, and judged by another model not to be a substitute. When the authors instead added 679 randomly sampled skills, the original metadata fell only from 97.0% to 84.3%, averaged over three random streams. The headline interference is interference from look-alikes.

Source: Hanrong Zhang, Minghao Liang, Jiawei Wu, Yankai Chen, Shicheng Fan, Zhiwei Liu, Enze Ma, Junwei Yuan, Tianyi Wang, Dehai Min, Kening Zheng, Xue Liu, Philip S. Yu, "Skill++: Towards Lifelong Agents via Routing-Aware Skill Refinement", Section 4.1, Appendices B.1, B.2 and C.3, Table A2, [arxiv.org/abs/2611.00544v1](https://arxiv.org/abs/2611.00544v1).

## Unchanged skills, lost selections

Of 115 queries routed correctly when their required skills first appeared, 62 failed by the last checkpoint under the original metadata. Under the rewritten metadata, 33 of 177 such queries failed. The cohorts differ because each is defined by that method's own early successes.

Under the original metadata, 58.1% of queries at the last checkpoint lost a required skill when the router built its ten-skill shortlist. The authors sort the 200 missing required skills under the original metadata (skills, not queries) into two main forms, using model judges, with the rest filed as Others. Substitution, where a similar newcomer is picked instead, is 46.0%. Crowding, where other skills fill the five slots, is 41.5%. With the rewrite, these fall to 6.5% and 20.0% of the same 200. Description Inconsistency, a newcomer whose description overclaims or underclaims its body, accounts for 19 errors under the original metadata and none under the rewrite.

Source: Hanrong Zhang, Minghao Liang, Jiawei Wu, Yankai Chen, Shicheng Fan, Zhiwei Liu, Enze Ma, Junwei Yuan, Tianyi Wang, Dehai Min, Kening Zheng, Xue Liu, Philip S. Yu, "Skill++: Towards Lifelong Agents via Routing-Aware Skill Refinement", Appendices C.1 and C.2, Figure 5, Table A3, [arxiv.org/abs/2611.00544v1](https://arxiv.org/abs/2611.00544v1).

## How far the positive result reaches

The paper reports paired bootstrap 95% confidence intervals over queries, not named significance tests. At the last checkpoint with the main router, the rewrite exceeds the original metadata by 39.9 percentage points (interval 32.3 to 47.5) and the strongest baseline, a retriever fine-tuned at every checkpoint, by 8.4 percentage points (2.4 to 14.5). It leads every approach at every checkpoint with that router. With the four other routers it leads or ties among the approaches run there: at the first checkpoint it ties a retrieval baseline with two of them. At the last checkpoint, its gain over the original metadata averages 23.1 percentage points across all five routers, and all five intervals exclude zero.

Baselines were not all scored alike: one rewriting baseline ran at every checkpoint with one router and only at the last checkpoint with three others, and a published cluster method ran with one router, its own retrieval and pages compiled over the full corpus.

On two other benchmarks (60 and 37 scored queries, libraries near 2,000 skills, means over three addition orders), the rewrite ends at 30.0% and 38.7% against 15.6% and 19.8% for the original metadata, with no interval reported.

Completion was checked once, narrowly: in a coding agent harness, on the 87-skill first-session library with 150 queries, using a prompt that makes the agent name five skills first. FC@5 rose from 33.3% to 77.3% with one model and from 82.0% to 88.0% with another. Hidden-test pass rates rose by 4.0 and 0.7 percentage points. No absolute pass rates or intervals are given, and nothing was measured on completion at 731 skills.

Source: Hanrong Zhang, Minghao Liang, Jiawei Wu, Yankai Chen, Shicheng Fan, Zhiwei Liu, Enze Ma, Junwei Yuan, Tianyi Wang, Dehai Min, Kening Zheng, Xue Liu, Philip S. Yu, "Skill++: Towards Lifelong Agents via Routing-Aware Skill Refinement", Appendices B.2, B.3, C.1 and C.3, Tables A1, A4, A6 and A7, [arxiv.org/abs/2611.00544v1](https://arxiv.org/abs/2611.00544v1).

## Our reading for declared scope

This is our reading, offered as a proposal. In the paper, whether a skill is selected depends on its neighbours, not only on its own text. If a reusable item carries a declared scope and retrieval conditions, then a change to the library around it may change whether those conditions still pick it out, even though the item itself is untouched. We would propose re-checking an item's scope and retrieval conditions whenever items are added near it. The method's "Does not cover" clause is one form of a negative scope written at insertion. The paper does not test whether selected skills respected any scope.

Our 19 November post on [splitting a policy into skills](https://arcanada.ai/en/blog/skill-split-policy-dependency-2026-11-19) described a different failure: obligations lost across a split, not selection lost as a library grows.

Source: Hanrong Zhang, Minghao Liang, Jiawei Wu, Yankai Chen, Shicheng Fan, Zhiwei Liu, Enze Ma, Junwei Yuan, Tianyi Wang, Dehai Min, Kening Zheng, Xue Liu, Philip S. Yu, "Skill++: Towards Lifelong Agents via Routing-Aware Skill Refinement", Sections 1 and 3.2, Appendix A, [arxiv.org/abs/2611.00544v1](https://arxiv.org/abs/2611.00544v1).

## Where we stand

We have not integrated, implemented, tested or reproduced Skill++. It is on hold. Every number above is the authors', and we reproduced nothing. The proposal above is a reading, not something we do.

Source: Hanrong Zhang, Minghao Liang, Jiawei Wu, Yankai Chen, Shicheng Fan, Zhiwei Liu, Enze Ma, Junwei Yuan, Tianyi Wang, Dehai Min, Kening Zheng, Xue Liu, Philip S. Yu, "Skill++: Towards Lifelong Agents via Routing-Aware Skill Refinement", Abstract and Appendix C.3, [arxiv.org/abs/2611.00544v1](https://arxiv.org/abs/2611.00544v1).
