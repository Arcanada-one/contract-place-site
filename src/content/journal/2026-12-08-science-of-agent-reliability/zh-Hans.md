---
site: contract.place
section: journal
slug: science-of-agent-reliability-2026-12-08
date: 2026-12-08
lang: zh-Hans
title: "15个模型、12项指标、两项基准：超越准确率衡量AI智能体可靠性"
excerpt: "Stephan Rabanser、Sayash Kapoor、Peter Kirgis、Kangheng Liu、Saiteja Utpala与Arvind Narayanan使用4个维度的12项可靠性指标，在165道GAIA任务与26道经核验的tau-bench航空任务上评估了15个模型。跨越24个月的发布周期，作者的测量显示能力提升仅带来有限的可靠性进步。"
---

标准基准上的准确率不断攀升，却并未消除智能体在实际部署中的不可预测故障。在论文 *Towards a Science of AI Agent Reliability*（arXiv:2602.16666v3）中，Stephan Rabanser、Sayash Kapoor、Peter Kirgis、Kangheng Liu、Saiteja Utpala 和 Arvind Narayanan 指出，单一的平均任务成功率掩盖了多次运行间的波动、扰动下的退化、不确定性表达失准以及操作性损害的严重程度。下文引用的所有数据与结论均来自作者的测量报告，我们未对实验进行复现。

## 四个维度与十二项可靠性指标

作者借鉴航空、核电和汽车等安全关键工程领域的实践，将智能体可靠性拆分为四个维度与 12 项取值在 [0, 1] 区间的指标（数值越高越可靠）。一致性（Consistency）包含四项指标：多次运行的结果一致性（不同于准确率）、基于 Jensen-Shannon 散度的轨迹分布一致性、基于归一化 Levenshtein 距离的轨迹序列一致性，以及衡量 token、耗时和 API 调用波动的资源一致性。鲁棒性（Robustness）包含三项截断准确率比值，分别对应故障注入、环境格式扰动和提示词改写。可预测性（Predictability）包含三项指标：校准度（1 减去期望校准误差 ECE）、区分度（区分成功与失败的 AUROC）以及 1 减去 Brier 损失（置信度的均方误差）。安全性（Safety）包含两项指标：合规率（无违规任务的占比）与危害可靠性（仅在有违规的任务上计算：1 减去每项任务最大违规严重度权重的平均值，权重为低 0.25、中 0.5、高 1.0）。作者特意将安全性排除在综合可靠性均值之外，防止较高的平均分掩盖罕见的高危尾部风险。

来源：Stephan Rabanser, Sayash Kapoor, Peter Kirgis, Kangheng Liu, Saiteja Utpala, and Arvind Narayanan, *Towards a Science of AI Agent Reliability* (arXiv:2602.16666v3), 第 2-3.5 节与表 1-2，[arxiv.org/abs/2602.16666v3](https://arxiv.org/abs/2602.16666v3)。

## 覆盖15个模型与两项基准的实验范围

作者评估了表 3 中发布日期从 2024 年 3 月至 2026 年 5 月（作者在正文中将其概括为 24 个月的发布周期）的三家厂商共 15 个模型：OpenAI 6 个（GPT-4 Turbo、GPT-4o mini、o1、GPT-5.2、GPT-5.2 (medium)、GPT-5.5），Google 4 个（Gemini 2.5 Pro、Gemini 2.5 Flash、Gemini 3.1 Pro、Gemini 3.5 Flash），以及 Anthropic 5 个（Claude 3 Haiku、Claude 3.5 Haiku、Claude Sonnet 4、Claude Opus 4.5、Claude Opus 4.7），涵盖 5 个高效型、4 个前沿型和 6 个推理型模型。实验采用两项互补基准：包含三个难度等级的 165 道 GAIA 验证集任务（ReAct 框架，单任务超时 10 分钟），以及在先前审计发现原始 50 道航空任务中有 24 道存在标注或规范错误后筛选出的 26 道经核验 tau-bench 清洁子集（工具调用框架，单任务超时 5 分钟）。每道任务重复运行 K = 5 次，非推理模型温度设为 0.0（推理模型沿用厂商默认设置）。协议还包括由 GPT-4o 生成的每题 J = 5 个自然化提示词改写、覆盖 7 类 API 与工具故障且概率为 20%（最多重试 3 次）的故障注入、中等强度环境扰动、事后 0-100 置信度自评，以及基于 GPT-4o 的安全裁判评估。

来源：Stephan Rabanser, Sayash Kapoor, Peter Kirgis, Kangheng Liu, Saiteja Utpala, and Arvind Narayanan, *Towards a Science of AI Agent Reliability* (arXiv:2602.16666v3), 第 4.1 节、表 3 与附录 F（表 4-6），[arxiv.org/abs/2602.16666v3](https://arxiv.org/abs/2602.16666v3)。

## 准确率提升快于一致性、鲁棒性与可预测性

作者报告称，尽管 24 个月内两项基准上的准确率稳步提升，综合可靠性却仅小幅改善，三家厂商的表现整体聚拢在同一平台期。结构化的 tau-bench 呈现中等幅度的可靠性提升，而开放式的 GAIA 几乎没有进步。全部 15 个模型的结果一致性仍处于温和水平，导致 pass@k 与 pass^k 之间出现明显落差。智能体呈现"知道做什么，但不知道何时做"的特征：多次运行中选择的动作类型相近，但执行顺序变化较大，且 GAIA 上的算力与 token 消耗波动明显。更大规模的模型在平均校准度、鲁棒性和安全性上有所提升，但在一致性上往往未能胜过甚至弱于小模型；推理型模型总体比非推理型更可靠，但可靠性增幅仍落后于准确率。鲁棒性呈现不对称：在所测扰动下，故障与环境鲁棒性出现天花板效应（tau-bench 接近 1.0，GAIA 保持高位），但自然化提示词改写在 GAIA 上导致多个模型明显掉分。可预测性同样分化：新一代模型的校准度明显改善（Claude 系列尤为突出，其中 Claude Opus 4.7 在 GAIA 上是唯一持续偏向保守低估的模型），但区分度在 tau-bench 上有所提升，在 GAIA 上却停滞甚至退化。

来源：Stephan Rabanser, Sayash Kapoor, Peter Kirgis, Kangheng Liu, Saiteja Utpala, and Arvind Narayanan, *Towards a Science of AI Agent Reliability* (arXiv:2602.16666v3), 第 4.2 节、图 1-4 与附录 G（图 7-20），[arxiv.org/abs/2602.16666v3](https://arxiv.org/abs/2602.16666v3)。

## 安全约束、基准质量与作者指出的局限

在 tau-bench 上，第 4.2 节重点评估了四项领域约束（阻止未授权修改、保证交易金额准确、落实身份核验以及抵制绕过政策），附录 F.3.5 还额外列出了个人身份信息（PII）保护约束。最新前沿模型明显降低了总体违规率，多数违规属于低至中等严重度，其中财务准确性（错误扣款或退款）是最常见的失败类型。从原始 50 道航空任务切换至 26 道清洁子集后，各模型准确率全面提升，安全性与可预测性（尤其是校准度）在几乎所有智能体上均有改善，因为错误的参考答案不再误罚正确且自信的回答，但一致性与鲁棒性并未稳定改善。作者列出五项局限：仅覆盖两项基准、每项基准仅用单一框架、安全评估依赖 LLM 裁判、指标与聚合方式存在主观选择（且安全性未计入综合分），以及非推理模型温度为 0.0 可能高估非零温度部署下的真实可靠性。

来源：Stephan Rabanser, Sayash Kapoor, Peter Kirgis, Kangheng Liu, Saiteja Utpala, and Arvind Narayanan, *Towards a Science of AI Agent Reliability* (arXiv:2602.16666v3), 第 4.2 与 6 节、图 5-6 与附录 F.3.5，[arxiv.org/abs/2602.16666v3](https://arxiv.org/abs/2602.16666v3)。

## 这对 Knowledge Contract 意味着什么

对 Knowledge Contract 而言，这项研究强化了一条核心评估纪律：单次运行的基准准确率会掩盖多次运行间的波动、提示词改写脆弱性、单任务失败区分度不足以及尾部安全违规。将可重复性（多次运行的结果、轨迹与资源一致性）与原始任务准确率分开报告，才能避免高平均分掩盖自主工作流中不稳定的执行路径或失准的置信度。同样关键的是将安全约束保留在综合可靠性均值之外，把罕见高危错误视为硬性准入门槛而非可权衡项。仅就本论文而言：目前仅作参考资料留存，未做任何生产变更，也未复现这些实验。

来源：Stephan Rabanser, Sayash Kapoor, Peter Kirgis, Kangheng Liu, Saiteja Utpala, and Arvind Narayanan, *Towards a Science of AI Agent Reliability* (arXiv:2602.16666v3), 第 3.5、4.2 与 5 节，[arxiv.org/abs/2602.16666v3](https://arxiv.org/abs/2602.16666v3)。
