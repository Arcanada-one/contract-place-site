---
site: contract.place
section: journal
slug: skill-library-growth-routing-2026-11-27
date: 2026-11-27
lang: zh-Hans
title: "技能库增长时，相似的新技能把未改动的技能挤出了路由器的选择"
excerpt: "在一个通过加入相似、易混淆的技能把技能库扩到 731 个的基准中，只读名称和描述的大语言模型路由器在最后一个检查点上，只为 198 个查询中的 36.4% 选全了所需技能。只改写每个新技能的名称和描述后，这一比例升至 76.3%。两个数字衡量的都是技能选择，而不是任务完成。我们没有复现任何结果。"
---

一个没人改动过的技能，仍然可能不再被选中。在一个基准中，技能库从 27 个增长到 731 个，新增部分主要是与已有技能相似的技能；只读名称和描述的大语言模型路由器在最后一个检查点上，只为 198 个查询中的 36.4% 选全了所需技能。当只改写每个新加入技能的名称和描述、使其与最相近的前序技能区分开时，这一比例为 76.3%。两个数字说的是路由器选了哪些技能，而不是任务是否完成。数据来自 arXiv 2611.00544v1（2026 年 10 月 31 日），我们没有复现其中任何一个。

## FC@5 统计什么，统计哪些查询

主要指标 FC@K（K 处完全覆盖）是所需技能全部出现在路由器前 K 个选择中的查询所占比例，K 取 5。只有当每个标注的所需技能都在选出的五个之中，该查询才记为 1。标注来自基准本身，替代技能不计分。

每个检查点评估迄今已发布的全部查询（第一个检查点 40 个，最后一个 198 个），因此曲线下降同时混合了技能库变大和查询集变大两种变化。

这种增长是刻意设计得困难的。新加入的技能必须与某个所需技能相似，在模型只读名称和描述时容易混淆，并且经另一个模型判断不能替代它。当作者改为加入 679 个随机抽取的技能时，原始元数据只从 97.0% 降到 84.3%（三条随机流的平均值）。头条结果中的干扰，来自外观相似的技能。

来源：Hanrong Zhang, Minghao Liang, Jiawei Wu, Yankai Chen, Shicheng Fan, Zhiwei Liu, Enze Ma, Junwei Yuan, Tianyi Wang, Dehai Min, Kening Zheng, Xue Liu, Philip S. Yu, "Skill++: Towards Lifelong Agents via Routing-Aware Skill Refinement"，第 4.1 节，附录 B.1、B.2 和 C.3，表 A2，[arxiv.org/abs/2611.00544v1](https://arxiv.org/abs/2611.00544v1)。

## 技能没变，选择却丢了

在所需技能刚出现时路由正确的 115 个查询中，使用原始元数据时有 62 个到最后一个检查点失败。使用改写后的元数据，177 个此类查询中有 33 个失败。两组规模不同，因为各自由该方法自己早期的成功来定义。

使用原始元数据时，在最后一个检查点上，58.1% 的查询在路由器生成十个技能的候选短名单时就丢失了所需技能。作者借助模型评审，把原始元数据下 200 个缺失的所需技能（按技能计，而非按查询计）归入两种主要形式，其余归为“其他”（Others）。替换，即选中了相似的新技能而非所需技能，占 46.0%。挤占，即五个位置被其他技能占满，占 41.5%。改写后，这两项降至同样 200 个中的 6.5% 和 20.0%。描述不一致，即新技能的描述夸大或少报其正文内容，在原始元数据下造成 19 个错误，改写后为零。

来源：Hanrong Zhang, Minghao Liang, Jiawei Wu, Yankai Chen, Shicheng Fan, Zhiwei Liu, Enze Ma, Junwei Yuan, Tianyi Wang, Dehai Min, Kening Zheng, Xue Liu, Philip S. Yu, "Skill++: Towards Lifelong Agents via Routing-Aware Skill Refinement"，附录 C.1 和 C.2，图 5，表 A3，[arxiv.org/abs/2611.00544v1](https://arxiv.org/abs/2611.00544v1)。

## 正面结果能延伸多远

论文报告的是按查询的配对自助法 95% 置信区间，而不是具名的显著性检验。在最后一个检查点、使用主路由器时，改写比原始元数据高 39.9 个百分点（区间 32.3 至 47.5），比最强基线（在每个检查点都微调的检索器）高 8.4 个百分点（2.4 至 14.5）。在该路由器下，它在每个检查点都领先所有方法。换用其他四个路由器时，在那里运行的方法中它领先或并列：在第一个检查点上，有两个路由器下它与一个检索类基线持平。在最后一个检查点上，它相对原始元数据的增益在全部五个路由器上平均为 23.1 个百分点，五个区间都不包含零。

各基线的评估条件并不一致：一个改写类基线只在一个路由器下覆盖所有检查点，另外三个路由器只在最后一个检查点运行；一个已发表的聚类方法只用一个路由器，并使用自己的检索和基于全部语料编译的页面。

在另外两个基准上（分别评估 60 和 37 个查询，技能库接近 2,000 个技能，取三种加入顺序的平均值），改写最终为 30.0% 和 38.7%，原始元数据为 15.6% 和 19.8%，未报告区间。

任务完成只做过一次窄范围检查：在一个编程智能体框架中，使用第一阶段 87 个技能的技能库和 150 个查询，并用提示要求智能体先说出五个技能。FC@5 在一个模型上从 33.3% 升至 77.3%，在另一个模型上从 82.0% 升至 88.0%。隐藏测试通过率分别上升 4.0 和 0.7 个百分点。论文没有给出通过率的绝对值和区间，也没有在 731 个技能的规模上测量任务完成。

来源：Hanrong Zhang, Minghao Liang, Jiawei Wu, Yankai Chen, Shicheng Fan, Zhiwei Liu, Enze Ma, Junwei Yuan, Tianyi Wang, Dehai Min, Kening Zheng, Xue Liu, Philip S. Yu, "Skill++: Towards Lifelong Agents via Routing-Aware Skill Refinement"，附录 B.2、B.3、C.1 和 C.3，表 A1、A4、A6 和 A7，[arxiv.org/abs/2611.00544v1](https://arxiv.org/abs/2611.00544v1)。

## 我们对声明范围的解读

以下是我们的解读，作为一项提议提出。在这篇论文中，一个技能会不会被选中，取决于它的邻居，而不只取决于它自己的文本。如果一个可复用条目带有声明的适用范围和检索条件，那么它周围的库发生变化，可能会改变这些条件能否继续把它挑出来，即使条目本身未被改动。我们提议，每当有新条目加入其附近时，重新检查该条目的适用范围和检索条件。该方法的 “Does not cover” 条款，是在加入时写下的一种否定式范围。论文没有检验被选中的技能是否遵守了任何范围。

我们 11 月 19 日关于[把一项策略拆分成技能](https://arcanada.ai/en/blog/skill-split-policy-dependency-2026-11-19)的文章，讲的是另一种失效：拆分时丢失的义务，而不是技能库增长时丢失的选择。

来源：Hanrong Zhang, Minghao Liang, Jiawei Wu, Yankai Chen, Shicheng Fan, Zhiwei Liu, Enze Ma, Junwei Yuan, Tianyi Wang, Dehai Min, Kening Zheng, Xue Liu, Philip S. Yu, "Skill++: Towards Lifelong Agents via Routing-Aware Skill Refinement"，第 1 节和第 3.2 节，附录 A，[arxiv.org/abs/2611.00544v1](https://arxiv.org/abs/2611.00544v1)。

## 我们的现状

我们没有集成、实现、测试或复现 Skill++，这项工作处于搁置状态。上文所有数字都来自作者，我们没有复现任何结果。上面的提议只是解读，不是我们正在做的事。

来源：Hanrong Zhang, Minghao Liang, Jiawei Wu, Yankai Chen, Shicheng Fan, Zhiwei Liu, Enze Ma, Junwei Yuan, Tianyi Wang, Dehai Min, Kening Zheng, Xue Liu, Philip S. Yu, "Skill++: Towards Lifelong Agents via Routing-Aware Skill Refinement"，摘要和附录 C.3，[arxiv.org/abs/2611.00544v1](https://arxiv.org/abs/2611.00544v1)。
