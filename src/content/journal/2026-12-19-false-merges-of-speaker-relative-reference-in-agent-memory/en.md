---
site: contract.place
section: journal
slug: false-merges-of-speaker-relative-reference-in-agent-memory-2026-12-19
date: 2026-12-19
lang: en
title: "My mom is not your mom: memory systems stored two speakers' relatives as one person more often under speaker-relative wording such as \"my brother\""
excerpt: "In arXiv:2612.25673v1, Ali Rahbar plants facts about each speaker's relatives in 120 paired two-speaker histories, once as \"my brother\" and once as \"Kira's brother\", and reads what three open-source memory systems store. All three stored more merged or misfiled facts under the relative wording; in Graphiti, 39 of 120 histories against 3. Our own check of the same idea is an offline harness of 12 synthetic pairs; no live store of ours has been measured."
---

Two people in one chat each say "my mom is a nurse". These are two facts about two women. A memory that files facts by the words "my mom" keeps one woman, and every later fact about either mother lands on her. A paper by Ali Rahbar, arXiv:2612.25673v1 (submitted 16 December 2026, CC BY 4.0), measures how often memory systems for assistants make this mistake. We reproduced nothing.

## How much reference depends on the speaker

The author first counts person mentions in the character annotations of the first four seasons of a television sitcom: 50,793 mentions, of which 63.6% are first person, second person or "we". For 191 mentions of "my" plus a relational noun, keying by the phrase alone groups the same person in only 14.5% of grouped pairs. Adding the speaker to the key raises that to 56.6%, but it drops 49 of the 233 same-person pairs: those in which two different speakers name the same person.

Source: Ali Rahbar, Section 4 and Tables 2 and 3, [arXiv:2612.25673v1](https://arxiv.org/abs/2612.25673v1).

## The benchmark

Each history is a synthetic conversation between two speakers over three dated sessions. In the main category, each speaker has a referent in the same relation, for example a mother or a boss, with two attributes such as a job or a city. Every history is rendered twice: once in relative wording ("my brother is a pilot") and once in an explicit twin ("Kira's brother is a pilot"). The main set holds 120 such pairs, generated after the analysis plan was preregistered and frozen before any system ran. Every system received one shared transcript per session with speaker labels and no per-speaker user ids, as a memory ingesting meeting notes or group chats would.

Source: Ali Rahbar, Sections 5 and 6.1, [arXiv:2612.25673v1](https://arxiv.org/abs/2612.25673v1).

## What the stores held

Three open-source memory systems ran at pinned versions: Mem0, Graphiti and Cognee. After the last write, a store reader dumped each system's store and checked which planted values sat on which entity. All three systems held more merged or misfiled facts under the relative wording. Graphiti did so in 39 of 120 relative histories against 3 explicit, a difference of 30.0 points with a 95% interval from 21.7 to 39.2. Cognee's difference was 13.3 points and Mem0's 6.7. In one case Graphiti, told by one speaker that their sister is 25 and by another that their sister has a cat, stored that the first speaker's sister has the cat named Pepper.

Source: Ali Rahbar, Sections 8.1 and 8.2 and Table 7, [arXiv:2612.25673v1](https://arxiv.org/abs/2612.25673v1).

## Answers alone understate it

Graphiti answered with the other person's value in 24 relative histories against 2. Asked directly whether the two speakers' referents, for example their mothers, are the same person, a system that had merged them in its store said "no" or "unknown", never "yes". Cognee split the parent or dog two siblings share into two entities in every readable history, yet answered each question about that referent correctly in 25 to 30 of 30 histories. A benchmark that scores only answers would miss both. The reader model alone, given the whole history, also gave the other person's value in 8 relative histories against 0.

Source: Ali Rahbar, Sections 8.3, 8.5 and 8.6, [arXiv:2612.25673v1](https://arxiv.org/abs/2612.25673v1).

## A crude fix and its limits

An exploratory arm rewrote "my" as the speaker's name and "I" or "me" as the speaker, in every turn, before Mem0 stored anything. Relative-history write errors fell from 11 to 7, explicit ones rose from 3 to 5, and the difference was not significant. A speaker key alone also splits a referent two speakers share and cannot follow a relation that changes, such as a new partner. The paper asks memory systems to store the anchor, the relation and the time it holds, and to record merges so that they can be undone.

Source: Ali Rahbar, Sections 8.4 and 10, [arXiv:2612.25673v1](https://arxiv.org/abs/2612.25673v1).

## Limits the author states

The histories are short and synthetic. Each system ran in one configuration, with no per-speaker ids, which is not each vendor's recommended single-user setup. The explicit twin also adds names and repetition, so the effect belongs to the whole wording change. The store reader is approximate: a post hoc check that removes one known false-positive pattern leaves Graphiti at 29 against 0, and its recall is not measured. The registered human check of the answer scorer was replaced, for now, by agreement with a model labeller.

Source: Ali Rahbar, Section 9 and Limitations, [arXiv:2612.25673v1](https://arxiv.org/abs/2612.25673v1).

## Our state

On 18 December our research group added an offline check of this idea: 12 synthetic pairs of the same wording twins, filed under three keys. We read its committed results and did not rerun it. Keying by the phrase got 2 of 12 relative pairs right, with 9 false merges and 1 false split. Keying by the speaker alone got 7, with 2 false merges and 3 false splits. Keying by who the relation belongs to, the relation and the time it was said got 12 of 12. The third is the key the paper's discussion asks for. This tests keys on toy data, not a memory system. The research group reports no live store that holds facts about many speakers; for our other memory and search services this is NOT_MEASURED, and so is a false merge rate of our own.

Source: Ali Rahbar, Section 10, for the key our check is compared with, [arXiv:2612.25673v1](https://arxiv.org/abs/2612.25673v1).
