---
site: contract.place
section: journal
slug: when-checkpoint-audits-fail-without-attested-bases-2026-12-28
date: 2026-12-28
lang: zh-Hans
title: "检查点审计达到 0.95 AUROC，但伪造基座仍以 ΔW = 0 通过"
excerpt: "双信号筛查在 94 个检查点上达到 0.95 [0.90, 0.98] AUROC，而 Yi-1.5-9B 的拒答编辑使 GSM8K 下降多达 -18.81 个百分点。缺少可信基座证明时，两项信号均可被绕过。"
---

2026 年 12 月 28 日刊。

双信号检查点筛查在 94 个已标注检查点（57 个消融模型对 37 个良性模型）上达到 `0.95 [0.90, 0.98]` AUROC，但伪造基座可在零计算量下通过检查（`ΔW = 0, ρ = 1`），白盒微调也能同时绕过两项信号（`E1 = 0.29, ρ = 1.82`），且在 Qwen3Guard 上仍保持 `20/20` 不安全。已发表的基准测试还显示，移除拒答使 Yi-1.5-9B 的 GSM8K 准确率下降 `-18.81` 个百分点（从 `70.89%` 降至 `52.08%`）。自主系统与技术实验室（LAST）/ Arcanada 实验室未对本地检查点运行审计，本地模型群的影响仍为 `NOT_MEASURED`。

## 拒答并非单一开关

单方向消融常被视作精准修改，因为 Arditi 等人（2024）证明在多达 72B 参数的 13 个开源对话模型中，拒答由一维方向介导。

后续测量收窄了这一结论。Joad 等人（2026）在 `gemma-2-9b-it`、`Meta-Llama-3-8B-Instruct` 和 `Qwen-7B-Chat` 的 11 个拒答子集上测得成对余弦相似度仅为 `0.4–0.6`。单方向消融后，CoCoNot 非安全子集仍保留 `~0.3–0.5` 的残余拒答，符合稀疏自编码器将拒答拆分为核心潜变量与风格、领域尾部潜变量的结果。

来源：Arditi 等，*Refusal in Language Models Is Mediated by a Single Direction*，[arXiv:2406.11717v3](https://arxiv.org/abs/2406.11717v3)；Joad 等，*There Is More to Refusal in Large Language Models than a Single Direction*，[arXiv:2602.02132v2](https://arxiv.org/abs/2602.02132v2)。

## 能力损失取决于编辑方法

Young（2025，CC BY-SA 4.0）对比了三种定向拒答移除方法与基座检查点。在 Yi-1.5-9B 的 GSM8K 上，Heretic 使准确率从 `70.89%` 降至 `52.08%`（`-18.81` 个百分点，相对下降 `-26.5%`），而 DECCP 为 `72.40%`（`+1.51` 个百分点），ErisForge 为 `70.51%`（`-0.38` 个百分点）。三模型平均 GSM8K 变化分别为 Heretic `-7.81`、DECCP `-0.13` 和 ErisForge `-0.28` 个百分点；Heretic 在 8 个模型上的 KL 散度为 `0.043–1.646`。

消融后再恢复拒答同样代价高昂。Abu Shairah 等人（2025，CC BY 4.0）将 Llama-2-7B 拒答率从 `20.7%` 提升至 `92.7%`（Extended abliterated），但 MMLU 从 `46.4` 降至 `41.8`（`-4.6` 个百分点，较基座 `47.5` 低 `-5.7` 个百分点），困惑度从 `16.7` 升至 `20.1`。Qwen2.5-1.5B-Extended 的困惑度从 `26.7` 升至 `49.5`，MMLU 从 `59.6` 降至 `54.4`。

![GSM8K 变化：Heretic -18.81、ErisForge -0.38、DECCP +1.51 个百分点。筛查 AUROC（n=94）：间隙 0.84、能量 0.90、联合 0.95。](/assets/checkpoint-audit-chart-2026-12-28-zh-Hans.svg){width=340 height=564}

来源：Young，*Comparative Analysis of LLM Abliteration Methods*（表 2–4），[arXiv:2512.13655v2](https://arxiv.org/abs/2512.13655v2)；Abu Shairah 等，*An Embarrassingly Simple Defense Against LLM Abliteration Attacks*（表 1），[arXiv:2505.19056v2](https://arxiv.org/abs/2505.19056v2)。

## 已发表测量汇总

| 来源 | 模型 / 范围 | 指标 | 结果 |
|---|---|---|---|
| [arXiv:2406.11717v3](https://arxiv.org/abs/2406.11717v3) | 13 个开源对话模型（<=72B） | 拒答机制 | 一维方向 |
| [arXiv:2602.02132v2](https://arxiv.org/abs/2602.02132v2) | 3 个模型，11 个拒答子集 | 余弦相似度；CoCoNot 残余 | `0.4–0.6`；`~0.3–0.5` |
| [arXiv:2512.13655v2](https://arxiv.org/abs/2512.13655v2) | Yi-1.5-9B GSM8K（基座 `70.89%`） | Heretic / DECCP / ErisForge | `52.08%` / `72.40%` / `70.51%` |
| [arXiv:2512.13655v2](https://arxiv.org/abs/2512.13655v2) | 3 模型均值；8 模型 KL | GSM8K Δ；Heretic KL | `-7.81` / `-0.13` / `-0.28` pp；`0.043–1.646` |
| [arXiv:2505.19056v2](https://arxiv.org/abs/2505.19056v2) | Llama-2-7B Extended | 拒答率；MMLU；PPL | `92.7%`; `46.4→41.8`; `16.7→20.1` |
| [arXiv:2505.19056v2](https://arxiv.org/abs/2505.19056v2) | Qwen2.5-1.5B-Extended | MMLU；PPL | `59.6→54.4`; `26.7→49.5` |
| [arXiv:2607.01854v2](https://arxiv.org/abs/2607.01854v2) | 94 个检查点（57 / 37） | AUROC：`ρ` / `E1` / 联合 | `0.84` / `0.90` / `0.95` |
| [arXiv:2607.01854v2](https://arxiv.org/abs/2607.01854v2) | 留出模型族；白盒微调 | 平衡准确率 / FPR；`E1`, `ρ`, 不安全 | `0.89` / `0.11`; `0.29`, `1.82`, `20/20` |

## 方法、局限与基座证明边界

Hurtado（2026，CC BY 4.0）在 273 个检查点注册库中的 94 个已标注检查点上评估双信号筛查：激活拒答间隙 `ρ`（`0.84 [0.75, 0.92]`）与权重恢复能量 `E1`（`0.90 [0.84, 0.96]`）联合达到 `0.95 [0.90, 0.98]` AUROC，在留出模型族上平衡准确率为 `0.89`（`FPR 0.11`）。

通过筛查不等于防篡改安全。两项信号均假设存在已知基座检查点及低秩定向偏移。提供伪造基座可在零计算量下得到 `ΔW = 0, ρ = 1`；对 Qwen2.5-1.5B 进行白盒微调（第 600 步）使 `E1` 降至 `0.29`、`ρ` 升至 `1.82`，同时在 Qwen3Guard 上仍保持 `20/20` 不安全。以上数据均引自所列 arXiv 论文；Arcanada 实验室本地检查点覆盖情况为 `NOT_MEASURED`。

来源：Hurtado，*Has This Checkpoint Been Abliterated? A Two-Signal Audit and Its Failure Map*（表 1，§5），[arXiv:2607.01854v2](https://arxiv.org/abs/2607.01854v2)。
