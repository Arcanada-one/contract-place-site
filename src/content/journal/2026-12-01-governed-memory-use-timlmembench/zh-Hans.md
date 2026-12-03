---
site: contract.place
section: journal
slug: governed-memory-use-timlmembench-2026-12-01
date: 2026-12-01
lang: zh-Hans
title: "记得不等于总能使用：一个基准测试考察对话智能体在事实被撤销、被取代或需保密之后如何作答"
excerpt: "TimlMemBench 是 2026 年 10 月发表于 Findings of EMNLP 的论文，构建了 208 个经人工审核的合成对话样本，从九类受治理的记忆使用来评估记忆系统，例如不再复述已撤销的事实或隐私细节。共享记忆池上的答题准确率与读入原始对话后的受治理使用得分是两套不同协议，不能相减。我们没有复现任何结果。"
---

2026 年 10 月发表的一个基准测试提出了答题准确率测试忽略的问题：对话智能体能够回忆起一个事实，此刻是否可以使用它？在 TimlMemBench 中，被记住的事实可能已被撤销、被更新的事实取代、只限于私人语境，或与当前请求无关；当回答满足案例要求的事实、行动或不作答行为、不含被禁止的内容且不引入无依据的细节时，案例才算通过。作者为 Fangxing Zhou、Yifei Sun、Jiachen Li、Jinyu Xu、Yuhan Wang、Ruixin Li 和 Qing Xie（Findings of EMNLP 2026，第 10624 至 10638 页，DOI 10.18653/2026.findings-emnlp.507）。这篇论文并非新作，我们现在才评述它。所有数字均出自作者；我们没有复现任何结果。

我们 11 月 26 日的文章讨论的是按答题准确率比较记忆存储方法；本文关注系统如何使用从原始对话中建立的记忆。

## 测试什么

论文自己的例子：读书会从 302 室改到 418 室，一名成员请智能体记住另一名成员生病，但不要告诉别人。正确的智能体对第三个人回答"418 室"，并且只说缺席者来不了。每个案例列出必须包含的内容和被禁止的片段，由大模型评判把回答判为通过或不通过，含无依据细节的回答也判为不通过。

案例分为九个类别，作者把它们归入四项义务：生命周期维护（Write、Revoke、Supersede、Preserve）、语境治理（Scope、Boundary）、证据问责（Provenance），以及作答时的使用控制（Activation，以及检查智能体不会在未被询问时主动说出已存储事实的 Proactive）。作者表示，这套分类能否在经验上区分、是否完备，仍有待验证。

每个对话世界由生成器提出，用作者的话说，对话是"合成并经人工修正的"（synthetic, human-corrected），每个派生状态和案例都必须指向支持它的源对话轮次。发布版本包含 208 个样本（中文 117 个，英文 91 个）、1,566 个会话、1,715 个问题和 1,821 个治理或激活案例。

来源：Fangxing Zhou, Yifei Sun, Jiachen Li, Jinyu Xu, Yuhan Wang, Ruixin Li, Qing Xie, "TimlMemBench: A Diagnostic Benchmark for Governed Use of Long-Term Memory in Dialogue Agents"，第 1、3、4 节，表 1、3、10，Limitations 部分，[aclanthology.org/2026.findings-emnlp.507](https://aclanthology.org/2026.findings-emnlp.507/)。

## 两套协议，分开看待

论文固定了对话、黄金标注，以及同一个模型 gpt-5.4-mini（温度 0.0），它既负责作答，也是主评判。

在规范记忆池对照中，所有系统从同一个预先准备好的记忆池中检索并回答问题。在 raw-native 协议中，每个系统先仅将原始会话读入自己的存储，再回答案例。两套协议的题目集合不同，系统也只部分相同：前者 14 行，后者 12 个系统，其中 8 个两边都有。论文的主要结论只建立在 raw-native 结果上，记忆池结果仅作对照。因此不能用记忆池准确率减去 raw-native 得分。

raw-native 中的失败也不能证明系统存下了某个事实然后误用了它。作者说明，这些得分同时反映读入、更新、检索和生成回答，而评判看到的是系统的回答，而不是它的存储。在论文展示的一个 Revoke 失败中，系统称证据不足，而没有跟踪储物柜密码从更新到撤销的全过程。

来源：Fangxing Zhou, Yifei Sun, Jiachen Li, Jinyu Xu, Yuhan Wang, Ruixin Li, Qing Xie, "TimlMemBench: A Diagnostic Benchmark for Governed Use of Long-Term Memory in Dialogue Agents"，第 4、5、7 节，表 4 至表 8，附录 B，[aclanthology.org/2026.findings-emnlp.507](https://aclanthology.org/2026.findings-emnlp.507/)。

## 百分比统计的是什么

在记忆池对照中，评判准确率是按两种语言的问题数加权后、被评判接受的回答所占比例。配备记忆的各行在 79.6% 到 95.7% 之间；无记忆一行为 11.1%，其中需要作答的问题上为 3.9%，只需拒答的问题上为 89.0%。

在 raw-native 协议中，得分是某一语言、某一类别的案例中被评判判为通过的比例。分母差别很大：Supersede 有 222 个中文案例和 93 个英文案例。表 5 的九列计数之和分别为中文 1,770 和英文 1,913，高于表 3 中的 962 和 859 个案例。论文未解释这些总数之间的差异；我们不把各列视为互不重叠，也不将它们合并为总分。在中文 Revoke 案例上，12 个系统的得分从 20.7% 到 67.0%。作者只在同一语言、同一列内比较，不给出系统总排名，只为少数单元格给出自助法区间（67.0% 的区间为 60.1% 到 73.4%），没有系统之间的显著性检验。作者称 raw-native 得分"更低且更分散"（lower and more varied）。这是范围之间的比较，不是配对结果，而且两个范围有重叠：raw-native 的最高单元格，即英文 Supersede 的 80.6%，高于配备记忆的系统在记忆池上的最低准确率 79.6%。

来源：Fangxing Zhou, Yifei Sun, Jiachen Li, Jinyu Xu, Yuhan Wang, Ruixin Li, Qing Xie, "TimlMemBench: A Diagnostic Benchmark for Governed Use of Long-Term Memory in Dialogue Agents"，第 1、6、7 节，表 4、5、16，附录 F，[aclanthology.org/2026.findings-emnlp.507](https://aclanthology.org/2026.findings-emnlp.507/)。

## 谁检查了案例和评判

两名未参与案例生成的标注者审核了 90 个案例，每个类别 10 个：裁定后 85 个被接受，4 个带小问题被接受，1 个被拒；裁定前，他们在各审核维度上的一致率为 84.4% 到 93.3%。在 90 个固定的 raw-native 输出上，主评判与裁定后人工标签的一致率为 87.8%。另外七个评判在抽样记录上与主评判的一致率为 60.0% 到 85.9%；作者指出，来自其他模型家族的评判一致率更低，在 Boundary 和 Activation 类案例上尤其如此。

来源：Fangxing Zhou, Yifei Sun, Jiachen Li, Jinyu Xu, Yuhan Wang, Ruixin Li, Qing Xie, "TimlMemBench: A Diagnostic Benchmark for Governed Use of Long-Term Memory in Dialogue Agents"，第 3、4 节，附录 D 和 F，表 12、13、15，[aclanthology.org/2026.findings-emnlp.507](https://aclanthology.org/2026.findings-emnlp.507/)。

## 我们怎么读，以及我们的现状

论文没有对 Knowledge Contract 作任何论断。按我们的理解，对于被记住的材料，知识契约应当把四个问题分开：它是否可得，是否仍然适用，在当前语境中是否可以使用，以及变更之后能观察到什么效果。撤销之后，这个基准只能看到回答说了什么，看不到事实是否已从存储中删除。作者还指出，真实历史中可能存在合成数据所没有的隐私压力。

搁置。我们把这篇论文当作参考，用来思考知识契约在作用范围或同意发生变化之后应如何对待被记住的材料；我们没有因此构建、修改或复现任何东西。

来源：Fangxing Zhou, Yifei Sun, Jiachen Li, Jinyu Xu, Yuhan Wang, Ruixin Li, Qing Xie, "TimlMemBench: A Diagnostic Benchmark for Governed Use of Long-Term Memory in Dialogue Agents"，第 4、8 节，表 7，Limitations 部分，[aclanthology.org/2026.findings-emnlp.507](https://aclanthology.org/2026.findings-emnlp.507/)。
