---
site: contract.place
section: journal
slug: why-autonomous-agents-degrade-during-self-evolution-2026-12-29
date: 2026-12-29
lang: en
title: "Why autonomous agents degrade during self-evolution: four distinct failure mechanisms"
excerpt: "In arXiv:2612.41450v1 (RSIBench), 19.0% to 52.6% of accepted harness self-edits regressed on held-out tasks, while SkillsBench (arXiv:2602.12670v4) shows >=4 skills cut pass-rate gains from +19.0 pp to +10.1 pp. Weight-retraining collapse, peer-team spirals, memory regressions, and rule overload fail in different ways; live Arcanada Laboratory effects remain NOT_MEASURED."
---

29 December 2026 issue.

Autonomous agents lose capability during self-evolution through four distinct mechanisms, not one. On `RSIBench` (`arXiv:2612.41450v1`, 100 tasks across 7 models), accepted self-edits averaged `+3.75 pp`, yet `19.0%` (`4/21`) of unrestricted runs, `33.3%` (`3/9`) of Codex/Claude Code L1 runs, and `52.6%` (`10/19`) of single-surface runs regressed on held-out tasks. In `SkillsBench` (`arXiv:2602.12670v4`), `2–3` skills peaked at `+19.0 pp`, whereas `>=4` skills dropped gains to `+10.1 pp`. Weight-retraining collapse and frozen-weight agent loops are separate failure modes; at the Laboratory of Autonomous Systems and Technologies (LAST) — Arcanada Laboratory, live production transfer is `NOT_MEASURED` and no formal proof is claimed (`NOT_PROVED`).

## 1. Data replacement collapse vs real-data accumulation (retrained weights)

When models retrain on synthetic outputs, overwriting original data drives collapse. Shumailov et al. (`arXiv:2305.17493v3`, `CC BY-NC-SA 4.0`) show that on `OPT-125m` (`wikitext2`), keeping `0%` real data loses `20–28` perplexity points, whereas retaining `10%` real data causes only minor degradation (per-generation means are plot-only in the source and are not tabulated here).

Gerstgrasser et al. (`arXiv:2404.01413v2`, `arXiv non-exclusive`) isolate replacement as the driver. In ridgeless linear regression, pure replacement diverges as `O(n)`, while accumulating constant real and synthetic data bounds error within a `pi^2 / 6` factor. On `TinyStories` (`t = 4`), pure replacement (`repl`) worsened cross-entropy by `+0.53` to `+4.00`, whereas accumulation (`acc`) improved it by `-0.06` to `-0.28`. Accumulation still has strict limits: it fails under `2x` exponential synthetic growth, remains untested under RLHF or filtering selection bias, and CelebA VAE priors still lose minor-axis traits.


Source: Shumailov et al., *AI models collapse when trained on recursively generated data*, [arXiv:2305.17493v3](https://arxiv.org/abs/2305.17493v3); Gerstgrasser et al., *Is Model Collapse Inevitable?*, [arXiv:2404.01413v2](https://arxiv.org/abs/2404.01413v2).

## 2. Positive-only feedback spirals in cooperative teams (frozen weights)

Frozen-weight agent teams degrade when peers share only accepted actions and hide rejected attempts. We analyzed Balcan and Blum (`arXiv:2612.31309v1`, Example 4.11: initial error `eps <= 0.05` jumps to `>= 0.2` in one round) in our [22 December 2026 post](https://arcanada.ai/blog/misalignment-spiral-in-ai-agent-teams-2026-12-22).

Separately from Balcan and Blum's theoretical model, an offline synthetic L10 harness in our internal `KC-Brain` checks shifted drift from `0.04` to `0.50` under positive-only sharing; live transfer to production teams is `NOT_MEASURED`.


Source: Balcan &amp; Blum, *Can Misalignment Spiral out of Control in AI Agent Teams?* (Ex. 4.11), [arXiv:2612.31309v1](https://arxiv.org/abs/2612.31309v1).

## 3. Unverified episodic memory and harness self-editing regressions (frozen weights)

Unchecked memory writes and self-edited harnesses cause immediate regressions even when model weights never change. Iscan (`arXiv:2612.41406v1`) shows that placing an unverified bad record upfront drops accuracy by `-25.0 pp` on `Qwen3.5-4B` and `-25.9 pp` on `Qwen2.5-1.5B`. Moving unverified memory to last place with a prepaid loss account (`B = 5`) cuts maximum net loss from `-30.8` to `-4.0`—but only with a hidden external oracle; visible tests broke the `P4` guard back to `-30.8`.

On `RSIBench` (`arXiv:2612.41450v1`), self-editing harnesses spent `$937–$4,131` per search and hit 30-round deadlocks (`0/26` and `0/30` accepts). Cross-domain transfer averaged negative (`Term -> SWE: -33.33 pp`), and results reflect a single run per cell (multi-seed variance is `NOT_MEASURED`).


Source: Iscan, *Memory in the Last Place*, [arXiv:2612.41406v1](https://arxiv.org/abs/2612.41406v1); Zhang et al., *RSIBench*, [arXiv:2612.41450v1](https://arxiv.org/abs/2612.41450v1).

## 4. Standing-rule and skill context overload (frozen weights)

Packing too many rules into frozen-weight prompts displaces task skills and raises cost. On `SkillsBench` (`arXiv:2602.12670v4`, `CC BY 4.0`, 87 tasks, 18 configs), `1` skill added `+18.0 pp`, `2–3` skills peaked at `+19.0 pp`, `>=4` skills fell to `+10.1 pp`, and comprehensive prose dropped to `+0.7 pp`.

In `Evaluating AGENTS.md` (`arXiv:2602.11988v3`, `CC BY 4.0`), always-on repository context files increased inference cost by `>20%` on average without significant success gains. Neither benchmark evaluates hard security or governance prohibitions, where rule compliance itself is the target.


Source: Li et al., *SkillsBench*, [arXiv:2602.12670v4](https://arxiv.org/abs/2602.12670v4); Gloaguen et al., *Evaluating AGENTS.md*, [arXiv:2602.11988v3](https://arxiv.org/abs/2602.11988v3).

![RSIBench held-out regressions: unrestricted 19.0% (4/21), Codex/Claude L1 33.3% (3/9), single-surface 52.6% (10/19). SkillsBench pass-rate delta: 1 skill +18.0 pp, 2-3 skills +19.0 pp, 4+ skills +10.1 pp, comprehensive prose +0.7 pp.](/assets/self-evolution-chart-2026-12-29-en.svg){width=340 height=620}

## Summary of published measurements

| Source | Scope | Metric | Result |
|---|---|---|---|
| `arXiv:2305.17493v3` | `OPT-125m` (`wikitext2`) | `0%` vs `10%` real data | `-20..28` ppl loss vs minor loss |
| `arXiv:2404.01413v2` | `TinyStories` (`t = 4`) | `repl` vs `acc` cross-entropy | `+0.53..+4.00` vs `-0.06..-0.28` |
| `arXiv:2612.31309v1` | `Ex. 4.11` (1 round) | Misalignment jump | `eps <= 0.05 -> >= 0.2` |
| `arXiv:2612.41406v1` | `Qwen3.5-4B` / `Qwen2.5-1.5B` | Upfront bad record | `-25.0 pp` / `-25.9 pp` |
| `arXiv:2612.41406v1` | Last-place + `B = 5` | Max net loss (hidden oracle) | `-30.8 -> -4.0` (visible: `-30.8`) |
| `arXiv:2612.41450v1` | `RSIBench` (100 tasks, 7 models) | Held-out regressions | `19.0%` / `33.3%` / `52.6%` |
| `arXiv:2612.41450v1` | `RSIBench` search | `Term -> SWE`; cost; deadlocks | `-33.33 pp`; `$937–$4,131`; `0/26`, `0/30` |
| `arXiv:2602.12670v4` | `SkillsBench` (87 tasks, 18 configs) | `1` / `2–3` / `>=4` / prose | `+18.0` / `+19.0` / `+10.1` / `+0.7 pp` |
| `arXiv:2602.11988v3` | `AGENTS.md` (4 coding agents) | Avg inference cost delta | `>20%` (no significant pass gain) |

## Measurement basis and limits

All empirical figures come directly from the cited `arXiv` papers; we repeated none of the external runs. Each mechanism requires a matching boundary: retaining raw data for retraining, sharing rejected examples across teams, gating memory and harness edits behind hidden external oracles, and capping always-on rules so task skills fit within context. Live effects across Arcanada Laboratory production workflows remain `NOT_MEASURED`.
