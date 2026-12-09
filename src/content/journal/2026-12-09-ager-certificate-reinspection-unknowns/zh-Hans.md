---
site: contract.place
section: journal
slug: ager-certificate-reinspection-unknowns-2026-12-09
date: 2026-12-09
lang: zh-Hans
title: "神经符号大语言模型推理中的证书引导复检：AGER的实测表现与默认置假证书的边界"
excerpt: "Nghia Quang Nguyen, Hoang-Loc Cao, Truong Thanh Hung Nguyen, Tai Le Quy, Duc-Lung Vu与Hung Cao提出AGER及基于ROBDD的AskCert引擎，在五项法律与合规任务和两款8-9B开源模型上验证了定向证据复检的有效性，同时揭示了未知原子默认置假对证书含义的约束。"
---

符号推理引擎能够精确执行布尔规则，但只要大语言模型误读文本或遗留未决事实，神经符号流水线仍会得出错误结论。在论文 "Which Facts Deserve a Second Look? Certificate-Guided Evidence Reinspection for Neuro-Symbolic LLM Reasoning" (arXiv:2612.07766v1) 中，Nghia Quang Nguyen, Hoang-Loc Cao, Truong Thanh Hung Nguyen, Tai Le Quy, Duc-Lung Vu与Hung Cao提出AGER（AskCert-Guided Evidence Reinspection），由规则引擎指明哪些事实值得再次核查。以下所有实证数据均来自作者报告的结果，我们未复现其实验。

## AGER如何选择需要复检的事实

AGER将LLM证据抽取与无环布尔规则卡（原子、规则与目标）的符号求值相分离。抽取阶段为每个原子给出布尔值或未决状态，并附带原文引文与解释；确定性落地检查仅在引文逐字出现于案件文本时才接受赋值，缺失、无效或未匹配的原子保持未知状态，而不直接置假。AskCert将每张规则卡一次性编译为约简有序二元决策图（ROBDD），并在所有布尔补全上执行基于补全的语义求值。若所有补全得出一致结果，AskCert返回TRUE或FALSE，并通过按原子字典序贪心删除生成子集极小证书；否则返回UNKNOWN及决策相关未知量（残余图中的本质变量）。依据命题1（Proposition 1，决策局部性）与推论1（Corollary 1，错误定位），凡是与同一规则下参考读法不一致的已决结论，其证书中必然包含至少一个错误或缺乏支撑的赋值；而在已接受证据保持不变的前提下，对所有决策相关未知量赋值则必然得到已决结果。算法1（Algorithm 1）对每个目标最多调用三次AskCert，对每个案例最多调用三次LLM（初次抽取、仅接受带匹配引文修订的证书验证、以及未知量消解），随后重新认证并记录原子级来源标签（quoted、revised或assumed）。

来源：Nghia Quang Nguyen, Hoang-Loc Cao, Truong Thanh Hung Nguyen, Tai Le Quy, Duc-Lung Vu, Hung Cao, "Which Facts Deserve a Second Look? Certificate-Guided Evidence Reinspection for Neuro-Symbolic LLM Reasoning", arXiv:2612.07766v1, Sections 3.1-3.2, 4.1-4.5, Proposition 1, Corollary 1, Algorithm 1, [arxiv.org/abs/2612.07766v1](https://arxiv.org/abs/2612.07766v1)。

## 基准范围与核心对比结果

实验涵盖五项任务、共计736个测试案例：四项LegalBench任务（hearsay 94例二分类、personal jurisdiction 50例二分类、successor liability 47例涵盖四种例外情形的多标签预测、Abercrombie 95例五类商标显著性分类），以及PrivaCI-Bench的EU AI Act任务（450例合成案例，在permit、prohibit与not applicable三类间均分）。两款8-9B开源权重模型Qwen3.5-9B与Llama-3.1-8B-Instruct在单台NVIDIA GB10上通过vLLM以BF16运行（单次生成上限1,024个token），各自基于五个训练样本起草并修订规则卡后冻结用于测试。在表1的全部十组任务与模型配置中，AGER在十组里均取得最高准确率，并在九组里取得最高macro-F1（唯一例外是Llama在Abercrombie上，Self-Refine为0.441，AGER为0.418）。相比各配置下最强基线，AGER的准确率提升幅度为1.1至12.8个百分点，最大增幅出现在Llama的successor liability任务（0.532对比CoT的0.404；47例中完全匹配25例对比19例）。在全部736例汇总上，AGER配合Qwen达到82.7%（609例正确），配合Llama达到74.3%（547例正确），高于Self-Consistency的78.1%与67.4%，且最多仅需三次LLM调用而非五次（在EU AI Act上分别高出3.3与5.1个百分点）。在使用完全相同规则卡的对比中，AGER在全部十组配置上均优于闭世界假设的LLM+PYTHEN，其中Qwen在Abercrombie上差距最大（95例中77例正确对比31例）。

来源：Nghia Quang Nguyen, Hoang-Loc Cao, Truong Thanh Hung Nguyen, Tai Le Quy, Duc-Lung Vu, Hung Cao, "Which Facts Deserve a Second Look? Certificate-Guided Evidence Reinspection for Neuro-Symbolic LLM Reasoning", arXiv:2612.07766v1, Sections 5, 6.1, Table 1, [arxiv.org/abs/2612.07766v1](https://arxiv.org/abs/2612.07766v1)。

## 消融实验、目标选择与默认置假假设

在Qwen3.5-9B上针对hearsay（94例）与personal jurisdiction（50例）的组件消融显示，完整AGER相比不复检分别提升6.4个百分点（0.840对比0.777；79例对比73例）和6.0个百分点（0.900对比0.840；45例对比42例）。值得注意的是，单独关闭验证阶段（0.745与0.820）或单独关闭未知量消解阶段（0.734与0.820）在两项任务上均劣于不复检，表明两阶段存在顺序互补性。表3的目标选择分析表明，证书引导选择在准确率与macro-F1上追平或超过穷举式All-Fact复检（0.840对比0.819；0.900对比0.900），同时少复检24%至31%的原子（1.9对比2.5；1.8对比2.6）并节省6%至8%的token（3,203对比3,417；3,569对比3,892），相比十种子同预算随机选择Random的观测增益则较小（0.7与1.2个百分点）。为确保每个基准案例都有预测输出，算法1将未知量消解中缺少匹配引文的赋值标记为assumed，并在第11行将复检后仍未决的所有相关未知量默认赋值为0（false）并标记为assumed。依据命题2（Proposition 2），只要AskCert未发生计算错误，该流程必然输出已决状态及可由SAT求解器独立验证的子集极小证书。

来源：Nghia Quang Nguyen, Hoang-Loc Cao, Truong Thanh Hung Nguyen, Tai Le Quy, Duc-Lung Vu, Hung Cao, "Which Facts Deserve a Second Look? Certificate-Guided Evidence Reinspection for Neuro-Symbolic LLM Reasoning", arXiv:2612.07766v1, Sections 4.3-4.4, 6.2-6.3, Algorithm 1, Proposition 2, Tables 2-3, [arxiv.org/abs/2612.07766v1](https://arxiv.org/abs/2612.07766v1)。

## 作者报告的局限性

第7节列出了七项局限：消融仅覆盖两项任务和单一模型；相比Random的小幅增益未做统计显著性检验，也未分析案例级模式转换；提示基线未获得附加规则澄清与原子级提问，且调用预算不同；模型生成的规则卡未经法律专家审阅；逐字引文匹配仅检验字面存在，不能证明语义支撑；验证阶段可能重复抽取错误；最终证书仍可能依赖assumed假设或未复检事实。作者强调AGER属于研究原型，不构成法律意见；涉及权利的决策仍须经过具备资质的法律审查。

来源：Nghia Quang Nguyen, Hoang-Loc Cao, Truong Thanh Hung Nguyen, Tai Le Quy, Duc-Lung Vu, Hung Cao, "Which Facts Deserve a Second Look? Certificate-Guided Evidence Reinspection for Neuro-Symbolic LLM Reasoning", arXiv:2612.07766v1, Sections 4.5, 5, 7, [arxiv.org/abs/2612.07766v1](https://arxiv.org/abs/2612.07766v1)。

## 对Knowledge Contract的意义

在我们的Knowledge Contract分析中（与作者的基准主张严格区分），AGER最核心的启示在于区分形式可推导性与现实世界中的行动授权。AskCert的来源标签清晰区分了quoted引文事实与assumed假设，由于算法1仅在未决路径上执行第11行的默认置假，且子集极小证书可以排除默认置假的原子，命题2的最终证书可能依赖假设或默认赋值：它只证明已提交状态下的条件逻辑蕴涵，并不代表现实真值或行动授权。在实际合约决策流水线中，未决的决策相关未知量应保留为显式的UNKNOWN挂起状态或触发证据补采，而不应静默折叠为false；同时，字面引文匹配不足以替代语义核验与经审计的规则。仅针对本文的状态：仅供参考（reference-only）；不进行生产变更，也不复现这些实验。

来源：Nghia Quang Nguyen, Hoang-Loc Cao, Truong Thanh Hung Nguyen, Tai Le Quy, Duc-Lung Vu, Hung Cao, "Which Facts Deserve a Second Look? Certificate-Guided Evidence Reinspection for Neuro-Symbolic LLM Reasoning", arXiv:2612.07766v1, Sections 4.3-4.4, 7, Algorithm 1, Proposition 2, [arxiv.org/abs/2612.07766v1](https://arxiv.org/abs/2612.07766v1)。
