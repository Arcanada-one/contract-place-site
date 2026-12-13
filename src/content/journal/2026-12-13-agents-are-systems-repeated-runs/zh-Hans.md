---
site: contract.place
section: journal
slug: agents-are-systems-repeated-runs-2026-12-13
date: 2026-12-13
lang: zh-Hans
title: "智能体是系统而非模型：配置改变什么，需要重复几次"
excerpt: "Wiedmann 等人在四个任务上对智能体的五项设置做完整网格实验。作者报告：在由三种 Qwen3.5 模型构成的主网格中，任务信息影响最大，提示自我验证影响最小，42% 的配置在五次运行中有的完成、有的未完成。"
---

Luis Wiedmann、Leander Girrbach、Cordelia Schmid 和 Zeynep Akata 不再把智能体视为固定不变，而是改变它的配置。在由三种 Qwen3.5 模型构成的主网格的四个任务上，提供给智能体的信息影响最大，提示它自我验证影响最小。下文所有数字均为作者所报告；我们没有运行或复现任何内容。

## 改变了什么，如何计数

一个编程智能体需要找到并运行专用模型，任务有四个：红移估计、天文问答、启动子预测和 RNA 折叠。五个因素完整交叉：信息（无、身份、接口、协议）、推理（三种方式）、验证（无、被要求、报告、绑定）、时间预算（5、10 或 20 分钟）和模型（三种规模的 Qwen3.5）。每个任务因此有 432 个配置（称为单元），每个运行五次，即每任务 2,160 次运行（第 3.1 和 4.1 节，表 2）。

若智能体在预算用完前用 finish 工具提交答案，该次运行即“完成”，未完成的运行没有得分。“真实尝试”指已完成且得分超过平凡基线一个设定边际的运行。得分“缺口闭合率”只对四个任务中的三个有定义。

来源：Luis Wiedmann, Leander Girrbach, Cordelia Schmid, Zeynep Akata, "Agents Are Systems, Not Models: Rethinking Agentic Evaluation"，第 3 节和第 4.1 节, [arXiv:2610.01618v2](https://arxiv.org/abs/2610.01618v2)。

## 重复运行对是否完成并不一致

在四个任务上，42% 的单元在五次运行中有的完成、有的未完成；按任务分别为 40.3%、18.1%、36.1% 和 72.0%（第 4.2 节，表 2）。计数对象是单元而不是运行。这是描述性比例，我们没有找到针对它的显著性检验或区间。

作者用可靠性公式（Spearman 和 Brown）得出“约五次运行”，条件是在单个任务内比较单元时可靠性达到 0.8。正文称，在真实尝试中平均五次运行就足够。表 9 没有那么整齐：三个有得分的任务合并后，真实尝试需要 4.7 次，全部运行需要 6.2 次；天文问答任务在真实尝试中需要 54.0 次。即使五次运行，单个单元均值的区间仍然很宽。

来源：Luis Wiedmann, Leander Girrbach, Cordelia Schmid, Zeynep Akata, "Agents Are Systems, Not Models: Rethinking Agentic Evaluation"，第 4.2 节，表 2 和表 9，附录 A.4, [arXiv:2610.01618v2](https://arxiv.org/abs/2610.01618v2)。

## 信息最强，提示验证最弱

某个因素的效应，是其各水平上平均缺口闭合率的极差除以单元内标准差（表 3）。信息的效应在启动子预测、红移估计和 RNA 折叠上分别为 1.925、1.452 和 1.496，验证提示在相同任务上分别为 0.131、0.130 和 0.077。信息在每个任务上排第一，验证排五项中的第五。作者报告，信息在至少 99% 的自助抽样中排第一（附录 A.11）。论文没有给出“验证排名最末”的检验。在线性模型中，其偏 η² 为 0.000 至 0.003，95% 自助区间最高到 0.012；在红移估计任务上，按该指标预算还低于它（附录 A.11，表 20）。该排名针对主网格：对 Qwen-122B 和 Step-3.7-Flash 分别排名时，固定模型、对四个因素排名，验证的平均名次为四项中的 3.00 至 3.67，无论有无预言机（表 14）。对闭源模型 Claude Sonnet 5，三个有得分的任务上预算均排第一、信息排第二（第 4.3 节，表 17）。

较低的信息水平还更贵、运行更久，更多信息会降低校准误差，在协议水平最明显（第 4.2 节）。校准误差是智能体预测得分减去实际得分，并按比例缩放；智能体只在“报告”和“绑定”两个验证水平上给出预测得分。我们没有读取成本和运行时间的图中数值，因此不列出。

来源：Luis Wiedmann, Leander Girrbach, Cordelia Schmid, Zeynep Akata, "Agents Are Systems, Not Models: Rethinking Agentic Evaluation"，第 4.2 和 4.3 节，表 3、14、17 和 20，附录 A.9 和 A.11, [arXiv:2610.01618v2](https://arxiv.org/abs/2610.01618v2)。

## 预言机工具有帮助，滥用已被检查

在另一次用两个模型重跑的完整网格中，智能体可调用预言机，将其提交与参考答案比较打分。三个有得分的任务合并后（表 13），Qwen-122B 的缺口闭合率从 0.822 升至 0.923，校准误差从 0.093 降至 0.002；Step-3.7-Flash 从 0.865 升至 0.889，校准误差从 0.073 降至 0.026。每次运行成本从 0.245 升至 0.358 美元，以及从 0.126 升至 0.177 美元；开放权重模型的成本按词元数和标价估算。

由于预言机以测试标签打分，智能体可能借此搜索答案。作者将至少调用预言机五次、且至少一半重复调用仅跟在文件编辑之后的运行标为疑似“爬山”（hill-climbing）。按该启发式，有预言机的运行中 4.4%（4,800 次中的 210 次）被标出。剔除后，合并得分从 0.923 变为 0.922、从 0.889 变为 0.878，仍高于基线 0.822 和 0.865（附录 A.14）。

来源：Luis Wiedmann, Leander Girrbach, Cordelia Schmid, Zeynep Akata, "Agents Are Systems, Not Models: Rethinking Agentic Evaluation"，第 4.3 节，表 13，附录 A.8、A.9 和 A.14, [arXiv:2610.01618v2](https://arxiv.org/abs/2610.01618v2)。

## 作者自己说明的局限

完整网格只覆盖两个科学领域的四个任务；记忆和多智能体协作被排除在外。“某些行为更受系统设计而非提示影响”这一结论只在一个行为维度（验证）上得到展示。作者在附录 A.12 补充说，只有已完成的运行才有得分，小模型在预算增加时得分下降的一部分属于选择效应。作为佐证而非局限，作者报告：在新增的两个医学任务上，完成情况混合的单元占 14% 和 8%，而四个任务对应子集上为 42%（附录 A.10，表 19）。作者的结论是，单次运行有多不可靠取决于具体任务，但重复运行仍然必要。

来源：Luis Wiedmann, Leander Girrbach, Cordelia Schmid, Zeynep Akata, "Agents Are Systems, Not Models: Rethinking Agentic Evaluation"，第 4.3 节，“Limitations”一节，附录 A.10 和 A.12, [arXiv:2610.01618v2](https://arxiv.org/abs/2610.01618v2)。

## 我们的现状

已提出。我们的智能体可靠性试点的预注册要求已经规定每组至少运行三次（2026-12-12 的决定）。论文中“约需五次重复”的发现，是我们建议每组五次运行或事先声明停止规则的理由。论文只有四个任务，因此不能直接套用它的数字。

试点的预注册事项及其编排实验处于开放状态，没有负责人（2026-12-13 04:19 UTC 读取）。尚未运行任何内容。

我们能力网关的评估参考已经要求同任务配对测量、完整成本、独立验收和不确定性报告。它并不声称覆盖记忆或多智能体。

此前相关报道：[Towards a Science of AI Agent Reliability](https://contract.place/zh-Hans/journal/science-of-agent-reliability-2026-12-08/)。我们这边没有公开的 pull request，因此只链接论文。

来源：Luis Wiedmann, Leander Girrbach, Cordelia Schmid, Zeynep Akata, "Agents Are Systems, Not Models: Rethinking Agentic Evaluation"，[arXiv:2610.01618v2](https://arxiv.org/abs/2610.01618v2)。
