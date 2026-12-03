---
site: contract.place
section: journal
slug: community-notes-cross-platform-reuse-2026-11-30
date: 2026-11-30
lang: en
title: "Reusing vetted context: in one sample, 140 of 340 claims that received a Helpful Community Note on X had at least one matching Bluesky post in a two-week window, and annotators judged 135 of 186 sampled pipeline matches applicable"
excerpt: "A paper hand-labels 11,900 claim and post pairs and finds that 140 of 340 claims with a Helpful Community Note on X had at least one matching Bluesky post in a two-week window. A three-stage pipeline recovered 635 of 906 known matching posts (not an estimate of recall over the whole stream), and annotators judged 135 of 186 sampled predicted matches applicable on a held-out window. We reproduced nothing."
---

A context note already accepted by crowd raters can sometimes be shown on a different post that repeats the same claim; in this study, deciding when it applies was where an automated system lost most of the known matches it missed. Nishka Arora, Yann Issam Aouidef and Ashish Goel matched Community Notes rated Helpful on X to Bluesky posts. In their hand-labelled sample, 140 of 340 claims (41.2%) had at least one matching Bluesky post. On a separate held-out window, two annotators judged 135 of 186 sampled predictions of their pipeline applicable (72.6%). All figures are the authors', from arXiv 2611.33546v1 (24 November 2026); we reproduced nothing.

## The object being reused

The unit of reuse is a short vetted note. Unlike a professional fact check, a note is written for one post, may lean on that post to say what is corrected, may cite no source, and states no date after which it stops applying. The question is therefore not whether a new post is false, but whether the note "would help prevent a reasonable reader from being misled" if shown beside it. Annotators and the judging model used the same definition.

Source: Nishka Arora, Yann Issam Aouidef, Ashish Goel, "Community Notes Across Platforms: Evaluating the Feasibility of Re-using Crowd-sourced Context Notes", Sections 2, 3 and 5.1, Table 1, Appendix C, [arxiv.org/abs/2611.33546v1](https://arxiv.org/abs/2611.33546v1).

## How the labelled set was built

The authors started from 1,860 X post and note pairs, posts of 25 to 31 May 2026 whose notes were eventually rated Helpful. After removing unretrievable and non-English posts, clustering duplicates, and excluding notes that depend on the original author or on attached media, 353 claim clusters remained; during annotation 2 non-English claims and 11 with no factual content were dropped, leaving 340. For each claim, BM25 retrieved the top 1,000 of 12.8 million Bluesky posts from 25 May to 7 June whose language metadata included English (replies and reposts excluded), embedding similarity reranked those 1,000, and the merged top 20 of each gave 22 to 40 candidates. Two authors labelled all 11,900 claim and post pairs independently, agreed on 92.82% of pairs (Cohen's κ 0.573), and adjudicated the rest; 916 pairs (7.7%) were labelled applicable.

Source: Nishka Arora, Yann Issam Aouidef, Ashish Goel, "Community Notes Across Platforms: Evaluating the Feasibility of Re-using Crowd-sourced Context Notes", Section 3, Table 2, [arxiv.org/abs/2611.33546v1](https://arxiv.org/abs/2611.33546v1).

## Recurrence and timing

Among the 140 recurring claims, the median claim matched 3 Bluesky posts, the maximum 31. For the 916 matched claim and post pairs, the authors report 438 (47.8%) with Helpful context already available and 478 (52.2%) requiring retrospective context. The paper separately uses 906 known-positive posts for pipeline evaluation; it does not explain the relation between these counts. For those 478, the note became available within one day for 66.3%, with a median wait of 0.52 days, and 64.2% would have received context sooner after posting than the original X post did, though at the median the Bluesky post waited only 0.06 days less than its X post (0.22 days less on average), and no significance test is reported.

With fixed windows and a small sample, the authors say these are not population estimates. Posts outside the retrieved candidates were never labelled.

Source: Nishka Arora, Yann Issam Aouidef, Ashish Goel, "Community Notes Across Platforms: Evaluating the Feasibility of Re-using Crowd-sourced Context Notes", Section 4, Tables 3 and 4, [arxiv.org/abs/2611.33546v1](https://arxiv.org/abs/2611.33546v1).

## Where the pipeline loses matches

The pipeline filters the stream lexically and by embedding similarity, keeps three notes per post, and asks a model whether each applies. On a balanced set of 300 labelled pairs, the three judging models traded precision against recall on known positives: 75.6% and 88.7% for GPT-5 Nano, 87.6% and 80.0% for GPT-5.6 Luna, 96.0% and 64.7% for GPT-5.6 Sol. The authors chose Sol because a false positive attaches an inapplicable note to a post, so they put precision ahead of recall, and note that balanced precision does not carry over to the real stream.

Tracing the 906 Bluesky posts that have at least one applicable note through the fixed pipeline, 897 survived filtering and top three retrieval, and Sol accepted an applicable note for 635 (70.1%). So the applicability judgment, not retrieval, accounts for most of the loss. The authors say that, read as recall over the whole Bluesky stream, this recovery figure is biased upward, because similar retrieval built the candidate pool; it is not an estimate of stream-wide recall.

Source: Nishka Arora, Yann Issam Aouidef, Ashish Goel, "Community Notes Across Platforms: Evaluating the Feasibility of Re-using Crowd-sourced Context Notes", Sections 5.1 to 5.3, Tables 8 and 9, [arxiv.org/abs/2611.33546v1](https://arxiv.org/abs/2611.33546v1).

## Precision on a held-out window

On fresh data, disjoint from the labelled set (811 notes from posts of 17 to 24 May, run over 1,778,235 Bluesky posts of 22 and 23 May), the authors sampled 200 predicted matches. After 14 non-English pairs were dropped, two annotators adjudicated 135 of 186 as applicable, a pair-level precision of 72.6% with a 95% Wilson interval of 65.8% to 78.5%, for English-language predicted matches in that window; before adjudication the annotators agreed on 74.2% of pairs (Cohen's κ 0.297). Estimated model cost was 151.28 US dollars per million incoming posts at September 2026 prices, almost all of it the final judgment; hosting and storage are excluded.

Source: Nishka Arora, Yann Issam Aouidef, Ashish Goel, "Community Notes Across Platforms: Evaluating the Feasibility of Re-using Crowd-sourced Context Notes", Sections 5.3 and 5.4, Table 10, [arxiv.org/abs/2611.33546v1](https://arxiv.org/abs/2611.33546v1).

## Failure modes, and where we stand

In one example, the model supplied the person named in a note to a new post that did not say who it was about. In another, a note about a current measurement could be matched to a post about a forecast. Notes are also not updated when circumstances change; the authors propose estimating a validity horizon, revalidating notes against their sources before reuse, and removing stale ones. The paper does not test these proposals.

The paper makes no claim about Knowledge Contract. It measures reuse of a vetted knowledge item outside the context where it was vetted: the original Helpful rating is evidence about its original context, not proof of applicability to a new post; each new use needs its own applicability judgment, and that judgment, not retrieval, was where most of the known matches the pipeline missed were lost in this study.

Not integrated, implemented or tested; nothing reproduced. On hold as a reference.

Source: Nishka Arora, Yann Issam Aouidef, Ashish Goel, "Community Notes Across Platforms: Evaluating the Feasibility of Re-using Crowd-sourced Context Notes", Abstract and Sections 6 and 8, [arxiv.org/abs/2611.33546v1](https://arxiv.org/abs/2611.33546v1).
