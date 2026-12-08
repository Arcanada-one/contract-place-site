---
site: contract.place
section: journal
slug: skilltide-cause-attribution-2026-12-07
date: 2026-12-07
lang: zh-Hans
title: "SkillTide：在1,277名月活用户的生产部署中，为何40.3%的已解决智能体问题位于技能层之外"
excerpt: "在腾讯机器学习平台为期六个月、服务1,277名月活跃用户的部署中，SkillTide在最近三个月内将技能相关缺陷任务占比从15.29%降至3.05%，并将40.3%的已解决问题分流给工程团队而非修改技能文件。本文梳理作者报告的数据、小样本局限与未计入的流水线成本，并明确我们当前保持观望状态。"
---

## 生产问题与技能层之外的40.3%

2026年12月2日发布的预印本论文《SkillTide: Managing the Tencent Machine Learning Platform Agent with Evolving Skills》（arXiv:2612.04441v1，CC BY 4.0许可）由 Xiaokai Zhou、Qihang He、Keyao Ding、Zhongtao He、Yiwu Ren、Xirui Li、Yang Li、Peng Chen、James Cheng、Xiao Yan 和 Jiawei Jiang 共同撰写，报告了腾讯内部机器学习平台上大语言模型智能体六个月的生产运行情况（其中SkillTide运行五个月）。该平台管理超过一百万张GPU，智能体服务30个业务团队的1,277名月活跃用户，每月处理24,992次会话、每日超过1,000项任务，覆盖20个技能和362个独立工具。

上线首月，技能层引发了68%的智能体故障，占比高于其他任何层级。但生产日志同时表明，不能对所有故障盲目执行自动技能改写。在最近三个月（2026年8月26日至11月26日）经问题级去重后的476个已解决问题中，284个为技能缺陷（占59.7%），120个为模型上下文协议（MCP）工具服务缺陷，72个为平台能力缺口。换言之，192个问题（40.3%）位于技能层之外。对照已声明的工具契约进行核查，可以将文档与路由缺失同后端故障或缺失接口区分开来，避免用技能补丁掩盖服务层缺陷。

来源：Xiaokai Zhou、Qihang He、Keyao Ding、Zhongtao He、Yiwu Ren、Xirui Li、Yang Li、Peng Chen、James Cheng、Xiao Yan、Jiawei Jiang，《SkillTide: Managing the Tencent Machine Learning Platform Agent with Evolving Skills》，arXiv:2612.04441v1，第 I 节与第 IV-E 节、图 9，[arxiv.org/abs/2612.04441v1](https://arxiv.org/abs/2612.04441v1)。

## 基于执行证据的案例构建与受控修改

原始生产对话日志难以直接用于技能优化。该平台单次会话平均包含36轮对话和285K个token，而失败任务往往只占其中3轮。智能体自身的回复也不可靠：在87%的失败任务中，智能体仍向用户报告成功，例如仅确认异步任务已提交排队，却未验证所要求的执行结果。

SkillTide按用户目标切分会话、过滤非业务闲聊并压缩前置上下文，将平均46.5K个token的原始任务记录压缩为2.7K个token的评估案例，同时保留指向原始工具调用轨迹的链接。六维评分体系（意图识别、任务完成度、行为效率、安全性、自主性与能力覆盖）能够在已完成的任务中暴露冗余调用。在修改前，SkillTide将各团队风格不一的文件迁移为统一的四部分标准结构（Entry、Contract、Workflow、Script），并将每项偏差映射到七类原因分类中：五类进入局部技能修订，工具服务缺陷与能力缺口则分流至工程团队。

来源：Xiaokai Zhou、Qihang He、Keyao Ding、Zhongtao He、Yiwu Ren、Xirui Li、Yang Li、Peng Chen、James Cheng、Xiao Yan、Jiawei Jiang，《SkillTide: Managing the Tencent Machine Learning Platform Agent with Evolving Skills》，arXiv:2612.04441v1，第 III 节、表 I-II，[arxiv.org/abs/2612.04441v1](https://arxiv.org/abs/2612.04441v1)。

## 作者报告的离线与在线评测结果

下文所有数值均为论文作者自行测得，我们未做任何复现。离线评测中，作者使用408个案例进行优化，并在384个互不重叠、经领域专家审核的生产案例上测试；被测智能体采用权重固定的DeepSeek-V4-Pro，数据飞轮流水线由HY3和Claude Opus 4.8驱动。结合一个月生产反馈（2026年8月26日至9月25日）迭代后，SkillTide-FB将任务成功率从手工版本的64.1%提升至95.6%，工具召回率从76.7%升至95.2%，工具冗余率从72.2%降至25.5%，平均执行成本从362.9K个token和107.1秒降至186.5K个token和47.7秒。在使用相同反馈案例的条件下，最强基线SkillOpt-FB的任务成功率为92.2%、工具冗余率为41.7%、耗费253.6K个token，SkillTide-FB的token消耗低了26.5%。

离线消融实验进一步验证了治理机制的作用。标准化技能结构使单案例token消耗减少13.4%（从262.2K降至227.0K）。移除归因与路由后，所有不良案例直接进入技能修改，工具冗余率从43.3%升至49.3%，任务成功率从89.6%降至85.9%。在Kimi-K3、GLM-5.2、HY3和DS-V4-Pro四个骨干模型上运行SkillTide-FB技能库时，工具召回率保持在93.4%至95.3%，任务成功率保持在92.4%至95.6%。

在线运行方面，在2026年8月26日至11月26日的六个15至16天窗口期内，无缺陷有效任务占比在六周内从68.75%升至89.19%，此后稳定在87.1%至89.2%之间。技能相关不良案例占比从15.29%降至3.05%（相对降幅80.1%），满分效率占比从85.04%升至98.03%，满分完成度从89.96%升至93.66%。在一项为期一周、涵盖10名工程师（5人手动修复，5人使用飞轮辅助）的对比研究中，单问题平均人工耗时从98分钟降至10分钟（减少89.8%），诊断耗时从58分钟降至5分钟（减少91.4%），在下一周具有充分证据的已发布修复中，生产确认修复率基本持平（手动97.8%对比飞轮97.6%），首次CI通过率从手动的92.4%升至飞轮的94.6%。

来源：Xiaokai Zhou、Qihang He、Keyao Ding、Zhongtao He、Yiwu Ren、Xirui Li、Yang Li、Peng Chen、James Cheng、Xiao Yan、Jiawei Jiang，《SkillTide: Managing the Tencent Machine Learning Platform Agent with Evolving Skills》，arXiv:2612.04441v1，第 IV 节、表 III 与 VI、图 7、8 与 10，[arxiv.org/abs/2612.04441v1](https://arxiv.org/abs/2612.04441v1)。

## 方法局限与未计入的成本

这些数据的外推范围受多重限制。第一，全部实验均来自腾讯单一内部平台（20个技能、362个工具），缺少跨平台或公开基准对比。第二，人工对比研究仅涉及10名工程师、持续一周，且论文未披露两组各自修复的问题总数。第三，无论离线指标、在线趋势还是工程师研究，论文均未给出统计显著性检验、置信区间或方差估计。

第四，在线指标由固定LLM裁判（HY3）在有效任务上自动打分，三位领域专家仅抽检了120条线上任务（六维全部一致率为98.3%），且首个在线观测窗口已包含前两个月的技能演化，并非原始手工基线。第五，持续评估的语义抽样仅包含50个案例，其中11个（22%）指向已消失资源，9个（18%）涉及持久化写操作，8个（16%）暴露了前置修复后的下游问题；基于历史的模拟器与专家的一致性仅在这9个写操作案例上测得（9例中一致8例，即88.9%）。最后，构建与维护整套飞轮的总成本未被计量：论文报告了任务执行token和工程师审核分钟数，但未报告运行整套飞轮流水线（HY3与Claude Opus 4.8）的总算力与token开销。

来源：Xiaokai Zhou、Qihang He、Keyao Ding、Zhongtao He、Yiwu Ren、Xirui Li、Yang Li、Peng Chen、James Cheng、Xiao Yan、Jiawei Jiang，《SkillTide: Managing the Tencent Machine Learning Platform Agent with Evolving Skills》，arXiv:2612.04441v1，第 III-C2 节与第 IV-E 节，[arxiv.org/abs/2612.04441v1](https://arxiv.org/abs/2612.04441v1)。

## 对 Knowledge Contract 的启示

对 Knowledge Contract 而言，SkillTide的核心启示并非自动改写提示词，而是在更新存储知识前坚持严格的因果归因。当去重后的已解决生产问题中有40.3%源于工具服务缺陷或平台能力缺失时，如果任由技能文件或文档去吸收这些问题，知识库就会退化为脆弱的变通方案集合，不仅掩盖真实后端故障，还会膨胀无关任务的上下文并破坏相邻流程。

因此，对照已声明契约的归因检查应成为知识库更新的前置闸门：文档与流程遗漏留在知识层修补，服务故障与能力缺口必须转交工程负责人处理。我们对SkillTide的当前状态保持搁置（仅作参考，暂无生产变更，也尚未进行复现）。

来源：[arXiv:2612.04441v1](https://arxiv.org/abs/2612.04441v1)；编者说明见 [contract.place](https://contract.place)。
