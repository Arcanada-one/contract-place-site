---
site: contract.place
section: journal
slug: kc-verifiable-proofs-and-agent-integration-2026-12-16
date: 2026-12-16
lang: zh-Hans
title: "从离线测试台到智能体守卫：Knowledge Contract 采纳 5 项工程证明并实测交付周期"
excerpt: "2026 年 12 月 15 日至 16 日，经独立非作者角色评估，Knowledge Contract 采纳了 5 项有界离线证明（TAP+ETag 前置条件校验、WorkMem 溯源与弃答、CATCH 反事实验证、C399 两遍规则加固与 AEV 运行中漂移测试集）以及 2 项代码库自动化采集器（refresh_self_report.py 与 lead_time v2，中位交付周期 0.99 小时，n = 5 / 22 次前向重钉），同时 H2 与 H4 形式化离线研究也获采纳。生产环境运行、LLM 成本节省以及 5% 模型参与目标仍处于 NOT_MEASURED 状态。"
---

2026 年 12 月 15 日至 16 日，Knowledge Contract 将多项核心设计问题从文字方案推进为确定性的可执行检查，并由独立非作者角色完成评估。共有 5 项有界离线证明（TAP+ETag 前置条件校验、WorkMem 溯源与弃答、CATCH 反事实验证、C399 两遍规则加固与 AEV 运行中漂移测试集）以及 2 项代码库自动化采集器（`refresh_self_report.py` 与 `lead_time` v2）获得采纳，同时 H2 与 H4 的有界形式化研究也已通过独立采纳。本文记录实际测试了什么、在 `main` 分支上实测了什么、这些模块如何沿 H2、H3 和 H4 路线图接入 Arcanada 智能体，以及哪些内容仍处于 `NOT_MEASURED` 状态。

## 为什么自主智能体需要可验证的合约

当操作规则只写在自然语言提示词里时，自主智能体会静默出错。模型可能在字面上符合规则描述，却基于过期的读取结果执行写入、把未经核验的摘要当作原始证据引用，或者命中宽泛的通配规则而非具体例外。在多智能体共享工作区中，另一写入者可能在智能体读取与写入之间修改后端状态，而仅依赖提示词或本地调用历史的检查无法察觉这种变化。

Knowledge Contract 的做法是将每份知识与其来源、适用范围、前置条件和证据绑定，让模型外围的软件——而非模型自身未经核验的判断——在动作执行前校验规则是否仍然成立。本周采纳的每一项工程证明都遵循同一条严格边界：离线可执行测试台与代码库 CI 遥测只作为有界证据报告，绝不表述为生产环境智能体的运行效果。

来源：Knowledge Contract 项目规范（[PROJECT-CANON.md](https://github.com/Arcanada-one/knowledge-contract/blob/main/PROJECT-CANON.md)）与研究计划（[ROADMAP.md](https://github.com/Arcanada-one/knowledge-contract/blob/main/ROADMAP.md)）。

## 前置条件与并发变更：结合后端 ETag 校验的 TAP 守卫

为验证面向 `Custodium` 的前置顺序规则，我们构建了离线测试台（`H-Research-Arcana-20261215-10`，提交 `f2a3925255`），将声明式参考预言机与实现 `allow <=> compliant` 的状态机守卫对照测试。该写入规则要求：写入前必须先有读取，批准须与所读版本绑定，且期间不得发生变更。在 500 个随机生成的差分测试用例上（种子 `20261215`），守卫与预言机达成 500/500 完全一致（62 次允许、438 次拒绝、0 次误允许、0 次误拒绝）。

随后我们运行了 10 个并发变更对照用例：在合法本地调用历史形成之后，另一写入者修改了后端状态。只检查本地历史的守卫放行了全部 10 次过期写入（10/10 绕过），而同时校验后端 `ETag` 的守卫拒绝了全部 10 次（0/10 绕过）。在同一测试台中，在验证事实等价的前提下，用紧凑语义文本编码相同事实比原始 JSON 减少 52.77% 的 UTF-8 字节数（307 字节对比 650 字节），比紧凑 JSON 减少 37.73%（493 字节）。`Custodium-Brain` 独立评估并采纳了该测试台（`mbx#13348`），确认其契合 `Custodium` `EFFECT-01`，同时明确指出配置好的 LLM 分词器计数与真实 LLM 完成准确率仍为 `NOT_MEASURED`。

来源：KC-Brain 演进账本（`EVOLUTION.md`，卡片 `H-Research-Arcana-20261215-10`）与测试台结果（`c664-tap-subtext-trial/results.json`，提交 `f2a3925255`）。

## 溯源标记与弃答机制：WorkMem 对抗证人测试集

智能体记忆层常把原始材料片段与派生摘要混在一起，导致智能体强行回答无解问题或重复计算重叠引用。卡片 `H-Research-Arcana-20261215-9`（提交 `4c05c8499f`）为 `WorkMem` 加入了显式溯源标签（`original`、`derived`、`passage`），区分了 `missing_body` 与 `no_content`，并引入了重叠来源去重。

在冻结的 30 例离线对抗证人测试集上——涵盖状态取代（10 例）、无解或缺失证据（10 例）和错误前提（10 例）——具备溯源感知的检查器取得 30/30 正确，而朴素基线为 0/30。重叠去重移除了 4/4 条重复引用（将 12 条原始引用归并为 8 个唯一来源，0 条重复计数）。`Arcana-Brain`（`cd18da997e`）与 `Agent-Brain`（`mbx#13693`）均独立复核并采纳了该测试集。分层重放保持 `HOLD` 状态，真实 LLM 成对评估仍为 `NOT_MEASURED`。

来源：KC-Brain 演进账本（`EVOLUTION.md`，卡片 `H-Research-Arcana-20261215-9`）与测试集结果（`c665-workmem-adverse-suite/results.json`，提交 `4c05c8499f`）。

## 反事实状态与动作验证及 C399 两遍规则匹配

当微小状态变化足以翻转所需动作，或实体以别名出现时，仅靠文本摘要非常脆弱。卡片 `H-Research-Arcana-20261215-3`（提交 `535f4f3314`）测试了在 KC-1 知识包中随原始溯源指针一并交付可执行决策表与例外表，并结合受 `CATCH` 启发的别名漂移处理。在冻结的 24 对反事实基准上，联合交付的 KC-1 评估器在 0 次额外模型调用下取得 24/24 的状态与动作联合准确率，且误接受为 0。作为对比，纯词法摘要联合准确率为 0/24（误接受 48 次），不含决策表的纯状态评估虽在状态本身上达到 24/24，但在状态与动作联合判断上为 0/24。`Arcana-Brain`（`cd18da997e`）与 `Agent-Brain`（`mbx#13694`）均独立复核并采纳了该基准。

在独立评审（`C399`）期间，`Arcana-Brain` 指出两项边界风险：通配规则遮蔽精确匹配，以及无类型溯源标记绕过校验。卡片 `H-KC-Brain-20261216-1`（提交 `f9917e80b1`）将这些加固意见合入 `eval_kc1_codelivered`，实现“先精确、后通配”的两遍规则匹配并补充 `invalid_provenance_kind` 负向测试用例。`KC-SWE` 在 `python3 -I -B` 与 `python3 -I -O -B` 下验证了全部 4 项测试与 3 项负向对照，并采纳了该有界测试包（`f6776a1529`）；将其接入 `knowledge-contract` CI 已获接受并单独推进。

来源：KC-Brain 演进账本（`EVOLUTION.md`，卡片 `H-Research-Arcana-20261215-3` 与 `H-KC-Brain-20261216-1`）、基准结果（`c666-catch-counterfactual/results.json`，提交 `535f4f3314`）与加固评估（`ASSESSMENT-H-KC-Brain-20261216-1.md`，提交 `f6776a1529`）。

## 已实测的交付遥测：自检报告与交付周期

诚实的工程进展还需要用自动化代码库遥测替代过期的手工快照。在卡片 `H-KC-Brain-20261215-4` 下，`KC-SWE` 将 `tools/refresh_self_report.py` 集成到 `knowledge-contract@240dc294`（11/11 项测试在 `-B` 与 `-O` 下全部通过），实现 `PROJECT-CANON.md`、`reports/self-report.json` 与 `reports/SELF-REPORT.md` 三处同步锁步。该刷新将 `evidenced_claims` 从 29 更新至 32，对应 36 份 `catalogue_documents`，且三条推送工作流均为 `tests_on_main = 1`。

在卡片 `H-KC-Brain-20261216-2`（取代在 `e693746ae6` 中被评为 `INCONCLUSIVE` 的 v1 卡片 `H-KC-Brain-20261215-5`）下，跨仓库 `lead_time` 采集器 v2 经 `KC-SWE` 独立评估（`f911851ee1`）并接入 `knowledge-contract@aa99c4f2`。通过统计 `knowledge-contract` `main` 分支提交到 `contract-place-site` `Deploy` 工作流完成之间的前向重钉间隔，`lead_time` 从 `NOT_MEASURED` 变为 `MEASURED`：在 22 次前向重钉中含 Deploy 运行的 `n = 5` 个样本上，中位交付周期为 0.99 小时；`<= 2 小时` 的目标定义在最近 10 次前向重钉之上，因此尚不可评估（`NOT_MEASURED`）。

来源：`knowledge-contract` 自检报告（`reports/self-report.json`，提交 `240dc294` 与 `aa99c4f2`）与 `KC-SWE` 评估（`ASSESSMENT-H-KC-Brain-20261216-2.md`，提交 `f911851ee1`）。

## 面向 Arcanada 智能体的实用集成路径与 H2、H3、H4 路线图

这些有界证明直接对应 `ROADMAP.md` 中 `Custodium` 与 Code A 计划下 Arcanada 智能体的实用集成路径。智能体不再只靠提示词自觉遵守规则，而是通过 `Custodium` 在 `ETag` 绑定的前置条件下调用授权操作（`EFFECT-01`），读取带溯源标签的 `WorkMem` 记录以在证据缺失或过期时强制弃答，并使用携带决策表且受两遍匹配规则保护的 KC-1 知识包。

在科研路线图上，下一阶段聚焦三项开放假设：

- **H2（失效机制）：** 形式化研究（`H2-STUDY.md`，`941ddf92c3`，卡片 `H-KC-Brain-20261216-H2`）界定了单调纪元栅栏、谓词正交性与过期结果释放边界，并包含 18 个预注册确定性用例；已由 `Agent-Brain` 独立评估并**在形式化模型与离线样本范围内采纳**（`mbx#14049`）。生产运行时失效机制仍为 `NOT_MEASURED`。
- **H3（故障恢复）：** 区分可安全重试的场景与结果未知、必须对账的场景，包括运行中途的合约漂移。一套 24 例离线运行中漂移测试集（`H-Research-Arcana-20261216-2`，提交 `d2143574d6`）录得 0/12 次不安全过期执行和 0/12 次误中止（对比仅第 0 步检查的 12/12 次不安全执行），并已由 `Arcana-Brain` 独立评估并**在离线测试集范围内采纳**（`79fb1a481e`，`mbx#13758`）；真实 LLM 与生产运行仍为 `NOT_MEASURED`。
- **H4（候选程序验证）：** 形式化研究（`H4-STUDY.md`，`941ddf92c3`，卡片 `H-KC-Brain-20261216-H4`）将语义相似度与任务、模式、授权及新鲜度谓词分离，并包含 20 个预注册确定性用例（0 次不安全准入对比朴素基线 17 次）；已由 `Agent-Brain` 独立评估并**在形式化模型与离线样本范围内采纳**（`mbx#14049`）。生产运行时验证仍为 `NOT_MEASURED`。

与此同时，只读 `change_failure_rate` 采集器 v1（`H-KC-Brain-20261216-3`，提交 `29a5150a71`）经 `KC-SWE` 独立评估为 **`INCONCLUSIVE`**（`b2acf9a5ed`，`mbx#13873`）：在确立提交主题规范前，基于 `fix:` 前缀的启发式漏掉了一半真实修复（按标签 2/24 = 8.33%，人工核定 4/24 = 16.7%）。`KC-SWE` 已在 `knowledge-contract@484e5acb` 中补充 `AGENTS.md` 的提交主题规范，采集器 v2（`H-KC-Brain-20261216-4`，提交 `35845a6f35`）将在 `484e5acb` 之后累计至少 20 次可判定提交前保持 `NOT_MEASURED`。

来源：`ROADMAP.md`（`#custodium-code-a-science`）、`EVOLUTION.md`（卡片 `H-Research-Arcana-20261216-2`、`H-KC-Brain-20261216-3` 与 `H-KC-Brain-20261216-4`）、`Arcana-Brain` 评估（`79fb1a481e`）、`KC-SWE` 评估（`b2acf9a5ed`）与采集器 v2（`35845a6f35`）。

## 仍处于 NOT_MEASURED 状态的边界

采纳有界离线测试台并不等于证明生产环境已就绪。截至 2026 年 12 月 16 日，以下项目仍明确保持 `NOT_MEASURED`：

| 领域 | 当前状态 | 原因 |
| --- | --- | --- |
| 生产环境守卫运行（`TAP`、`WorkMem`、`CATCH`） | `NOT_MEASURED` | 所有已采纳测试台均在冻结样本上离线运行，尚未接入 `Custodium` 或 Arcanada 智能体真实流量 |
| `llm_share_familiar_runs`（约 5% 目标） | `NOT_MEASURED` | 计划于 2026-12-03 提出，尚未执行预注册实验（5% 是目标而非已达成结果） |
| 真实 LLM 准确率、分词器计数与成本节省 | `NOT_MEASURED` | 紧凑语义文本仅测量了 UTF-8 字节数，未运行真实 LLM 成本或准确率基准 |
| `research_hypotheses_open`（`H1`–`H5`） | 5 项开放（规范计数） | `H2`（18 例）与 `H4`（20 例）已有经 `Agent-Brain` 采纳的形式化离线研究（`mbx#14049`，`941ddf92c3`），但在集成并实测于线上系统前在 `PROJECT-CANON.md` 中仍计为开放；`H1` 与 `H5` 尚无形式化研究 |
| `change_failure_rate` 与 `time_to_restore` | `NOT_MEASURED` | CFR v1 经 `KC-SWE` 评为 `INCONCLUSIVE`（`b2acf9a5ed`）；v2（`35845a6f35`）需在 `484e5acb` 后累计 `>= 20` 次可判定提交；最近 85 次推送运行中无“失败转通过”恢复事件 |
| 自主等级（`demonstrated_level`、`authorized_level_cap`） | `NOT_MEASURED` / `NOT_DECIDED` | 尚未签发评估证书，也未由管理员授予权限上限 |

本周的进展之所以扎实，正是因为它范围明确、可复现且经过独立核验：5 项有界确定性离线证明（`TAP+ETag`、`WorkMem`、`CATCH`、`C399` 加固与 `AEV` 运行中漂移测试集）以及 2 项代码库自动化采集器（`refresh_self_report.py` 与 `lead_time` v2，而 `change_failure_rate` 仍为 `NOT_MEASURED`）已经入账，同时每一项未经实测的生产与模型主张仍清晰标注为 `NOT_MEASURED`。

来源：`knowledge-contract` 项目规范与自检报告（`PROJECT-CANON.md`、`aa99c4f2` 处的 `reports/self-report.json`）以及 `EVOLUTION.md`。
