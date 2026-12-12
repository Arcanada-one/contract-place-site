---
site: contract.place
section: journal
slug: skill-adherence-reward-diagnostic-2026-12-12
date: 2026-12-12
lang: zh-Hans
title: "奖励智能体遵循技能，以及遵循在哪里会误导人"
excerpt: "Huang 等人把技能遵循分数加入强化学习奖励，报告的成功率高于使用相同技能、只用结果奖励的训练。他们自己的附录里有一次完全遵循却失败的运行和一次低遵循却成功的运行，因此我们的评估计划只允许把遵循度作为诊断，放在独立结果旁边。"
---

Jianxin Huang 及六位合著者为智能体遵循所给技能的程度打分，把这个分数加入训练奖励，并报告其成功率高于使用相同技能、只用结果奖励的训练。同一篇论文也记录了一次完全遵循却失败的运行和一次低遵循却成功的运行。下文所有数字均来自作者本人；我们没有运行或复现任何实验。

## 奖励遵循

Jianxin Huang、Fengyuan Lu、Weinong Wang、Haotian Xu、Jingyi Peng、Takashi Isobe 和 Qi Fan 把 Skill Adherence 定义为 0 到 1 之间的分数：一个拿不到任务结果标签的 LLM 评分器，按照从所给技能推导出的评分细则（rubric）给轨迹打分，各项细则得分再加权平均。技能和评分细则先在从训练集中抽取的试验任务上经多智能体流程精炼，然后固定。GRPO 训练按 1:5 的比例合并遵循奖励与结果奖励。

与使用相同精炼技能、只用结果奖励的 GRPO 相比，Qwen2.5-7B-Instruct 在 ALFWorld 上的成功率从 87.5% 升至 95.3%；在 ALFWorld 上，该方法达到相同成功率平均少用 44.3% 的训练步数。这里的成功指基准环境判定的任务完成，在从官方留出评估集中抽取的 128 个任务上测得；每个数字都取自 150 个训练步内成功率最高的检查点，也就是说，用来挑选检查点的评估同时就是报告的评估。在视觉基准 EB-ALFRED 上，ERA-3B 的选定检查点从 76.7% 升至 83.3%。在 Appendix B.1 中，检查点在 30 个验证任务上挑选，再在 100 个独立的测试任务上运行；在那里成功率从 42.0% 升至 51.0%。我们没有在论文中找到这些比较的随机种子或显著性检验。

来源：Jianxin Huang, Fengyuan Lu, Weinong Wang, Haotian Xu, Jingyi Peng, Takashi Isobe and Qi Fan, "From Refined Skills to Better Agents: Rewarding Skill Adherence", arXiv:2612.08883v1, Sections 3.1 to 4.5, Tables 1, 4 and 13, Appendix B.1, [arxiv.org/abs/2612.08883v1](https://arxiv.org/abs/2612.08883v1)。

## 遵循度在哪里误导人

论文也展示了自己这个分数的局限。在 2,404 条公开的 SkillsBench 轨迹（84 个任务、六个模型）上，由 DeepSeek-V4-Pro 在没有结果标签的情况下评分，成败由基准自身的检查判定：56.0% 的失败轨迹遵循度高（0.6 及以上），19.8% 的成功轨迹遵循度低。

在 Appendix A.2 中，一次 Claude Opus 4.5 运行的遵循度为 100.0%，却仍未通过基准的匿名化检查；作者指出，技能规定的验证检查的是文档是否完整保留，并未充分测试匿名化。在 Appendix A.1 中，一次 Claude Sonnet 4.5 运行在遵循度只有 36.8% 的情况下正确找出了全部三条伪造的参考文献；作者认为，正确答案掩盖了智能体验证流程的薄弱之处，部分规定步骤也可能超出了该任务的需要。

在 Section 4.6 中，在 WebShop 上用 Qwen3-4B-Instruct，两种更重的遵循权重（1:3 和 1:2）得到的遵循度都高于 1:5（按 0 到 100 计分，70.6 和 69.4 对 68.9），成功率却更低（78.9% 和 72.7% 对 82.0%）。作者的结论是结果奖励仍然必不可少。

来源：Jianxin Huang, Fengyuan Lu, Weinong Wang, Haotian Xu, Jingyi Peng, Takashi Isobe and Qi Fan, "From Refined Skills to Better Agents: Rewarding Skill Adherence", arXiv:2612.08883v1, Section 4.6, Appendix A, [arxiv.org/abs/2612.08883v1](https://arxiv.org/abs/2612.08883v1)。

## 此前的工作：检索到技能不等于用上了它

遵循度回答的是我们之前讨论过的那个问题的后半部分：检索到的技能是否改变了它所服务的那道任务的结果？Seonghyeon Cho 和 Chanjun Park 区分了两种度量。总体检索增益（aggregate retrieval lift）比较启用技能的运行在检索返回了技能的任务上的准确率与它在其余任务上的准确率，这两组任务由智能体自己划分。检索触发效应（RAE）则在返回了技能的同一批任务上，比较启用技能与禁用技能的两次运行，提示、随机种子和解码设置保持不变；正确与否由 EvalPlus 测试判定。在一份 80 题的 MBPP+ 样本上，Gemini-2.5-Flash-lite 的总体增益为 +6.2 个百分点，RAE 却是 −15.6。我们在 12 月 2 日已在 arcanada.ai 上介绍过这篇论文：[检索到了技能，任务做得更好了吗？](https://arcanada.ai/zh-Hans/blog/skill-retrieval-actual-effect-2026-12-02/)

来源：Seonghyeon Cho and Chanjun Park, "Skill Following: Evaluating Actual Skill Use in Retrieval-Enabled LLM Agents", Findings of EMNLP 2026（预印本 arXiv:2609.00549v1）, Sections 3 to 5.1, Table 3, Appendix L, [aclanthology.org/2026.findings-emnlp.244](https://aclanthology.org/2026.findings-emnlp.244/)。

## 我们改了什么

Knowledge Contract 的立场是：知识的复用必须有证据，而不能靠假定。“技能被检索到了”和“技能被遵循了”单独都不构成这样的证据：检索可能恰好伴随它所触及任务上的损害，而完全遵循技能的运行也可能忠实地执行一个不充分的流程。

我们在现有的技能评估计划中增加了评估字段。凡是包含检索步骤的比较，这些字段要求把总体配对效应和检索触发效应并列报告，绝不单独报告后者，并附上任务级别的有益转变和有害转变。计划还规定记录一个 0 到 1 的技能遵循分数，或标为未测量，只作为诊断，放在独立结果旁边，绝不用作门槛、准入信号或奖励；我们的分数是一次运行完成的规定步骤所占比例，比 Huang 等人的加权评分细则更简单。这些字段目前不适用，因为我们当前的评估工具没有检索分支；在出现这样的分支后它们是否成为强制要求，目前正在审议中。两项工作的结果均为作者自报。

来源：Jianxin Huang, Fengyuan Lu, Weinong Wang, Haotian Xu, Jingyi Peng, Takashi Isobe and Qi Fan, "From Refined Skills to Better Agents: Rewarding Skill Adherence", [arxiv.org/abs/2612.08883v1](https://arxiv.org/abs/2612.08883v1)；Seonghyeon Cho and Chanjun Park, "Skill Following: Evaluating Actual Skill Use in Retrieval-Enabled LLM Agents", [aclanthology.org/2026.findings-emnlp.244](https://aclanthology.org/2026.findings-emnlp.244/)。
