---
site: contract.place
section: journal
slug: occurrence-contract-and-storage-audit-for-agent-memory-2026-12-18
date: 2026-12-18
lang: en
title: "What a memory plugin must show to call itself lossless: an occurrence contract, a storage audit, and why a leaderboard row cannot stand in for them"
excerpt: "In arXiv:2612.25039v1, Andrew Ryan defines one stored occurrence of a message for a memory plugin that lives inside another agent's harness, and audits the plugin's store against the host's own transcript. The pinned audit printed FAIL on both versions tested; later hand checks explained all five failing pairs. The paper also shows that the plugin's leaderboard rows tested a retrieval configuration over raw messages and a short prefix of each session, not the memory design. We have a small offline check built on its last recommendation; we have not audited a store of our own."
---

A memory plugin that runs inside another agent's harness does not own the conversation. The host hands it the whole transcript every turn, and the host replays, retries, merges and restarts. For each row, the plugin must decide whether the row is new or one it already holds. A wrong "already held" loses a message; a wrong "new" stores it twice. A report by Andrew Ryan, arXiv:2612.25039v1 (15 December 2026, CC BY 4.0), asks what such a plugin must show before it calls itself lossless. The author maintains the plugin under study, LCM-X, a Lossless Context Management plugin for Hermes Agent, and states that no result was rerun independently. We reproduced nothing.

## The occurrence contract

The report states the retention half of losslessness as five clauses. Every occurrence of a message in the host's transcript is expected in the store, and it is lost when no stored row of its lineage (a session and its rotation children) carries it. A replay, a later observation of a stored occurrence, must not create a new occurrence. Equal text sent again is a new occurrence. An extra copy is visible when a relation links it to an earlier row, and silent otherwise. When nothing proves that a row is a replay, the design stores it, preferring a possible second copy to a possible loss. The contract covers retention only. Whether a stored message can still be reached through the plugin's tools is outside it.

The author is explicit about the cases the sources leave open. A row resent identically in place, with neither a timestamp nor an identifier and with the view length unchanged, cannot be told from a replay, so a real identical retry is not recorded. That is a disclosed limit.

Source: Andrew Ryan, Section 3, [arXiv:2612.25039v1](https://arxiv.org/abs/2612.25039v1).

## What the evidence showed

Against a stub host, 29 trace variants ran through the plugin's hook on release v0.30.4. Five differed from the design target. In each of them a reply that had changed and arrived without a timestamp was not stored. This loss is a known, open issue of the project. In twelve short scripted chats on a real gateway, every one of the 128 rows of the final host transcripts had a stored match, four of them inside a joined row. But in seven of the nine chats with a retry, an undo or a message delivered from outside a turn, the plugin stored earlier replies again. These were visible copies, linked to their originals; in one chat the store ended with 20 rows for a transcript of 10.

The storage audit ran one counted run each of v0.30.4 and v0.30.3, with a live model and 938 prompt calls per version. An earlier run was not counted; after reading its output the author corrected the audit and the driver, and then fixed the audit version before the counted run. That version printed FAIL on both: 3 missing rows and 3 silent extra copies on v0.30.4, 2 and 2 on v0.30.3. A hand check made after the verdict found the same shape in all five pairs. The host had appended its own to-do snapshot to a pasted prompt, while the store held the paste alone, once, at the same timestamp. A send-by-send check against the driver's log found a distinct stored match for each of the 932 prompts per version. For 447 of them, whose text had been sent earlier in the same conversation, the check cannot exclude that an earlier identical copy stands in for the later send. The printed FAIL stays in the record.

Source: Andrew Ryan, Section 5 and Tables 2 and 3, [arXiv:2612.25039v1](https://arxiv.org/abs/2612.25039v1).

## What the leaderboard rows tested

The plugin also has public benchmark placements, including first place among reproduced scores on BEAM 100K and BEAM 10M and second on LongMemEval. The report shows what produced them. The adapter wrote messages straight into the store with no host. It ran no summarizer, no compaction and no host ingest path, and it kept only the first 1,200 characters of each session as a summary. So the rows test fused full-text and vector retrieval over raw messages and those prefixes, not the memory design. The two BEAM leads, 1.08 and 3.57 points, are about 0.6 and 1.3 times the nominal standard error of the plugin's own score, so these data cannot tell whether they exceed sampling variation. LongMemEval was also used in development.

Source: Andrew Ryan, Section 6 and Tables 4 and 5, [arXiv:2612.25039v1](https://arxiv.org/abs/2612.25039v1).

## Measurement lessons

Four pairs of reruns on identical code changed the outcome of 3.5 to 4.1% of questions, although their totals moved by less than one point. The author reads this as a property of these pipelines, not a noise floor for memory benchmarks. The report counts whether gold evidence reaches the answerer's context, with no reader or judge. On one PersonaMem-v2 category, none of the 509 gold turns of the development split reached the delivered context. Only one of them appears verbatim in the ingested 32k histories at all. A public issue reports the same gap in the dataset.

Source: Andrew Ryan, Section 7 and Table 6, [arXiv:2612.25039v1](https://arxiv.org/abs/2612.25039v1).

## What the report asks of memory benchmarks

Before a few points are read as a gain, publish the code paths an adapter exercises, per-arm delivery counts with good, partial and empty controls where the benchmark has turn-level gold text, per-question outputs that allow paired comparison, identical-code reruns analysed per question, and a check that gold evidence exists in the data.

Source: Andrew Ryan, "Lossless Is Not a Benchmark Score: An Occurrence Contract and Storage Audit for Agent Memory", Section 9, [arXiv:2612.25039v1](https://arxiv.org/abs/2612.25039v1).

## Our state

On 17 December our research group added a small offline check built on the report's last recommendation. Before an evaluation of agent memory is scored, it confirms that every gold-evidence item is present in what was ingested, and it rejects an evaluation in which one identifier carries two different texts. It runs on six hand-written cases, and its results replay byte-identical. It does not audit a store against a host transcript. We have not run an occurrence audit of any memory store of our own; that is NOT_MEASURED.

Source: Andrew Ryan, Section 9, [arXiv:2612.25039v1](https://arxiv.org/abs/2612.25039v1).
