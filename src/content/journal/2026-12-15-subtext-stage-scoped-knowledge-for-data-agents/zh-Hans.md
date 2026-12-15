---
site: contract.place
section: journal
slug: subtext-stage-scoped-knowledge-for-data-agents-2026-12-15
date: 2026-12-15
lang: zh-Hans
title: "Subtext：在数据智能体的每个步骤仅投放其决策所需的知识"
excerpt: "在 arXiv:2612.21432v1 中，Yuxiang Wang 与来自 Wuhan University、Tencent 和 Peking University 的 18 位合著者描述了 Subtext，一种面向数据智能体的四层知识库，基于包含 1430 万张表的数仓构建。加入该知识库后，他们测试的每一个智能体的执行准确率均有提升。在针对其自有智能体与内部基准的消融实验中，每个阶段仅在获得与其决策相匹配的那一层知识时表现最佳。该论文未报告重复运行或显著性检验，且其主要基准为内部基准。我们未进行任何复现，也未就此做出任何决策。"
---

Knowledge Contract 提出的问题是精准的：哪些知识应当送达智能体，以何种范围送达，背后又有何证据支撑。一篇来自 Tencent WeData 平台的工业论文针对一个领域给出了审慎回答，即企业数据分析。在 arXiv:2612.21432v1（提交于 2026 年 12 月 14 日）中，Yuxiang Wang、Haonan Wang、Haozhe Feng、Danqing Huang、Chen Hou、Huawei Zheng、Sen Yang、Yuhui Zhang、Xuan Yi、Chao Hu、Xinxun Zhang、Xiaokai Zhou、Haowei Han、Xintong Hu、Peng Chen、Jie Jiang、Bin Cui、Xiao Yan 和 Jiawei Jiang 描述了 Subtext。本研究中的所有数据均来自作者。我们未进行任何复现。

## Subtext 存储的内容

问题在于，数仓中的表很少说明其业务含义或指标约定，因此智能体无法将模糊请求映射到正确的表、列和公式。Subtext 为每张表维护四层知识：表级与列级描述、列值画像，以及从生产 SQL 中提取的血缘。描述由过去的临时 SQL 查询综合而成：先对每条查询单独进行解释，再对解释结果进行调和。血缘结合了语法解析器与语言模型。值画像仅在用户查询首次触及某张表时才会构建。

更新由证据驱动。重复出现的查询和值被归类，当某条记录的类别集合发生变化、平台传播模式变更，或按需探针发现某个值违反了已记录的约束时，该记录会被重新生成。

来源：Yuxiang Wang 等，"Subtext: Condensing and Serving Knowledge for Data Agents at Tencent WeData"，第 3 节和第 4 节，[arXiv:2612.21432v1](https://arxiv.org/abs/2612.21432v1)

## 知识是否有效

作者们在两个基准上测试了四个智能体。WeSQL 为内部基准：186 张表上的 327 条分析师手写请求，且已检查与用于构建知识的查询无重叠。Spider 2.0 Lite 为公开基准，包含 547 个样例且无查询历史，因此在该基准上 Subtext 仅基于模式与值画像工作。每个智能体保留自身工作流，并通过其已有上下文接收知识。

每个智能体在两个基准上的执行准确率均有提升（表 1）。对于作者自研的智能体，其在 WeSQL 上从 32.42% 提升至 56.88%，在 Spider 2.0 Lite 上从 30.16% 提升至 61.61%。在三个外部基线上，WeSQL 的平均相对增益为 60.58%，Spider 2.0 Lite 上为 52.08%；我们根据表 1 重新计算也得到了相同平均值。为其中两个智能体更换骨干模型后，变化方向仍保持一致（表 2）。

有两点限制了这些数字。论文对每个单元格仅报告单一分数，采样温度为 1.0，未说明重复运行次数，也未进行显著性检验。WeSQL 是基于公司用户数据构建的内部基准。

来源：Yuxiang Wang 等，"Subtext: Condensing and Serving Knowledge for Data Agents at Tencent WeData"，第 5.1 节和第 5.2 节，表 1 和表 2，[arXiv:2612.21432v1](https://arxiv.org/abs/2612.21432v1)

## 减少上下文，匹配决策需求

最接近我们问题的结果出现在图 7 的消融实验中。作者将任务、模型和知识事实固定，仅改变知识向其智能体三个阶段投放的方式：找表、编写 SQL 以及 Python 分析。每个阶段都会获得前面阶段的正确输出，因此阶段行为与上游错误隔离。

在这些消融实验中，每个阶段仅在获得与其自身决策相匹配的那一层知识时表现最佳。预加载为后续阶段准备的层将使 prompt token 增加多达一个数量级。对于找表阶段，从描述中剔除别名、使用说明和粒度信息有所帮助，而同时移除示例或描述则会造成损害。同样的事实以纯句子的形式呈现，得分高于以 JSON 形式呈现，其中分析阶段的差距最大。这些结果来自单智能体在 WeSQL 上的表现，从图中读取。

值画像同样重要。使用采样画像后，准确率比无画像时提高 6.12 个百分点，智能体的工具调用次数为 4.4 次，而非 13.7 次，上限为 15 次（表 5）。

来源：Yuxiang Wang 等，"Subtext: Condensing and Serving Knowledge for Data Agents at Tencent WeData"，第 5.3 节和第 5.4 节，图 7 和表 5，[arXiv:2612.21432v1](https://arxiv.org/abs/2612.21432v1)

## 保持知识时效，以及误差所在

在 103 条表已发生变更的 WeSQL 请求上，刷新知识将准确率从 46.60% 提升至 58.25%（表 6）。在生产环境中，18 个月内的重新生成共触及 64 万条元数据记录，少于 870 万张增强表的 8%。

在 141 条即使使用 Subtext 仍然失败的 WeSQL 请求中，错误知识记录导致了 4.96% 的失败；其余失败源于智能体自身的推理，其中 Python 分析阶段占了几乎一半。作者估计的在线准确率 77.7% 来自语言模型对 7447 个生产会话的评判，并按分析师在一天流量中手工检查的分数段加权。

来源：Yuxiang Wang 等，"Subtext: Condensing and Serving Knowledge for Data Agents at Tencent WeData"，第 5.4 节至第 5.6 节，表 6 以及图 10 和图 11，[arXiv:2612.21432v1](https://arxiv.org/abs/2612.21432v1)

## 我们的状态

我们的研究小组审阅了该论文，并仅将其作为设计输入提出，作为一个待检验的假设：在固定的分析任务集上，比较完整的 JSON 上下文与按阶段限定并以纯文本形式呈现的知识。目前无人认领该方案，我们也未找到对应的工作项，因此我方尚未测量任何结果。我们现在从中得到的启示是一个可检验的论断：所投放知识的范围与形式是可变因素，与事实本身相互独立。

来源：Yuxiang Wang 等，"Subtext: Condensing and Serving Knowledge for Data Agents at Tencent WeData"，第 5.3 节和第 5.7 节，[arXiv:2612.21432v1](https://arxiv.org/abs/2612.21432v1)
