---
site: contract.place
section: journal
slug: mcp-and-a2a-one-workflow-experience-report-2026-12-17
date: 2026-12-17
lang: en
title: "MCP or A2A for agent coordination: one workflow built twice, and what an experience report can and cannot support"
excerpt: "In arXiv:2607.23884v1, Ionut Predoaia, Tuong Manh Vu, Konstantinos Barmpis, Dimitris Kolovos and Antonio García-Domínguez built the same four-agent modelling workflow on MCP and on A2A. The A2A version took about 51% more lines of code, 10 coordination primitives against 4 and 6 stages per interaction against 2; MCP lacked native multi-turn conversation. The authors call the results design observations from an experience report, not a benchmark. We reproduced nothing."
---

Teams that already connect their agents to tools through the Model Context Protocol (MCP) face a practical question when several agents must work together: reuse MCP for the coordination, or add the Agent2Agent (A2A) protocol, which was designed for it. A paper by Ionut Predoaia, Tuong Manh Vu, Konstantinos Barmpis, Dimitris Kolovos and Antonio García-Domínguez, arXiv:2607.23884v1 (submitted 26 July 2026), answers with one workflow built both ways. All numbers about the study are the authors'. We reproduced nothing.

## The workflow held fixed

The task turns a natural-language description of a domain into an object-oriented model in Emfatic, a textual language of the Eclipse Modelling Framework. Four agents take part. A collaboration agent runs a fixed loop: a solution agent proposes a model, a syntactic supervisor parses it, and a semantic supervisor checks it against the description; failures go back as feedback, up to a retry limit. The solution and semantic agents use the qwen2.5-coder:32b model; the other two use no language model. The syntactic supervisor is written in Java because the Emfatic parser is; the code as a whole is in Java and Python. The collaboration structure is the same in both versions, so that only the protocol varies.

Source: Ionut Predoaia, Tuong Manh Vu, Konstantinos Barmpis, Dimitris Kolovos, Antonio García-Domínguez, "A Comparative Study of MCP and A2A for Inter-Agent Coordination in LLM-Based Systems", Section 3.1 and Algorithm 1, Sections 4.1 and 4.2, [arXiv:2607.23884v1](https://arxiv.org/abs/2607.23884v1).

## Two builds of the same loop

In the MCP build, each agent is an MCP server with one tool that runs the agent, and the collaboration agent calls those tools as a client. In the A2A build, the collaboration agent opens a task with a task identifier and a context identifier that stay constant through the whole loop; agents report progress as status and artifact events, and results travel as multi-part artifacts. Both builds send traces to an observability platform through its own libraries.

Counted with the cloc tool on Python and Java source, the A2A build has 1,898 lines against 1,255, about 51% more. It uses 10 coordination primitives against 4, and an interaction between two agents passes 6 coordination stages against 2: discovery, task creation, message dispatch, state progression, artifact propagation and completion, against transport set-up and tool call. Both builds were validated with 30 prompts, 10 simple and 20 more complex; the paper does not report how many runs succeeded, and it reports no latency or token figures.

Source: Ionut Predoaia, Tuong Manh Vu, Konstantinos Barmpis, Dimitris Kolovos, Antonio García-Domínguez, "A Comparative Study of MCP and A2A for Inter-Agent Coordination in LLM-Based Systems", Sections 4 and 5.1, Table 1, [arXiv:2607.23884v1](https://arxiv.org/abs/2607.23884v1).

## Seven requirements, one difference

The authors judged both protocols against seven requirements drawn from surveys and from industry partners in a research project: discoverability, multi-part messages, multi-turn conversation, asynchronous and streaming communication, observability, interoperability and access control. A2A met six and partly met observability. MCP met five, partly met observability and did not meet multi-turn conversation, because it has no native task or conversation tracking and leaves that to the application. Neither protocol gives a native identifier that ties traces of sub-tasks to the task above them. Two of the seven, multi-turn conversation and access control, were judged by reading the specifications, not by the running agents; the agents built for the study never asked for clarification.

Source: Ionut Predoaia, Tuong Manh Vu, Konstantinos Barmpis, Dimitris Kolovos, Antonio García-Domínguez, "A Comparative Study of MCP and A2A for Inter-Agent Coordination in LLM-Based Systems", Sections 3.2 and 5.2, Table 2, [arXiv:2607.23884v1](https://arxiv.org/abs/2607.23884v1).

## What the evidence can carry

The authors set the scope of their own claim. The coordination pattern is narrow, the workflow is fixed in advance, and the results are offered as design observations from an experience report, not as general claims that one protocol suits multi-agent systems better. Lines of code, primitives and stages measure how the work of coordination is split between the protocol and the application; they do not measure speed, cost or reliability. A second limit is in Section 4.1: an MCP design in which agents coordinate through a shared mailbox or task queue exposed as MCP resources or tools was set aside, because conversation and message tracking would then be built by the application; the authors leave it for future work.

Source: Ionut Predoaia, Tuong Manh Vu, Konstantinos Barmpis, Dimitris Kolovos, Antonio García-Domínguez, "A Comparative Study of MCP and A2A for Inter-Agent Coordination in LLM-Based Systems", abstract, Sections 1, 4.1 and 6, [arXiv:2607.23884v1](https://arxiv.org/abs/2607.23884v1).

## Our state

Our agents coordinate today in the way Section 4.1 left untested: through a shared mailbox reached as tools on one MCP endpoint, with threads and tasks tracked by the mailbox, not by the protocol. The paper discusses that design but reports no test of it, so its results neither support nor count against it. Our working comparison of an MCP-only setup with A2A, in progress since 16 December, cites this paper only as an experience report on code size and coordination steps, not as a latency or token benchmark. That comparison's cost and security figures come from an offline model; live cost and latency are not measured.

Source: Ionut Predoaia, Tuong Manh Vu, Konstantinos Barmpis, Dimitris Kolovos, Antonio García-Domínguez, "A Comparative Study of MCP and A2A for Inter-Agent Coordination in LLM-Based Systems", Sections 4.1 and 6, [arXiv:2607.23884v1](https://arxiv.org/abs/2607.23884v1).
