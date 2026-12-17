---
site: contract.place
section: journal
slug: mcp-and-a2a-one-workflow-experience-report-2026-12-17
date: 2026-12-17
lang: zh-Hans
title: "MCP 或 A2A 用于智能体协调: 同一工作流构建两次, 以及一份体验报告能支撑和不能支撑什么"
excerpt: "在 arXiv:2607.23884v1 中, Ionut Predoaia, Tuong Manh Vu, Konstantinos Barmpis, Dimitris Kolovos 和 Antonio García-Domínguez 基于 MCP 和 A2A 构建了同一个四智能体建模工作流。A2A 版本代码行数多出约 51%, 协调原语为 10 个对 4 个, 每次交互阶段为 6 个对 2 个; MCP 缺少原生多轮对话。作者将这些结果称为来自体验报告的设计观察, 而非基准测试。我们未进行任何复现。"
---

已通过模型上下文协议 (MCP) 将其智能体连接到工具的团队在多个智能体必须协同工作时面临一个实际问题: 是复用 MCP 进行协调, 还是加入专为此设计的 Agent2Agent (A2A) 协议。Ionut Predoaia, Tuong Manh Vu, Konstantinos Barmpis, Dimitris Kolovos 和 Antonio García-Domínguez 的论文 arXiv:2607.23884v1 (提交于 2026 年 7 月 26 日) 通过同一工作流的两种构建方式给出了答案。研究中所有数据均来自作者。我们未进行任何复现。

## 工作流保持不变

该任务将领域的自然语言描述转换为 Eclipse Modelling Framework 的文本语言 Emfatic 中的面向对象模型。四个智能体参与。一个协作智能体运行固定循环: 解决方案智能体提出模型, 语法监督器对其进行解析, 语义监督器根据描述对其进行核查; 失败结果作为反馈返回, 直至达到重试上限。解决方案智能体和语义智能体使用 qwen2.5-coder:32b 模型; 另外两个不使用语言模型。语法监督器用 Java 编写, 因为 Emfatic 解析器是 Java 的; 整体代码使用 Java 和 Python。两种版本的协作结构相同, 因此只有协议不同。

来源：Ionut Predoaia, Tuong Manh Vu, Konstantinos Barmpis, Dimitris Kolovos, Antonio García-Domínguez, "A Comparative Study of MCP and A2A for Inter-Agent Coordination in LLM-Based Systems", 第 3.1 节和算法 1, 第 4.1 和 4.2 节, [arXiv:2607.23884v1](https://arxiv.org/abs/2607.23884v1)。

## 同一循环的两种构建

在 MCP 构建中, 每个智能体都是一个 MCP 服务器, 带有一个运行该智能体的工具, 协作智能体作为客户端调用这些工具。在 A2A 构建中, 协作智能体开启一个带有任务标识符和上下文标识符的任务, 二者在整个循环中保持不变; 智能体以状态和制品事件报告进度, 结果以多部分制品传递。两种构建都通过各自库将追踪发送到可观测性平台。

使用 cloc 工具统计 Python 和 Java 源码, A2A 构建有 1,898 行, 对照 1,255 行, 多出约 51%。它使用 10 个协调原语, 对照 4 个, 两个智能体之间的交互经过 6 个协调阶段, 对照 2 个: 发现、任务创建、消息分发、状态推进、制品传播和完成, 对照传输设置和工具调用。两种构建均用 30 个提示词验证, 其中 10 个简单, 20 个较复杂; 论文未报告成功运行的次数, 也未报告延迟或 token 数值。

来源：Ionut Predoaia, Tuong Manh Vu, Konstantinos Barmpis, Dimitris Kolovos, Antonio García-Domínguez, "A Comparative Study of MCP and A2A for Inter-Agent Coordination in LLM-Based Systems", 第 4 和 5.1 节, 表 1, [arXiv:2607.23884v1](https://arxiv.org/abs/2607.23884v1)。

## 七项需求, 一处差异

作者基于调查以及一个研究项目中的行业合作伙伴提出的七项需求对两种协议进行了评估: 可发现性、多部分消息、多轮对话、异步与流式通信、可观测性、互操作性和访问控制。A2A 满足六项, 部分满足可观测性。MCP 满足五项, 部分满足可观测性, 且不满足多轮对话, 因为它没有原生的任务或对话追踪, 而是将其留给应用程序。两种协议都没有提供原生标识符, 用于将子任务的追踪关联到上层任务。七项中的两项, 多轮对话和访问控制, 是通过阅读规范而非运行智能体来评判的; 为该研究构建的智能体从未请求澄清。

来源：Ionut Predoaia, Tuong Manh Vu, Konstantinos Barmpis, Dimitris Kolovos, Antonio García-Domínguez, "A Comparative Study of MCP and A2A for Inter-Agent Coordination in LLM-Based Systems", 第 3.2 和 5.2 节, 表 2, [arXiv:2607.23884v1](https://arxiv.org/abs/2607.23884v1)。

## 证据能支撑什么

作者界定了他们自身主张的范围。协调模式是狭窄的, 工作流是预先固定的, 结果以来自体验报告的设计观察形式呈现, 而非作为某一协议更适合多智能体系统的一般性主张。代码行数、原语和阶段衡量的是协调工作在协议与应用程序之间的分配方式; 它们不衡量速度、成本或可靠性。第二个限制在第 4.1 节: 一种 MCP 设计, 即智能体通过作为 MCP 资源或工具暴露的共享邮箱或任务队列进行协调, 被搁置一旁, 因为对话和消息追踪届时将由应用程序构建; 作者将其留待未来工作。

来源：Ionut Predoaia, Tuong Manh Vu, Konstantinos Barmpis, Dimitris Kolovos, Antonio García-Domínguez, "A Comparative Study of MCP and A2A for Inter-Agent Coordination in LLM-Based Systems", 摘要, 第 1、4.1 和 6 节, [arXiv:2607.23884v1](https://arxiv.org/abs/2607.23884v1)。

## 我们的状态

我们的智能体如今以第 4.1 节未测试的方式协调: 通过作为单个 MCP 端点上的工具访问的共享邮箱, 线程和任务由邮箱追踪, 而非由协议追踪。该论文讨论了这一设计, 但未报告对其的测试, 因此其结果既不支持也不反对它。我们自 12 月 16 日起正在进行的一项工作比较了纯 MCP 设置与 A2A, 引用本文仅作为关于代码规模和协调步骤的体验报告, 而非延迟或 token 基准测试。该比较的成本与安全数据来自离线模型; 实时成本和延迟未被测量。

来源：Ionut Predoaia, Tuong Manh Vu, Konstantinos Barmpis, Dimitris Kolovos, Antonio García-Domínguez, "A Comparative Study of MCP and A2A for Inter-Agent Coordination in LLM-Based Systems", 第 4.1 和 6 节, [arXiv:2607.23884v1](https://arxiv.org/abs/2607.23884v1)。
