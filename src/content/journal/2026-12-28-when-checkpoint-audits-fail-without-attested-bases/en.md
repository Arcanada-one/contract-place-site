---
site: contract.place
section: journal
slug: when-checkpoint-audits-fail-without-attested-bases-2026-12-28
date: 2026-12-28
lang: en
title: "Checkpoint audits hit 0.95 AUROC, yet a spoofed base passes with ΔW = 0"
excerpt: "Two-signal triage reaches 0.95 [0.90, 0.98] AUROC across 94 checkpoints, while Yi-1.5-9B refusal edits cost up to -18.81 pp on GSM8K. Without attested bases, both signals can be evaded."
---

28 December 2026 issue.

Two-signal checkpoint triage reaches `0.95 [0.90, 0.98]` AUROC across 94 labeled checkpoints (57 abliterated vs 37 benign), yet a spoofed base checkpoint passes with zero compute (`ΔW = 0, ρ = 1`) and white-box fine-tuning evades both signals (`E1 = 0.29, ρ = 1.82`) while remaining `20/20` Qwen3Guard-unsafe. Published benchmarks also show refusal removal can cut Yi-1.5-9B GSM8K accuracy by `-18.81 pp` (`70.89%` to `52.08%`). We ran no local checkpoint audits at the Laboratory of Autonomous Systems and Technologies (LAST) — Arcanada Laboratory; local fleet effects remain `NOT_MEASURED`.

## Refusal is not a single switch

Single-direction ablation is often treated as a surgical edit because Arditi et al. (2024) showed refusal is mediated by a one-dimensional direction across 13 open chat models up to 72B.

Later measurements narrow that picture. Joad et al. (2026) measured pairwise cosine similarity of only `0.4–0.6` across 11 refusal splits on `gemma-2-9b-it`, `Meta-Llama-3-8B-Instruct`, and `Qwen-7B-Chat`. Under single-direction ablation, CoCoNot non-safety splits retained `~0.3–0.5` residual refusal, matching a sparse autoencoder decomposition into core refusal latents plus style and domain tail latents.

Source: Arditi et al., *Refusal in Language Models Is Mediated by a Single Direction*, [arXiv:2406.11717v3](https://arxiv.org/abs/2406.11717v3); Joad et al., *There Is More to Refusal in Large Language Models than a Single Direction*, [arXiv:2602.02132v2](https://arxiv.org/abs/2602.02132v2).

## Capability loss depends on the edit method

Young (2025, CC BY-SA 4.0) compared three directional refusal-removal methods against base checkpoints. On Yi-1.5-9B GSM8K, Heretic dropped accuracy from `70.89%` to `52.08%` (`-18.81 pp`, `-26.5%` relative), whereas DECCP scored `72.40%` (`+1.51 pp`) and ErisForge scored `70.51%` (`-0.38 pp`). Across three models, mean GSM8K deltas were `-7.81 pp` for Heretic, `-0.13 pp` for DECCP, and `-0.28 pp` for ErisForge, with Heretic KL divergence spanning `0.043–1.646` across eight models.

Restoring refusal after abliteration carries its own cost. Abu Shairah et al. (2025, CC BY 4.0) raised Llama-2-7B refusal from `20.7%` (abliterated) to `92.7%` (Extended abliterated), while MMLU fell `-4.6 pp` pre-to-post (`46.4` to `41.8`, `-5.7 pp` vs base `47.5`) and perplexity rose from `16.7` to `20.1`. On Qwen2.5-1.5B-Extended, perplexity rose from `26.7` to `49.5` and MMLU fell from `59.6` to `54.4`.

![GSM8K change: Heretic -18.81, ErisForge -0.38, DECCP +1.51 pp. Triage AUROC, n=94: gap 0.84, energy 0.90, combined 0.95.](/assets/checkpoint-audit-chart-2026-12-28-en.svg){width=340 height=604}

Source: Young, *Comparative Analysis of LLM Abliteration Methods* (Tables 2–4), [arXiv:2512.13655v2](https://arxiv.org/abs/2512.13655v2); Abu Shairah et al., *An Embarrassingly Simple Defense Against LLM Abliteration Attacks* (Table 1), [arXiv:2505.19056v2](https://arxiv.org/abs/2505.19056v2).

## Summary of published measurements

| Source | Model / Scope | Metric | Result |
|---|---|---|---|
| [arXiv:2406.11717v3](https://arxiv.org/abs/2406.11717v3) | 13 open chat models (<=72B) | Refusal mediation | 1D direction |
| [arXiv:2602.02132v2](https://arxiv.org/abs/2602.02132v2) | 3 models, 11 refusal splits | Pairwise cosine; CoCoNot residual | `0.4–0.6`; `~0.3–0.5` |
| [arXiv:2512.13655v2](https://arxiv.org/abs/2512.13655v2) | Yi-1.5-9B GSM8K (Base `70.89%`) | Heretic / DECCP / ErisForge | `52.08%` / `72.40%` / `70.51%` |
| [arXiv:2512.13655v2](https://arxiv.org/abs/2512.13655v2) | 3-model mean; 8-model KL | GSM8K Δ; Heretic KL | `-7.81` / `-0.13` / `-0.28 pp`; `0.043–1.646` |
| [arXiv:2505.19056v2](https://arxiv.org/abs/2505.19056v2) | Llama-2-7B Extended | Refusal; MMLU; PPL | `92.7%`; `46.4→41.8`; `16.7→20.1` |
| [arXiv:2505.19056v2](https://arxiv.org/abs/2505.19056v2) | Qwen2.5-1.5B-Extended | MMLU; PPL | `59.6→54.4`; `26.7→49.5` |
| [arXiv:2607.01854v2](https://arxiv.org/abs/2607.01854v2) | 94 checkpoints (57 abl. / 37 ben.) | AUROC: `ρ` / `E1` / Combined | `0.84` / `0.90` / `0.95` |
| [arXiv:2607.01854v2](https://arxiv.org/abs/2607.01854v2) | Held-out family; white-box FT | Bal. acc / FPR; `E1`, `ρ`, unsafe | `0.89` / `0.11`; `0.29`, `1.82`, `20/20` |

## Methodology, limits, and the attested-base boundary

Hurtado (2026, CC BY 4.0) evaluated two-signal triage on 94 labeled checkpoints drawn from a 273-checkpoint registry: activation refusal-gap `ρ` (`0.84 [0.75, 0.92]`) and weight-recovery energy `E1` (`0.90 [0.84, 0.96]`), reaching `0.95 [0.90, 0.98]` combined AUROC and `0.89` balanced accuracy (`0.11` FPR) on held-out model families.

A triage pass is never tamper-proof safety. Both signals assume a known base checkpoint and a low-rank directional delta. Supplying a spoofed base yields `ΔW = 0, ρ = 1` with zero compute, and white-box fine-tuning on Qwen2.5-1.5B (step 600) dropped `E1` to `0.29` and raised `ρ` to `1.82` while remaining `20/20` Qwen3Guard-unsafe. All figures above come from cited arXiv papers; local Arcanada Laboratory checkpoint coverage is `NOT_MEASURED`.

Source: Hurtado, *Has This Checkpoint Been Abliterated? A Two-Signal Audit and Its Failure Map* (Table 1, §5), [arXiv:2607.01854v2](https://arxiv.org/abs/2607.01854v2).
