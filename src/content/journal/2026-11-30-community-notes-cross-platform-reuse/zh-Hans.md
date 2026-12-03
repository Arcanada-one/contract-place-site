---
site: contract.place
section: journal
slug: community-notes-cross-platform-reuse-2026-11-30
date: 2026-11-30
lang: zh-Hans
title: "复用已审核的背景说明：在一个样本中，X 上获得 Helpful 社区笔记的 340 条主张里有 140 条在两周窗口内至少有一条匹配的 Bluesky 帖子，标注者认定抽样的 186 个流水线匹配中有 135 个适用"
excerpt: "论文人工标注了 11,900 个主张与帖子配对，发现在 X 上带有 Helpful 社区笔记的 340 条主张中，有 140 条在两周窗口内至少有一条匹配的 Bluesky 帖子。三阶段流水线找回了 906 个已知匹配帖子中的 635 个（这不是全流召回率的估计）；在留出时间窗口上，标注者认定抽样的 186 个预测匹配中有 135 个适用。我们没有复现任何结果。"
---

已被众包评审接受的背景说明笔记，有时可以显示在重复同一主张的另一条帖子旁边；在这项研究中，自动系统漏掉的已知匹配，大部分恰恰丢失在判断笔记是否适用这一步。Nishka Arora、Yann Issam Aouidef 和 Ashish Goel 用 X 上被评为 Helpful 的社区笔记（Community Notes）去匹配 Bluesky 上的帖子。在他们人工标注的样本中，340 条主张里有 140 条（41.2%）至少有一条匹配的 Bluesky 帖子。在另一个留出时间窗口上，两名标注者认定其流水线抽样的 186 个预测中有 135 个适用（72.6%）。数字均出自作者，来自 arXiv 2611.33546v1（2026 年 11 月 24 日）；我们没有复现任何结果。

## 被复用的对象是什么

这里复用的单位是一条简短、已经审核过的笔记，而不是一次新的事实核查。与专业事实核查不同，笔记是为某一条帖子写的，可能依赖那条帖子来说明纠正的内容，可能不引用任何来源，也不说明何时不再适用。因此问题不是新帖子是否为假，而是把笔记放在旁边能否帮助"一个理性的读者不被误导"。标注者和做判断的模型使用同一个定义。

来源：Nishka Arora, Yann Issam Aouidef, Ashish Goel, "Community Notes Across Platforms: Evaluating the Feasibility of Re-using Crowd-sourced Context Notes"，第 2、3 和 5.1 节，表 1，附录 C，[arxiv.org/abs/2611.33546v1](https://arxiv.org/abs/2611.33546v1)。

## 标注数据如何构建

作者从 1,860 个 X 帖子与笔记配对出发，帖子创建于 2026 年 5 月 25 日至 31 日，其笔记最终获得 Helpful 状态。去掉无法获取和非英语的帖子、合并重复、排除依赖原作者身份或附带媒体的笔记之后，剩下 353 个主张簇；标注时又排除了 2 条非英语主张和 11 条没有事实内容的主张，剩下 340 个。对每条主张，BM25 从 5 月 25 日至 6 月 7 日的 1,280 万条语言元数据包含英语的 Bluesky 帖子（不含回复和转发）中取前 1,000 条，再按向量相似度对这 1,000 条重排，两种排序各取前 20 条合并后得到 22 到 40 个候选。两位作者独立标注了全部 11,900 个配对，一致率为 92.82%（Cohen's κ 为 0.573），其余经共同裁定；其中 916 个配对（7.7%）被标为适用。

来源：Nishka Arora, Yann Issam Aouidef, Ashish Goel, "Community Notes Across Platforms: Evaluating the Feasibility of Re-using Crowd-sourced Context Notes"，第 3 节，表 2，[arxiv.org/abs/2611.33546v1](https://arxiv.org/abs/2611.33546v1)。

## 重复出现与时间

在 140 条重复出现的主张中，中位数主张匹配 3 条 Bluesky 帖子，最多为 31 条。对于 916 个匹配的主张与帖子配对，作者报告其中 438 个（47.8%）已有 Helpful 背景说明，478 个（52.2%）需要事后补充。流水线评估另使用 906 条已知正例帖子；论文未解释这两个计数之间的关系。对这 478 条，66.3% 在发帖一天内就有了可用笔记，中位等待 0.52 天；64.2% 从发帖到获得背景说明的时间短于原 X 帖子等到 Helpful 笔记的时间，但按中位数计，Bluesky 帖子的等待时间只比对应 X 帖子短 0.06 天（平均短 0.22 天），论文未报告显著性检验。

作者提醒，时间窗口是固定的，样本也小，因此这些数字不是总体估计。检索候选之外的帖子从未被标注。

来源：Nishka Arora, Yann Issam Aouidef, Ashish Goel, "Community Notes Across Platforms: Evaluating the Feasibility of Re-using Crowd-sourced Context Notes"，第 4 节，表 3 和表 4，[arxiv.org/abs/2611.33546v1](https://arxiv.org/abs/2611.33546v1)。

## 流水线在哪里丢失匹配

流水线先按词汇和向量相似度过滤帖子流，为每条帖子保留最相似的三条笔记，再让模型判断每条笔记是否适用。在 300 个已标注配对的平衡集上，三个模型在已知正例上的精确率与召回率各有取舍：GPT-5 Nano 为 75.6% 和 88.7%，GPT-5.6 Luna 为 87.6% 和 80.0%，GPT-5.6 Sol 为 96.0% 和 64.7%。作者选择 Sol，因为误报会把不适用的笔记贴到帖子上，所以优先考虑精确率，并指出平衡集上的精确率不能直接推到真实帖子流。

在至少有一条适用笔记的 906 条 Bluesky 帖子中，897 条通过了过滤和前三检索，Sol 为其中 635 条（70.1%）接受了适用笔记。因此大部分损失来自适用性判断，而不是检索。作者说明，若把这个找回比例当作整个 Bluesky 帖子流上的召回率，它是偏高的，因为候选池本身由类似的检索方法构建；它不是全流召回率的估计。

来源：Nishka Arora, Yann Issam Aouidef, Ashish Goel, "Community Notes Across Platforms: Evaluating the Feasibility of Re-using Crowd-sourced Context Notes"，第 5.1 至 5.3 节，表 8 和表 9，[arxiv.org/abs/2611.33546v1](https://arxiv.org/abs/2611.33546v1)。

## 留出窗口上的精确率

在与标注集不重叠的新数据上（5 月 17 日至 24 日帖子的 811 条笔记，运行于 5 月 22 日和 23 日的 1,778,235 条 Bluesky 帖子），作者抽取了 200 个预测匹配。去掉 14 个非英语配对后，两名标注者经裁定认定 186 个中有 135 个适用，配对层面的精确率为 72.6%，95% Wilson 区间为 65.8% 至 78.5%，范围限于该窗口内的英语预测匹配；裁定前两名标注者的一致率为 74.2%（Cohen's κ 为 0.297）。按 2026 年 9 月价格估算，模型调用成本为每百万条输入帖子 151.28 美元，几乎全部花在最后一步；不含托管和存储费用。

来源：Nishka Arora, Yann Issam Aouidef, Ashish Goel, "Community Notes Across Platforms: Evaluating the Feasibility of Re-using Crowd-sourced Context Notes"，第 5.3 节和第 5.4 节，表 10，[arxiv.org/abs/2611.33546v1](https://arxiv.org/abs/2611.33546v1)。

## 失败模式，以及我们的状态

一个例子中，模型把笔记里点名的人物套到了一条并未说明所指何人的新帖子上。另一个例子中，关于当前测量值的笔记可能被匹配到关于预报的帖子。此外，情况变化时笔记不会更新；作者建议估计笔记的有效期限，在复用前对照来源重新核验，并移除过时笔记。论文没有检验这些建议。

论文没有对 Knowledge Contract 做任何主张。它是一个有测量的案例：已审核的知识条目被拿到其审核语境之外复用时，原始 Helpful 评级是针对原语境的证据，并不证明它适用于新帖子；每次复用都需要单独判断适用性；在这项研究中，被漏掉的已知匹配大部分正是在这一判断上丢失的，而不是在检索上。

未集成，未实现，未测试，未复现任何结果。作为参考资料搁置。以上所有数字均出自作者。

来源：Nishka Arora, Yann Issam Aouidef, Ashish Goel, "Community Notes Across Platforms: Evaluating the Feasibility of Re-using Crowd-sourced Context Notes"，摘要以及第 6 节和第 8 节，[arxiv.org/abs/2611.33546v1](https://arxiv.org/abs/2611.33546v1)。
