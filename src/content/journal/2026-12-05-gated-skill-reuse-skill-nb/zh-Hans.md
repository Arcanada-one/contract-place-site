---
site: contract.place
section: journal
slug: gated-skill-reuse-skill-nb-2026-12-05
date: 2026-12-05
lang: zh-Hans
title: "自带使用条件的已存智能体技能：SKILL.nb 为每个步骤设置门控，其作者在一个网页基准上报告，以首轮成功为前提的三次重跑保持率为 91.7%"
excerpt: "SKILL.nb 是 2026 年 6 月发布于 arXiv 的论文，把网页智能体的操作流程存成笔记本，其中每个步骤带有状态门控和自然语言回退，并由证据阈值决定步骤的形式化、降级以及整个工作流的退役。作者报告，在 WebArena-Verified 上，首轮已解决的任务经三次重跑后的保持率为 91.7%；各方法的统计总体和修复路径并不相同。我们没有复现任何结果。"
---

2026 年 6 月的一篇论文描述了一种自带使用条件的可复用智能体技能。每个已存步骤都有执行前后的状态检查：前置条件不满足时，除非针对环境漂移的局部修复成功，否则该步骤停止；获准执行的步骤可以从代码回退到自然语言过程；还有累计的证据用来决定该步骤何时变成代码、何时退回、整个技能何时退役。作者报告，在含 812 个任务的 WebArena-Verified 基准上，其系统首轮解决的任务中有 91.7% 在冻结技能的三次带扰动重跑中全部再次解决。作者为 Amine El Hattami、Nicolas Chapados 和 Christopher Pal（arXiv:2606.08049v1，2026 年 6 月 6 日提交）。这篇论文并非新作，只是我们现在才读到。所有数字均出自作者；我们没有复现任何结果。

## 一个已存技能带着什么

SKILL.nb 把每个流程存为带版本的 Jupyter 笔记本。每个步骤包含局部意图、自然语言过程、可选的可执行实现，以及两个门控：前置条件和后置条件。

门控是确定性的谓词，作用于浏览器中可观察的状态和任务给定的期望值，例如 URL、表单值和页面文本。作者说明，门控从不调用基准的评估器，也不读取隐藏的成功标签。

运行时每个步骤先检查前置条件。如果不匹配归因于环境漂移且局部修复成功，才可继续执行；否则该步骤在尝试任何实现之前返回失败。获准执行后，依次尝试代码、自然语言过程、仅凭意图执行，直到其中一种通过后置条件检查。整个工作流的恢复是独立的过程（算法 1）。如果在重试预算内都不通过，这次运行记为未解决，其轨迹交给离线维护；只有离线验证接受了修复或替换之后，已存技能才会改变。

来源：Amine El Hattami, Nicolas Chapados, Christopher Pal, "SKILL.nb: Selective Formalization and Gated Execution for Durable Agent Workflows"，第 3.1、3.4 节，附录 A.5、A.6，表 5，[arxiv.org/abs/2606.08049v1](https://arxiv.org/abs/2606.08049v1)。

## 形式化、降级与退役的证据规则

退役的工作流不再参与检索，但保留下来供回滚和分析。当有足够多经过验证的执行片段支持某个步骤时，该步骤获得可执行代码。当被接受的修复次数达到阈值、且维护审查接受这一变更时，步骤的代码降级为按自然语言指引执行。退役依据的是取值在 0 到 1 之间的修复负担：每个步骤上被接受修复的 token 成本，先封顶，再对各步骤取平均。

阈值通过在历史日志上回放候选值来选取；若某候选值的估计违规率的单侧 Wilson 上界不超过 0.05 的预算，就予以保留。作者称这一性质是相对于回放而言的，并不保证在未来界面变化下仍然成立。他们还指出，门控的误通过可能放行无效的执行或修复，而且他们的基准对创建和形式化的考察比对降级和退役更充分。

来源：Amine El Hattami, Nicolas Chapados, Christopher Pal, "SKILL.nb: Selective Formalization and Gated Execution for Durable Agent Workflows"，第 3.2、3.3、5 节，附录 A.5、A.7、A.8、B.1，表 5、表 6，[arxiv.org/abs/2606.08049v1](https://arxiv.org/abs/2606.08049v1)。

## WebArena-Verified 上的百分比统计的是什么

作者在同一套评测框架中重新运行了所有方法，模型、工具权限和执行预算相同；各方法的推理强度和温度设置不同。任务是否成功由基准的评估器判定。

首轮，全部 812 个任务，每种方法都从没有已存状态开始：SKILL.nb 的任务成功率为 53.7%，次优方法 ReasoningBank 为 49.8%。这 3.9 个百分点的差距用双侧、带连续性校正的 McNemar 检验在逐任务配对结果上检验，p=0.029；论文没有说明做过其他显著性检验。

保持率。统计总体是每种方法自己在首轮解决的任务，因此各方法的总体不同；论文没有给出具体数量。每次成功背后的状态被冻结，并在改变起始 URL、改写任务模板的条件下重新执行三次。只有三次都成功且未作修改，该任务才计入：SKILL.nb 为 91.7%，ReasoningBank 为 76.2%，AWMonline 为 71.6%。这个数字以首轮成功为前提。

修复。重跑中失败的产物通过各方法自己的更新路径修复。在 2 次尝试的预算下，SKILL.nb 失败的产物中有 72.9% 恢复成功，ReasoningBank 为 63.0%，AWMonline 为 58.0%。回归率指此前通过的任务在一次被接受的更新之后转为失败的比例，为 4.2%，另两种方法按同样顺序为 15.0% 和 17.0%。它是在各方法各自的子集上测量的，即该方法此前通过且有缓存轨迹的任务。SKILL.nb 要求修复先通过晋升流程；没有对各方法施加统一的门控。作者表示，这项比较刻画的是各方法原生的更新行为，而不是条件对齐的消融实验。

来源：Amine El Hattami, Nicolas Chapados, Christopher Pal, "SKILL.nb: Selective Formalization and Gated Execution for Durable Agent Workflows"，第 4 节，附录 B，表 1、表 5、表 8、表 10，图 1，[arxiv.org/abs/2606.08049v1](https://arxiv.org/abs/2606.08049v1)。

## 版本漂移、迁移与 token 数字

GitLab。在 180 个单站点 GitLab 任务上，基于 GitLab 15.7 建立的状态被冻结，并在 16.11 和 18.9 版本的每个任务之前恢复。在 18.9 上，SKILL.nb 从零开始解决了 180 个任务中的 110 个，使用冻结状态时解决了 111 个；在 16.11 上分别为 111 个和 108 个。作者认为这与门控回退的机制相符。在 18.9 上，AWMonline 从 180 个中的 88 个降到 62 个，ReasoningBank 从 90 个降到 70 个。这项实验只涉及一个应用。

Mind2Web：只跑一轮，采用该基准自身的指标，只有点估计，没有区间和检验。在跨领域划分上（表头标注 912），SKILL.nb 的任务成功率为 1.9%，最好的对比方法为 1.6%；步骤成功率为 39.7% 对 36.6%。在跨任务划分上（表头标注 252），SKILL.nb 的任务成功率为 4.7%，低于 ReasoningBank 的 4.8%。

Token。在 WebArena-Verified 上经过五轮，SKILL.nb 每个成功任务的维护 token 用量降到其自身第 1 轮数值的 69.2%。它统计的是维护过程中 LLM 的输入和输出 token，不包括实际耗时、存储和人工审查，旁边也没有任何对比方法的数字。

来源：Amine El Hattami, Nicolas Chapados, Christopher Pal, "SKILL.nb: Selective Formalization and Gated Execution for Durable Agent Workflows"，第 3.2、4、5 节，附录 A.8、B，表 2、表 12，图 11，[arxiv.org/abs/2606.08049v1](https://arxiv.org/abs/2606.08049v1)。

## 我们怎么读，以及我们的现状

论文没有对 Knowledge Contract 作任何论断。我们的理解是：一个已存流程只在其声明的前置条件成立时才被复用，前置条件不成立且无法修复时拒绝执行该步骤，只有通过这一检查后才在各种实现之间回退，并有依据证据退役的规则，这正是知识契约所要求的形态。

搁置。我们把这篇论文当作参考；我们没有因此构建、修改或复现任何东西。

*更正，2026-12-05：此前版本让回退跟随任何门控失败。按算法 2（附录 A.6），前置条件不满足且未修复时，步骤停止。*

来源：Amine El Hattami, Nicolas Chapados, Christopher Pal, "SKILL.nb: Selective Formalization and Gated Execution for Durable Agent Workflows"，第 3、5 节，附录 A.6 和 A.8，[arxiv.org/abs/2606.08049v1](https://arxiv.org/abs/2606.08049v1)。
