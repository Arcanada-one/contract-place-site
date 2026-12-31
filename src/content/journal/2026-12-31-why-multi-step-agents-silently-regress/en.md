---
site: contract.place
section: journal
slug: why-multi-step-agents-silently-regress-2026-12-31
date: 2026-12-31
lang: en
title: "Why multi-step agents silently regress—and how manifests, typed compaction, and bounded mediation measure it"
excerpt: "In 3DGameAgentBench (arXiv:2612.41291v1), 47.2% (25/53) of builds passing every final-turn check failed earlier requirements, while type-blind /compact (arXiv:2608.22752v1) dropped constraint recall to 0.53 in 1 round and 0.10 in 5. Explicit manifests, Pareto perturbation search, and fail-closed mediation isolate these failure modes; live Arcanada Laboratory effects remain NOT_MEASURED."
---

31 December 2026 issue.

Multi-step coding and tool-using agents rarely fail all at once; they break earlier invariants while passing the final check in front of them. In `3DGameAgentBench` ([arXiv:2612.41291v1](https://arxiv.org/abs/2612.41291v1), `CC BY 4.0`, `65` games, `1,525` builds with both earlier and final-turn tests), `47.2%` (`25/53`) of builds that passed every final-turn test still failed at least one earlier-turn requirement. Over longer sessions, type-blind `/compact` ([arXiv:2608.22752v1](https://arxiv.org/abs/2608.22752v1), `CC BY 4.0`) cut constraint recall to `0.53` after 1 round and `0.10` after 5. At the Laboratory of Autonomous Systems and Technologies (LAST) — Arcanada Laboratory, live production transfer across these four mechanisms remains `NOT_MEASURED`.

## 1. Silent regressions under changing requirements

Final-step test suites miss backward regressions when specifications evolve across turns. Xiao et al. ([arXiv:2612.41291v1](https://arxiv.org/abs/2612.41291v1), `CC BY 4.0`) evaluated `25` model–harness configurations on `65` offline Three.js 3D browser games (`529` user requests, `5–11` turns per game, median `9`) using `1,071` checks across `443` scoring modules (`580` final-turn and `491` earlier-turn). Mean module pass rates reached `47.68%` overall (`61.91%` earlier-turn, `30.79%` final-turn, `4.75%` full-game pass).

Crucially, `25` of `53` builds (`47.2%`) that passed every final-turn check failed at least one earlier-turn check; only `16` (`30.2%`) passed all, with `12` (`22.6%`) unresolved. Midpoint sampling caught just `84/196` (`42.9%`) of intermediate failures, and `3.6%` (`38/1,053`) of adjacent edits broke a previously passing check—though manual audit of `40` flagged checks found only `5/40` confirmed defects alongside `12/40` likely false alarms and `10/40` stale tests after intentional changes. The primary `Step-5` VLM judge left `5,788/26,775` (`21.62%`) pairs unresolved, motivating explicit `(keep | modify | retire)` requirement manifests checked without an LLM judge.

Source: Xiao et al., *3DGameAgentBench: Evaluating Coding Agents under Changing Game Requirements*, [arXiv:2612.41291v1](https://arxiv.org/abs/2612.41291v1).

## 2. Safety-rule decay during context compaction

Long-running agents also lose standing constraints when conversation history is summarized. Evaluated on `396,934` artifacts (`AgentArtifactCorpus`, [arXiv:2608.22752v1](https://arxiv.org/abs/2608.22752v1), CIKM 2026, `CC BY 4.0`), type-blind `/compact` (`Sonnet 4.6`) dropped Constraint (`C`) recall to `0.53` in 1 round (`73.9 s`, `48k` tokens) and `0.10` in 5 rounds, while `LLMLingua-2` dropped to `0.21`.

Deterministic `TypeCompact`—pinning constraints and preconditions verbatim and escalating `Unsafe` if the budget is too small—kept `C` recall at `1.00 / 0.95 / 0.80` (`50% / 25% / 10%` budgets, `0` compaction-time LLM tokens) and `0.96` across 5 rounds. `TypeDecompose` cut partition-locality violations from `32%` mean (`93%` of configs) to `0%` at `+14.5%` mean token overhead, and `TypeRetrieve` raised in-scope `C` Recall@20 from `67%` (dense) and `43%` (BM25) to `96%`. Limits remain sharp: at `50%` compaction, `TypeCompact` dropped Belief (`B`) recall to `0.50` and Preference (`F`) to `0.51`, and `49.8%` of openFDA plus `61.1%` of LegalBench safety rules are declarative (where regex scored `0.00` and `gpt-5.4-mini` `0.62`, vs `0.90` for counterfactual `SafetyMargin`).

Source: *The Compaction Cliff in Long-Running AI Agent Memory* (CIKM 2026), [arXiv:2608.22752v1](https://arxiv.org/abs/2608.22752v1).

## 3. Measuring multi-factor failures with Pareto perturbation search

Testing one fault at a time misses compositional interactions, whereas exhaustive grids blow up test budgets. Arif et al. ([arXiv:2612.41227v1](https://arxiv.org/abs/2612.41227v1), `CC BY 4.0`) searched a fixed-order perturbation space of `1,296` configurations (`n = 4`, `l = 6`) with `Parrot` (`NSGA-II`, population `110`, global budget `6,480`, `10` seeds), jointly maximizing task degradation and input fidelity across `4` benchmarks (`Tiny-ImageNet`, `QQP`, `MBPP`, `GTSRB`; `8` settings total).

`Parrot` recovered `98%–100%` of the global Pareto front while evaluating `49%–78%` of the space, compared with `92%–98%` space coverage for Random Search (`AUC-Recall` `0.64–0.71` vs `0.49–0.52`). Cached structural queries recovered `71%–100%` of local fronts across `56` settings (`100%` in `33/56`), though high-severity queries had `0` overlap with the global front in `7/8` settings. Key limits: input similarity does not guarantee semantic validity (`NOT_MEASURED`), `NSGA-II` was tuned via a `64`-combo grid on the evaluation benchmarks, full-space min–max bounds are unavailable online, wall-clock compute is `NOT_MEASURED`, and sequence permutations expand `1,296` configs to `18,321`.

Source: Arif et al., *Parrot: Pareto-Guided Search for Compositional Perturbation Testing of Deep Learning Systems*, [arXiv:2612.41227v1](https://arxiv.org/abs/2612.41227v1).

## 4. Containing data exposure via fail-closed headless mediation

Authorization checks who may call a tool, not how much data a drifted or compromised agent can extract. Venugopal ([arXiv:2612.41280v1](https://arxiv.org/abs/2612.41280v1), `CC BY 4.0`) tested a headless mediation layer with per-principal rolling budgets `(k = 10, r = 50, ceiling 500)`, Gate 2 post-fetch field stripping, and fail-closed counter outages on a single-process synthetic SQLite pilot (`1,000` accounts, `100,000` conversations, `2,016` secret rows, `0` network hops, `1` run).

In drift replay, an unmediated read role leaked `101,000` records (`21.2 MB`, `2,016` secrets), whereas Gate 1/2 mediation cut leakage to `400` records (`99.6%` reduction, `0` secrets) with monitoring on and `500` records (`99.5%` reduction, `0` secrets) with monitoring off. A `30`-day cap cut slow-pull leakage from `15,000` to `2,000` records (`86.7%` reduction), and resolving `20` delegated tokens to `1` underlying owner held exposure at `500` records instead of `10,000` (`20x`). Durable SQLite counters added `+0.101 / +0.191 / +0.280 ms` at `p50 / p95 / p99` (`0.121 / 0.214 / 0.320 ms` vs `0.020 / 0.023 / 0.040 ms` direct); failing open on counter outage caused `216` false permits (`0` records released under fail-closed). Network latency, PQC (`ML-KEM`/`ML-DSA`) overhead, commercial `Aryx Enterprise` metrics, and statistical inference leakage remain `NOT_MEASURED`.

Source: Venugopal, *Shrinking the Exposure Envelope: Headless Data Mediation for Agentic Access in the Post-Quantum Era*, [arXiv:2612.41280v1](https://arxiv.org/abs/2612.41280v1).

![3DGameAgentBench: earlier-turn fails 47.2%, midpoint caught 42.9%, VLM unresolved 21.6%. C recall: 96%, 53%, 21%, 10%.](/assets/why-multi-step-agents-silently-regress-chart-2026-12-31-en.svg){width=340 height=620}

Source: [arXiv:2612.41291v1](https://arxiv.org/abs/2612.41291v1) (Panel A); [arXiv:2608.22752v1](https://arxiv.org/abs/2608.22752v1) (Panel B).

## Summary of published measurements

| Source | Scope | Metric | Result |
|---|---|---|---|
| [arXiv:2612.41291v1](https://arxiv.org/abs/2612.41291v1) | `3DGameAgentBench` (`53` final-pass) | Earlier-turn fail / all pass / unresolved | `47.2%` / `30.2%` / `22.6%` |
| [arXiv:2612.41291v1](https://arxiv.org/abs/2612.41291v1) | Midpoint & `Step-5` VLM judge | Midpoint caught / VLM unresolved | `42.9%` (`84/196`) / `21.62%` |
| [arXiv:2608.22752v1](https://arxiv.org/abs/2608.22752v1) | `AgentArtifactCorpus` (`C` recall) | `/compact` 1-rnd / 5-rnd / `LLMLingua-2` | `0.53` / `0.10` / `0.21` |
| [arXiv:2608.22752v1](https://arxiv.org/abs/2608.22752v1) | `TypeCompact` (`0` LLM tok) | `50%` / `25%` / `10%` / 5-rnd `C` recall | `1.00` / `0.95` / `0.80` / `0.96` |
| [arXiv:2612.41227v1](https://arxiv.org/abs/2612.41227v1) | `Parrot` (`1,296` configs, `8` settings) | Pareto coverage / space explored | `98%–100%` in `49%–78%` (Random `92%–98%`) |
| [arXiv:2612.41280v1](https://arxiv.org/abs/2612.41280v1) | Synthetic SQLite (`k=10, r=50`) | Drift replay leakage | `101,000 -> 400–500` records (`0` secrets) |
| [arXiv:2612.41280v1](https://arxiv.org/abs/2612.41280v1) | `20` delegated tokens; `30`-day cap | Unlinked vs linked; slow-pull drop | `10,000` vs `500`; `15,000 -> 2,000` (`-86.7%`) |

## Measurement basis and limits

All empirical figures come directly from the cited `arXiv` papers; no external runs were repeated here. Each layer addresses a separate boundary: deterministic `(keep | modify | retire)` manifests for multi-turn requirements, typed constraint pinning for compaction, bounded bi-objective search for compositional faults, and fail-closed per-principal budgets for tool data access. Live effects across Arcanada Laboratory workflows remain `NOT_MEASURED`.
