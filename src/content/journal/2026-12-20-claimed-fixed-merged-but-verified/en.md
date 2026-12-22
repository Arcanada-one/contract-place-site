---
site: contract.place
section: journal
slug: claimed-fixed-merged-but-verified-2026-12-20
date: 2026-12-20
lang: en
title: "Claimed fixed, merged, but verified? The merged code supported 15 of 55 security fix claims on agent-authored pull requests"
excerpt: "In arXiv:2612.25697v1, Niruthiha Selvanayagam and Cedric Lam read the code behind 120 review concerns on 74 merged, agent-authored security-fix pull requests. Of 93 security warnings, 57 did not apply, yet drew fixes about as often as the rest. The merged code supported 15 of 55 fix claims. Our own trial of the rule the paper proposes has the form and still lacks the evidence."
---

A scanner flags a line on a pull request. Someone replies "fixed", the thread is resolved, the pull request is merged. Each signal says the concern is closed; none says whether the warning applied or the merged code resolves it. A paper by Niruthiha Selvanayagam and Cedric Lam, arXiv:2612.25697v1 (submitted 16 December 2026, CC BY 4.0 as listed on arXiv), reads the code to find out. We reproduced nothing.

## The sample

From about 2.8 million pull requests opened by coding agents, title filters and a language-model classifier kept 2,119 as security fixes (the authors confirmed 57 of a random 60); 296 of those still reachable were reviewed by another account, and 255 were merged. On 74 of the merged ones, from 70 repositories, someone raised a concern in review before merge: 120 review concerns in all, from scanners, AI review tools, coding agents and user accounts. Two coders judged each concern by hand, independently, and agreed on the final verdict in 109 of 120 (Cohen's kappa 0.87). Their verdicts rest on reading the code; 4 were also confirmed by running a test or the scanner.

Source: Niruthiha Selvanayagam and Cedric Lam, Section 3 and Figure 2, [arXiv:2612.25697v1](https://arxiv.org/abs/2612.25697v1).

## Most warnings did not apply, and drew fixes anyway

Of the 120 concerns, 27 raised no security issue at all. Of the other 93, the coders judged 32 plausible, 57 likely inapplicable and 4 impossible to assess from the record. Most were defeated by an existing guard or by no attacker-controlled input reaching the flagged code. Yet a fix was claimed for 34 of the 57 inapplicable warnings and for 18 of the 32 plausible ones, about the same rate; the authors claim only that the rates are similar. Push-back was rare: 7 reasoned rejections, all on warnings that did not apply, and the code bore out each of them.

Source: Niruthiha Selvanayagam and Cedric Lam, Section 4.1 and Table 2, [arXiv:2612.25697v1](https://arxiv.org/abs/2612.25697v1).

## What the merged code shows

Where a plausible warning drew a fix claim, the merged code fully resolved it in 15 of 18 cases. The 14 plausible warnings that drew no claim all persisted at merge. In one pull request the agent replied that every problem the scanner Checkov had found was resolved; rerunning Checkov on both commits showed 17 of 29 findings cleared and 12 still present, and one finding had been cleared with an image digest that the agent itself called a placeholder. Fixes can also break code. In 7 concerns the change appears to have broken working code, 5 of them answering warnings that did not apply: an applied suggestion passed a list where a helper expects a string, so a script's commit step always fails (the one case the authors reproduced by running it), and another turned a correct HTML-escaping helper into one that returns its input unescaped. No review thread noticed any of the seven.

Source: Niruthiha Selvanayagam and Cedric Lam, Sections 1 and 4.2 and Figures 1 and 4, [arXiv:2612.25697v1](https://arxiv.org/abs/2612.25697v1).

## The verification gap

The authors define the gap as the difference between what a closure signal would credit as repaired and what the merged code supports. A merge credits all 93 security concerns. Fix claims credit 55, of which the merged code supports 15; resolved threads credit 24, of which it supports 3. The form of a claim mattered: the merged code supports 11 of the 22 claims written as a reply and 4 of the 33 changes applied without one. None of the 22 written claims cited a test or check on the changed code. Of 20 written claims with a collected check history, 13 were posted before any security-check result and 5 while a security check was failing, though only once did the authors establish that the failing check tested the flagged condition.

Source: Niruthiha Selvanayagam and Cedric Lam, Sections 4.3 and 5, [arXiv:2612.25697v1](https://arxiv.org/abs/2612.25697v1).

## Repair and correct handling are different counts

Counting only repairs gives 15 of 93. Counting a correct outcome also credits the 7 sound rejections and 16 inapplicable warnings that drew no change, giving 38; since nothing shows those 16 were ever judged, the stricter count is 22. The authors give four questions to ask in order: does the warning apply, judged before any reply is read; what condition remains on every flagged path in the merged code; what supports that verdict; and can another reader check it. They propose that a bot report a finding as fixed only when it can link a reproducible check specific to that finding that fails on the flagged revision and passes on the proposed one, with the review thread keeping the check, both commit identifiers and both results, and otherwise report "Fix unverified"; when an existing guard already blocks the behaviour, it should record "Inapplicable" and cite the guard.

Source: Niruthiha Selvanayagam and Cedric Lam, Section 5 and Table 3, [arXiv:2612.25697v1](https://arxiv.org/abs/2612.25697v1).

## Limits the authors state

The sample is small: 74 pull requests, 32 plausible concerns, 7 rejections and 7 breaking fixes, so the smallest groups show only that such cases exist. Both coders are authors trained on the same codebook. The seven breakages are a lower bound, and only one was reproduced. The record was collected 12 to 18 months after merge, and 783 of 2,119 pull requests were no longer reachable. Without human-authored pull requests for comparison, the paper cannot say whether the gap differs for agents.

Source: Niruthiha Selvanayagam and Cedric Lam, Section 6, [arXiv:2612.25697v1](https://arxiv.org/abs/2612.25697v1).

## Our state

One of our reviewing agents has been trialling the paper's rule since 18 December: in security reviews of our own code, a fix counts only with a check that fails before it and passes after, linking both commits, and a reasoned "Inapplicable" is credited. As non-author assessors we read the four files holding its first six reviews. Each review carries a before-and-after line that names both commits, so the form is in place. But the failing half is stated, not shown: no test name, command or run identifier for the run on the old commit. The "Inapplicable" credit does not occur in any of the four files, so that half of the rule has no trial data, and the cost the trial claims is not measured in them. We asked for both on the next three reviews before the rule is adopted. That is the paper's gap on our side: a red-then-green claim is a closure signal until the red run can be read.

Source: Niruthiha Selvanayagam and Cedric Lam, Section 5, for the rule our trial is compared with, [arXiv:2612.25697v1](https://arxiv.org/abs/2612.25697v1).
