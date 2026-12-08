---
site: contract.place
section: journal
slug: fact-check-ambiguity-aware-evaluation-2026-12-06
date: 2026-12-06
lang: zh-Hans
title: "一篇立场论文主张事实核查评估必须考虑歧义：在其 FEVER 试点中，一个系统在 SUPPORTS 与 REFUTES 声明上的二分类准确率为 0.904，而评审在全部 300 个输出的 98.7% 中发现了失误"
excerpt: "六位作者主张，事实核查基准应先衡量声明及其证据是否表述明确，再为结论打分。在他们的试点中，13 名标注者评估了 35 条经挑选的 FEVER 声明，彼此一致性很低；在另一个 300 条声明的切片上，排除 NEI 声明后某个系统的二分类准确率为 0.904，而 LLM 评审在全部输出的 98.7% 中发现至少一种失误。我们没有复现任何结果。"
---

按标签匹配计算的准确率把表述清楚的声明和有歧义的声明放在同一把尺子上打分：要么对上，要么没对上。一篇立场论文主张，事实核查评估应先衡量声明及其证据是否表述明确，然后才评判系统的回答。在其试点中，13 名标注者评估了 35 条经挑选的 FEVER 声明，对哪些声明有歧义几乎没有达成一致。在另一个由 300 条 FEVER 声明组成的切片上，一个基于检索的系统在标签为 SUPPORTS 或 REFUTES 的声明上取得了 0.904 的二分类准确率，而 LLM 评审在全部 300 个输出中的 98.7% 里发现了至少一种失误。作者为 Sukanya Krishna、Dorsaf Sallami、Maimuna S. Majumder、Finale Doshi-Velez、Jean-François Godbout 和 Reihaneh Rabbany（arXiv:2612.00503v1，2026 年 11 月 30 日，CC BY 4.0）。作者自己称这些实验为有针对性的概念验证。所有数字均出自作者；我们没有复现任何结果。

## 什么固定不变，什么在变化，每个数字说的是什么

论文的对象是评估方法，而不是任何声明的真假。FEVER 的标准标签保持不变，作者也没有说它们是错的；论文的论点是，标签是否匹配无法区分表述明确的任务和有歧义的任务。

标注研究记录的是人们对声明措辞是否清楚到足以核查的判断；标注者被要求不要判断真假。试点只运行一个系统，即 Veracity 事实核查系统中的 LLM 加网页检索流程，使用同一个模型和同一个提示词。系统输出与基准标签比对，并由 LLM 评审检查失误，论文没有说明评审所用的模型。变化的是分层：声明按部分由 LLM 评定的声明歧义分数分层，另外再按证据矛盾程度分层。

论文提出的协议要求：两条轴上歧义都低时给出明确结论；任一轴上歧义高时选择弃答、请求澄清或列出可能的解读。

来源：Sukanya Krishna, Dorsaf Sallami, Maimuna S. Majumder, Finale Doshi-Velez, Jean-François Godbout, Reihaneh Rabbany, "Fact-Checking Evaluation Must be Ambiguity-Aware"，第 5.1、6、7 节，附录 B.2，[arxiv.org/abs/2612.00503v1](https://arxiv.org/abs/2612.00503v1)。

## 35 条经挑选的声明，13 名标注者

作者有意挑选了这 35 条 FEVER 声明：一部分作为预期清楚的对照，另一部分因为看起来有歧义而入选，挑选时没有按标签筛选。13 名参与者用四级量表评估了每一条声明；在 455 个可能的评分中，实际给出 452 个。

在这 452 个评分中，有 278 个（61.5%）认为声明至少略有歧义。超过半数标注者认为有歧义的声明为 35 条中的 25 条（71.4%）。标注者间一致性很低，Fleiss kappa 约为 0.1 到 0.2，取决于答案的二值化方式。

按 FEVER 标签看，13 条 SUPPORTS 声明中有 11 条被多数人认为有歧义，14 条 NEI 声明中为 9 条。论文没有为这些比较给出显著性检验。由于声明是挑选出来的，这些比例描述的是这一组声明，而不是整个 FEVER，作者自己也这样说明。

来源：Sukanya Krishna, Dorsaf Sallami, Maimuna S. Majumder, Finale Doshi-Velez, Jean-François Godbout, Reihaneh Rabbany, "Fact-Checking Evaluation Must be Ambiguity-Aware"，附录 B，表 2，[arxiv.org/abs/2612.00503v1](https://arxiv.org/abs/2612.00503v1)。

## 同一个试点，两个数字，两个总体

0.904 是二分类准确率：系统给出 0 到 1 之间的可靠性分数，高于 0.5 记为 SUPPORTS，否则记为 REFUTES，再与 FEVER 标准标签比较。只有标准标签为 SUPPORTS 或 REFUTES 的声明参与计分，因此切片中的 82 条 NEI 声明被排除在外。带弃答区间的三分类规则在全部 300 条声明上计分，结果为 0.667。

98.7% 统计的是另一件事，总体也不同：在全部 300 个输出中，按论文的指标至少出现一种失误的比例；每个输出由 LLM 评审判定，格式另用模式检查。作者报告的歧义识别失误率和证据推理失误率分别为 89.5% 和 76.7%。按论文描述的二元指标平均及四舍五入方式，前者无法由 300 个实例中的整数计数得到；实际分母或汇总方式尚不明确。我们没有复现这些结果。作者说，其中包括绝大多数标签与标准标签一致的输出，但没有给出这部分的数量。

按声明歧义分层，低、中、高三个三分位层的二分类准确率分别为 0.867、0.926 和 0.920；低层与高层比较得 p = 0.29。作者认为 FEVER 的声明可能在预训练中已为模型所熟悉，并指出 300 条声明只能检测出较大的效应。论文没有说明这个切片是如何抽取的。

来源：Sukanya Krishna, Dorsaf Sallami, Maimuna S. Majumder, Finale Doshi-Velez, Jean-François Godbout, Reihaneh Rabbany, "Fact-Checking Evaluation Must be Ambiguity-Aware"，第 5.1、5.3、7 节，附录 D，表 4，[arxiv.org/abs/2612.00503v1](https://arxiv.org/abs/2612.00503v1)。

## 与声明相矛盾的证据与没有相关证据是两种不同的结果

矛盾分数是将被 LLM 评审标为与声明矛盾的检索相关条目数，除以相关条目数加上一个极小量 epsilon（附录 C.1.3 公式 20）。300 条声明中，186 条得分为零，65 条大于零，另有 49 条没有任何条目被判定为相关；作者把这 49 条单独列为“未知”单元，而不是为其补入分数。这一分数与标签相关：它在 REFUTES 声明上的均值为 0.682，在 SUPPORTS 声明上为 0.052。按我们的解读，正分数表示有证据与声明相悖，并不一定表示各条证据彼此不一致；论文正文把这些单元称为证据内部相互矛盾。

从零矛盾到正矛盾，评审判定的系统推理内部矛盾比例从 0.16 升至 0.52，时间推理失误从 0.23 升至 0.58。这两项差异都用双比例 z 检验做了检验（p = 8.4 × 10⁻⁹ 和 1.5 × 10⁻⁷）。证据推理失误从 0.73 升至 0.82，但不显著（p = 0.18）。弃答比例从 2.7% 降到 0.0%，论文没有为此给出检验。

在“未知”单元中，弃答比例为 4.1%；三个声明层的三分类准确率分别为 0.400、0.333 和 0.375，对应 15、18 和 16 条声明。作者将正矛盾组中较低的弃答率解读为系统给出了更自信的判断，并将这一解读限定于该观察性试点；该比较并不确立因果关系。

来源：Sukanya Krishna, Dorsaf Sallami, Maimuna S. Majumder, Finale Doshi-Velez, Jean-François Godbout, Reihaneh Rabbany, "Fact-Checking Evaluation Must be Ambiguity-Aware"，第 5.4 节，附录 C.1.3 和 D，表 1、表 5、表 6，[arxiv.org/abs/2612.00503v1](https://arxiv.org/abs/2612.00503v1)。

## 我们如何解读，以及我们的状态

这篇论文没有对 Knowledge Contract 作出任何主张。一条 Knowledge Contract 声明本身已经携带其证据和适用范围；按我们的解读，论文要求评估先分别评定声明的措辞及其证据，再评判结论。

我们的状态：正在考虑中。我们没有因为这篇论文修改任何已发布的规范，上文的数字我们也一个都没有复现。

来源：Sukanya Krishna, Dorsaf Sallami, Maimuna S. Majumder, Finale Doshi-Velez, Jean-François Godbout, Reihaneh Rabbany, "Fact-Checking Evaluation Must be Ambiguity-Aware"，第 4、6 节，[arxiv.org/abs/2612.00503v1](https://arxiv.org/abs/2612.00503v1)。
