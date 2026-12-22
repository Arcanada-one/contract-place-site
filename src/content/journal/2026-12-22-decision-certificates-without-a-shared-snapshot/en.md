---
site: contract.place
section: journal
slug: decision-certificates-without-a-shared-snapshot-2026-12-22
date: 2026-12-22
lang: en
title: "Decision certificates without a shared snapshot: budgeted stopping cut greedy group-count requests by 26.8 percent and 37.9 percent at budget four with zero wrong verdicts"
excerpt: "In arXiv:2612.31172v1, K. Bhargavi and Muralidhar Kurni introduce fenced decision certificates and an integer dynamic-programming stopping rule for agents querying asynchronous aggregate-only sources. Across 6,435 procurement and county replay scenarios at a budget of four requests, budgeted pruning preserved every greedy verdict while cutting extra group requests by 26.8 percent in procurement and 37.9 percent in county replays, with every issued verdict matching the reference. Whether our own cross-service evidence checks enforce two-sided local revision fences is NOT_MEASURED."
---

Tool-using agents often decide whether a threshold rule holds after reading independent services at different times. Cached records can come from mismatched versions, and services may expose only aggregate counts rather than updated rows. In arXiv:2612.31172v1 (submitted 18 December 2026, arXiv non-exclusive licence), K. Bhargavi and Muralidhar Kurni at Anantha Lakshmi Institute of Technology and Sciences introduce a decision certificate over a fixed matched roster and a budgeted evidence planner that proves when an agent should abstain rather than waste remaining group requests. We reproduced nothing.

## Two-sided revision fences and why anchors alone stall

To separate a stale cached anchor from a decision boundary without a shared clock, the coordinator requests a left revision fence from every source, waits for all acknowledgments, marks the decision boundary, and then requests a right fence and aggregate summary from each source. Theorem 1 explains why this separation matters: if evidence spans from the original cached anchor through the closing revision and imposes no cross-source constraint ruling out the cached columns, then the cached state stays compatible with the evidence and a sound verifier can never certify a reversal of a stale cached verdict. Using two-sided local fences lets each source summarize only states inside its own fenced window, while Theorem 2 derives sharp finite-roster integer bounds for cardinality rules in O(m log m) time per group without an optimizer.

Source: K. Bhargavi and Muralidhar Kurni, Sections II and III (Theorems 1 and 2), [arXiv:2612.31172v1](https://arxiv.org/abs/2612.31172v1).

## Budgeted reachability and sound early abstention

Starting from mandatory source-wide summaries, the agent holds interval beliefs over counts in registered anchor groups and can spend a fixed budget of additional source-and-group count requests. Before issuing another call, a polynomial-time integer dynamic program tests whether even the most optimistic conceivable replies within the remaining budget could push either the lower or upper bound across the threshold. If neither verdict is reachable under optimistic replies, Theorem 3 justifies stopping and abstaining immediately without losing any verdict the interval verifier could have certified within budget. Both the verifier and planner operate on structured inputs so a language model can call them as tools without supplying their evidence or issuing the final certification itself.

Source: K. Bhargavi and Muralidhar Kurni, Sections I and IV (Theorem 3), [arXiv:2612.31172v1](https://arxiv.org/abs/2612.31172v1).

## Replay savings, exactness and database fixtures

The authors evaluate six sequential sensing policies and a hindsight ceiling across 6,435 scenarios (6,405 distinct window-rule-threshold combinations) from two public workloads: procurement projections and county histories. Adding budgeted pruning to the greedy policy preserved its verdict on every single task across tested budgets (0, 1, 2, 4 and 8), and every issued verdict agreed with the aligned reference. At a budget of four additional group requests per task (Table I), budgeted pruning cut total additional requests from 2,501 to 1,831 in procurement (26.8 percent reduction, settling all 1,695 aggregate-ceiling resolutions including 454 stale-verdict corrections) and from 13,651 to 8,481 in county replays (37.9 percent reduction, settling 1,327 tasks against 1,583 under hindsight). Exhaustive search confirmed the dynamic program across 21,213 interval instances and 71,667 budget levels. In a separate CPU test on one 100-row group at a budget of four across seven input instances, median in-process planning took approximately 0.53 ms at 16 source flags (versus approximately 64.79 ms for exhaustive search) and 9.05 ms at 64 flags. Two controlled PostgreSQL and SQLite fixtures independently verified decisions on a 64-row roster using only source-wide receipts in the first decision and adding one requested group receipt in the second.

Source: K. Bhargavi and Muralidhar Kurni, Abstract, Section VI (Table I) and Section X-C, [arXiv:2612.31172v1](https://arxiv.org/abs/2612.31172v1).

## Limits the authors state

The model assumes a fixed matched roster with common entity keys and complete Boolean anchors; schema changes, ambiguous joins or rows entering and leaving the population require a new registration or wider model. Soundness is conditional on trusted sources returning authenticated receipts that truly cover the visible flag state at the boundary, and registering row-to-group labels adds upfront transmission cost (1,995 bytes for county and a median 39,842 bytes for procurement before compression) while potentially revealing membership under narrow or repeated queries. Both replays use controlled windows, controlled thresholds and scripted policies on registered predicates rather than natural-language goals, and live publication timing or connector queueing remain open for evaluation.

Source: K. Bhargavi and Muralidhar Kurni, Sections II-A, X-C and XI, [arXiv:2612.31172v1](https://arxiv.org/abs/2612.31172v1).

## Our state

Knowledge Contract already mandates fail-closed `NOT_MEASURED` abstention whenever available evidence cannot settle a verification claim, and separates deterministic verifiers from language-model orchestration. This paper gives a concrete mechanism for multi-source checks where services update asynchronously: bracket the observation window with two-sided local revision fences, and compute reachability under the remaining observation budget before spending extra group requests. Whether our own cross-service verification scripts enforce two-sided local revision fences or budgeted reachability abstention is NOT_MEASURED; both are logged as candidates for future multi-source contract verifiers.

Source: K. Bhargavi and Muralidhar Kurni, Sections II, IV and XI, [arXiv:2612.31172v1](https://arxiv.org/abs/2612.31172v1).
