---
site: contract.place
section: journal
slug: rdf-three-way-merge-conflicts-2026-11-28
date: 2026-11-28
lang: en
title: "When a merge conflict needs a person: in a synthetic RDF benchmark scored against the same shapes, schema bounds held back 33 slots where a per-slot overlap count held back 845"
excerpt: "A paper on three-way merge of RDF graphs lets SHACL cardinality bounds decide which slots a person must settle. Over five synthetic seeds, judged by an oracle that reads the same shapes, it held back 33 slots, while the author's reimplementation of an overlap rule, counted one question per changed slot on a subject both sides touched, held back 845; both caught the same 33 triple-visible conflicts. It detected 0 of 93 recorded alias repairs, and a datatype change escaped its detector. We reproduced nothing."
---

In Steve Brown's paper, a merge of two divergent knowledge graphs asks for a person only where the schema says both sides' values cannot stand together. The operator settles every slot by set algebra except where a SHACL shape bounds the number of values and both sides' changes cannot fit within it. In a synthetic benchmark over five seeds, scored by an oracle that reads the same shapes, it held back 33 slots for a person. The author's reimplementation of the Context Merge overlap rule from Quit Store, counted as one question per changed slot on a subject both sides touched, held back 845 and caught the same 33. Two limits stand beside this: the operator detected 0 of 93 recorded alias repairs, and when a test schema changed a datatype, the conflict detector missed it. The figures are the author's, from arXiv 2611.34870v1 (25 November 2026); we reproduced nothing.

## What the operator treats as a conflict

A slot is a subject and predicate pair. A slot becomes a candidate only when both sides changed it and disagree. It is contended when the merged values exceed the shape's maximum count, or when the bound is one and one side deleted the value the other replaced. Unbounded slots never trigger a cardinality conflict; the three-way merge combines both sides' additions and honors either side's retractions. If any slot is contended, the merge writes nothing and reports each one with its base, ours and theirs values and the bound that made it a conflict. The merged graph is then validated against the same shapes.

Source: Steve Brown, "Shape-Aware Three-Way Merge for RDF Knowledge Graphs", Sections 3 and 4, [arxiv.org/abs/2611.34870v1](https://arxiv.org/abs/2611.34870v1).

## What 33 and 845 count

The benchmark copies one generated base graph and edits each copy independently, 200 entities, 200 edits per side, overlap 0.5, seeds 1, 7, 42, 99 and 2026. A "human decision" is a slot an arm refused to settle; no person took part. Summed over the seeds, the oracle holds 54 conflicts. For 33 of them it derives the truth from the three graphs and the shapes alone. The other 21 are alias mints taken from the generator's log.

The shape-aware arm held back exactly those 33, with no false positive at any seed. The overlap arm held back the same 33 and 812 others. The author qualifies the 845: it is a reimplementation, not a run of Quit Store, and a reviewer settling a whole subject at once would face fewer prompts. Identical detection is reported at overlap 0.5 and, the author says, is not a general property; across twenty further runs at other overlaps the overlap arm missed 5 of 205 triple-visible conflicts, and the question ratio ranged from 11 to 32 times.

Because operator and oracle read the same shapes, the author calls the shape-aware precision of 1.000 "a property of the design, not evidence about it". These figures come from the benchmark's reference implementation; on one seed the shipped planner offered no decision on one slot that the reference flagged. Results are single runs reported as ranges across seeds, and no significance test or interval is stated.

Source: Steve Brown, "Shape-Aware Three-Way Merge for RDF Knowledge Graphs", Section 5, Tables 1, 2 and 3, [arxiv.org/abs/2611.34870v1](https://arxiv.org/abs/2611.34870v1).

## Wrong shapes and an oracle that reads none

A second judge in the benchmark derives the truth from a separate declaration of intended cardinality and never reads the shapes. When the operator was given a missing bound, its recall fell and violations of the intended cardinality entered the merged graph, while its precision stayed at 1.000. A bound that was too tight cost precision as extra questions and added no such violations. In this re-judging, a missing bound lost data silently and a spurious one only asked more.

A third check uses 24 synthetic single-slot cases judged by an oracle that reads no shapes; their expected facts and history were written from the design document by the same project. On the share-merge path, facts and history agreed in all 23 cases that path can reach. These cases do not re-judge the 33.

Source: Steve Brown, "Shape-Aware Three-Way Merge for RDF Knowledge Graphs", Sections 5 and 8, Tables 4 and 8, [arxiv.org/abs/2611.34870v1](https://arxiv.org/abs/2611.34870v1).

## Where the schema does not see

The replay uses incidents recorded in one production graph, 105 distinct alias repairs that people made by asserting that two names denote one entity, reduced to 93 after excluding 12 chained pairs. The author's harness built the triples for each incident with placeholder values, and the shipped operator detected 0 of the 93, matching 0 of 21 synthetic aliases. Two names share no slot, so the author treats this as a limit of triple-level merge rather than a measured rate, and argues that no schema fixes it.

Schema evolution is the second limit. In five fixtures, each run with five seed identities, which the author says are not five sampled workloads, merging the shape declarations first handled tightening and loosening bounds. A change of datatype from string to integer escaped the cardinality detector and was caught only by validation after the merge, which is not counted as conflict recall.

Source: Steve Brown, "Shape-Aware Three-Way Merge for RDF Knowledge Graphs", Sections 6, 7 and 9, Tables 5 and 7, [arxiv.org/abs/2611.34870v1](https://arxiv.org/abs/2611.34870v1).

## Our reading for declared scope

This is our reading, offered as a proposal. When two revisions of reusable knowledge diverge, a declared bound in the contract could decide which differences go to a person and which merge on their own. The wrong-shape result suggests the cost: in the author's re-judging, a bound left undeclared let real conflicts pass silently, so the declarations would themselves need review. The author states the claim as fewer human decisions with nothing silently lost, for cardinality conflicts in one deployment, not general merge correctness.

Source: Steve Brown, "Shape-Aware Three-Way Merge for RDF Knowledge Graphs", Abstract and Section 9, [arxiv.org/abs/2611.34870v1](https://arxiv.org/abs/2611.34870v1).

## Where we stand

Not integrated, not implemented, not tested, nothing reproduced. The work is on hold: no consumer of concurrent knowledge revisions is established yet. Every number above is the author's.

Source: Steve Brown, "Shape-Aware Three-Way Merge for RDF Knowledge Graphs", [arxiv.org/abs/2611.34870v1](https://arxiv.org/abs/2611.34870v1).
