---
site: contract.place
section: journal
slug: reference-pool-intervals-llm-judges-2026-12-10
date: 2026-12-10
lang: zh-Hans
title: "超越查询重采样：基于参考池的LLM相关性评判系统差异区间"
excerpt: "Tengfei Shao构建参考池区间，在TREC DL 2023、2020与2019上重采样查询并从同池或单独的参考池抽取LLM评判者，以更大半宽换取比固定评判者查询区间更高的池级系统差异覆盖率。"
---

检索置信区间通常只重采样查询而固定LLM评判者，仅衡量面板内精度。在论文 "Beyond Query Resampling: Reference-Pool Intervals for System Differences under LLM Relevance Judgments" (arXiv:2612.07802v1，提交于2026年12月4日) 中，Tengfei Shao将评判面板视为抽样维度，在三个TREC Deep Learning集合上评估参考池区间。下文所有数值均来自作者报告的分析；Arcanada与Knowledge Contract未复现这些实验。

## 固定评判者区间为何漏掉面板不确定性

在TREC DL 2023的LLMJudge主池中，七支团队的33个LLM运行按0-3分标注25个查询的4,420对样本（剔除4,423对中3个越界样本），评测25个公开系统。评判者宽严差异显著：0分占比23%至76%，均分0.31至1.46，宽松度方差0.139（NormasTCU四名人类评判者为0.012）。在预定义检验中，两组不相交单评判者面板（528对）排序25个系统的中位Kendall's tau为0.75（表4为0.753；5%至95%分位0.25至0.87），98%低于0.90；k = 8时（1,000对面板）中位tau升至0.89，仍有60%低于0.90，中位top-10 tau从0.42升至0.62。在300对系统中，任一不相交单评判者面板显著的系统对（带Holm校正的配对t检验；528对中525对有定义）里，双方同向显著的中位比例仅为0.33（k = 8时0.83），且Holm校正下无反转。在nDCG@10方差分解中，系统与评判者交互项占总方差0.68%，但查询（27.42%）和评判者（18.69%）主效应在相对比较中抵消，使其在单评判者、25个查询的相对误差中占44.6%（事后），描述性对照下Bodoff（2008）TREC-4人类二值MAP设计为2.7%。增加评判者将面板与33评判者池的tau从0.84提至0.93，而与人类qrels的tau停留在0.73至0.76（池与人类tau为0.753）。

来源：Tengfei Shao, "Beyond Query Resampling: Reference-Pool Intervals for System Differences under LLM Relevance Judgments", arXiv:2612.07802v1, Sections 1, 4.1-4.2, 5.1-5.3, 6.1, Tables 2-4, Figure 2, [arxiv.org/abs/2612.07802v1](https://arxiv.org/abs/2612.07802v1)。

## 参考池区间与跨团队、跨模型家族覆盖表现

公式（2）以测试面板估计为中心构建名义95%区间，执行1,000次自助法重复，有放回重采样查询并从标注相同样本的参考池中有放回抽取k名评判者，目标为T1（全池评判者与全查询的系统差异）。在DL2023同池预定义检验中（无放回抽10至25个查询，k = 1），固定评判者查询区间覆盖T1的比例为0.84至0.89（10查询0.844，半宽0.082），参考池区间为0.98至0.99（0.978，半宽0.127）。在DL2023事后团队二分中（62个有向划分，无放回10查询，k = 1至5），覆盖率为0.952至0.963（参考池）、0.941（平方和拓宽查询）与0.867至0.924（查询）。改为有放回10查询消除有限总体抬升后，覆盖率为0.907至0.941（参考池，半宽0.127至0.087）、0.887至0.903（拓宽查询，0.109至0.082）与0.805至0.861（查询，0.086至0.077）。在TREC DL 2020（54查询，59运行）与DL 2019（43查询，37运行）的事后外部复现中（四家族8名评判者，统一UMBRELA提示），跨家族无放回10查询划分（k = 1, 2）下，参考池区间覆盖率为0.916至0.943（最低划分0.875），拓宽查询为0.902至0.929，查询区间为0.874至0.892。所有无放回跨团队与跨家族划分的等权均值为0.92至0.97，在表5每个10查询单元中均以更大半宽换取更高覆盖率。

来源：Tengfei Shao, "Beyond Query Resampling: Reference-Pool Intervals for System Differences under LLM Relevance Judgments", arXiv:2612.07802v1, Abstract, Sections 4.6, 5.3, 6.2, Equation 2, Tables 4-5, Figure 3, [arxiv.org/abs/2612.07802v1](https://arxiv.org/abs/2612.07802v1)。

## 标签信度区间与宽松度机制

在标签信度ICC(C,k)上，固定评判者区间按1/sqrt(n)收缩，在大样本上严重漏覆池真值。在DL2023全部4,420对样本上，McGraw-Wong F型区间对33评判者固定池ICC(C,2)（0.719；两评判者面板ICC估计间的标准差为0.153）的覆盖率仅为0.123（预定义），在DL2020与DL2019为0.071（事后）。按公式（3）加入1.96倍参考池面板间标准差的平方和余量后，DL2023团队二分事后覆盖率在k = 2、3、5时升至0.869、0.817与0.738，DL2020与DL2019家族二分在k = 2时升至0.889。在16个开放权重评判者、600对样本的预定义研究中（非因果分解），相对于自身边际重标定（O），等边际重标定（Q）在8名新增评判者上得到 M_k = (V_O - V_Q) / V_O 在k = 2时为0.367（约37%；95% CI 0.133至0.537）、k = 3时为0.274（27%；-0.005至0.482；自助法以评判者与全样本标签为条件），系统级配对方差差异包含0（事后），面板特异性依然存在。

来源：Tengfei Shao, "Beyond Query Resampling: Reference-Pool Intervals for System Differences under LLM Relevance Judgments", arXiv:2612.07802v1, Sections 4.3, 5.4-5.5, 6.3-6.4, Equation 3, Table 4, Figures 4-6, [arxiv.org/abs/2612.07802v1](https://arxiv.org/abs/2612.07802v1)。

## 作者报告的局限

第7.2至7.3节指出六项关键局限。第一，33个LLMJudge运行是25查询上的有限非概率池，七支团队中六支使用Llama-3-Instruct 8B，团队划分仍共享底座模型；DL2020与DL2019分离了模型家族，但池规模小（4或6名参考评判者，k = 1或2）。第二，所有跨团队、跨家族及三区间对比均为事后分析，无通过线也无95%校准声明；DL2023有放回团队二分中，300对系统有2至77对覆盖率低于0.90（最低0.856至0.887）。第三，DL2020与DL2019在模型池、单一提示、官方运行、查询数与前十位计分支持上均异于DL2023，无法将更高的单评判者tau（0.933与0.907对比0.753）归因于单一因素；Bodoff（2008）同样跨越多重设计差异。第四，覆盖率针对当前集合查询而非新查询总体，参考池区间也不消除全池共享偏差（如LLM评判者偏好LLM重排器）。第五，开放权重评判者研究中9,600个单元有361个回退至第七token（均在8名新增评判者中）；剔除受影响样本后余310对，新增评判者方差缩减降至0.10与0.18（区间含0），但所有变体的残余面板方差占比均不低于0.317。第六，预算对比未计入参考评判者前期标注成本（DL2023每名4,420次调用）。

来源：Tengfei Shao, "Beyond Query Resampling: Reference-Pool Intervals for System Differences under LLM Relevance Judgments", arXiv:2612.07802v1, Sections 5.6, 6.2, 7.2-7.3, Table 4, [arxiv.org/abs/2612.07802v1](https://arxiv.org/abs/2612.07802v1)。

## 对Knowledge Contract的意义

在我们的Knowledge Contract分析中（与作者主张严格区分），依赖LLM评判者的评测合约不能将固定评判者区间视为独立于面板的优劣证据：查询重采样仅约束该评判者的查询噪声。第7.2节的R1至R8实践（声明面板、报告方差分量与不相交面板一致性、发布逐评判者标签）使评判不确定性可审计。面板间稳定性也区别于人类效度，无法捕获全池共享偏差。仅针对本文的状态：仅供参考（reference-only）；Arcanada与Knowledge Contract未复现这些实验，也未进行生产变更。

来源：Tengfei Shao, "Beyond Query Resampling: Reference-Pool Intervals for System Differences under LLM Relevance Judgments", arXiv:2612.07802v1, Sections 1, 7.1-7.3, 8, [arxiv.org/abs/2612.07802v1](https://arxiv.org/abs/2612.07802v1)。
