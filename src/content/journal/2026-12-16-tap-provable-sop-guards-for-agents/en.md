---
site: contract.place
section: journal
slug: tap-provable-sop-guards-for-agents-2026-12-16
date: 2026-12-16
lang: en
title: "TAP: a guard proved in Lean, and a plugin tested against it, kept all 4,080 evaluation runs within the written rules"
excerpt: "In arXiv:2612.19882v1, Jie-Jing Shao, Xiao-Wen Yang, Tao Han, Lan-Zhe Guo and Haiyan Yin state an institution's procedures as a Lean 4 contract and have a coding agent write a guard with a machine-checked proof, then translate it into a harness plugin tested against the proved version. On 680 held-out SOPBench tasks, all 4,080 runs with the plugin followed the procedures, and compliant completion in all three trials rose for both models tested. Completion when one of three trials may succeed fell slightly on average, and the paper reports no cost, latency or significance test. We reproduced nothing."
---

Knowledge Contract asks how a rule given to an agent keeps one meaning and how anyone can check that it was followed. A paper by Jie-Jing Shao, Xiao-Wen Yang, Tao Han, Lan-Zhe Guo and Haiyan Yin, arXiv:2612.19882v1 (submitted 12 Dec 2026), proposes formal verification as the foundation, applied not to the model but to the software around it. All numbers about the study are the authors'. We reproduced nothing.

## One rule, one meaning

The authors' example is a bank rule: before paying off a debt, check that the balance covers it. An agent reads the debt and the balance, then transfers money out, then proposes the payment. In prose, the rule allows two readings: the balance was checked once, so the payment proceeds; or the balance must still be current, so the payment is blocked. A model may choose one reading today and the other tomorrow.

In TAP (Trustworthy Agentic Plugin), the institution chooses. It states its standard operating procedure as a contract in Lean 4, which people can read and a machine can check. In the example, the contract encodes the second reading: a lookup counts only until a later call may have changed the value. The authors argue that only the institution can confirm that a contract means what its rule means; a machine can check a proof, not that interpretation.

Source: Jie-Jing Shao, Xiao-Wen Yang, Tao Han, Lan-Zhe Guo, Haiyan Yin, "AI Agent Governance with Formal Verification", Sections 1 and 2.1, [arXiv:2612.19882v1](https://arxiv.org/abs/2612.19882v1).

## A proof about the guard, not the model

Every action of an agent is a tool call, and nothing happens until the harness runs it. TAP places a guard there. The required property has two directions: the guard allows a call exactly when the call follows the procedure, given the history of earlier calls. The forward direction gives safety; the reverse excludes a guard that is safe only because it refuses everything. If a correct guard allowed every call of a run, the whole run follows the procedure, whatever model proposed the calls.

A coding agent writes each guard in Lean with its proof, revising until Lean accepts it. It then translates the guard into TypeScript for the harness, and differential testing compares the two versions on the same histories and calls until no decision differs. The translation is therefore tested, not proved. The history the guard reads is the harness's own record, not a trusted snapshot of the backend.

Source: Jie-Jing Shao, Xiao-Wen Yang, Tao Han, Lan-Zhe Guo, Haiyan Yin, "AI Agent Governance with Formal Verification", Sections 2.2 and 2.3, Figure 3, [arXiv:2612.19882v1](https://arxiv.org/abs/2612.19882v1).

## The SOPBench results

The test covers seven SOPBench domains, from banking to libraries. In each domain, 20 samples were used to develop the plugin, leaving 680 held-out tasks: 271 that should succeed and 409 that should be refused. Every domain started from a human-audited Lean contract. Two models ran with and without the plugin, three trials per task, with reasoning off and the harness's shell, filesystem and web tools disabled.

With the plugin, all 4,080 runs satisfied the procedure constraints, in every domain and for both models. With the procedure only in the prompt, all three trials did so on 63.1% (DeepSeek-V4.1-Flash) and 67.5% (Qwen4-35B-A3B) of tasks, averaged over the seven domains. Rule compliance was judged by a programmatic evaluator, and completion by the benchmark's own success check. Tasks completed compliantly in all three trials rose on average from 56.2% to 85.2% and from 56.5% to 80.4%. The stricter the measure, the larger the average gain: 6.9 and 5.2 points when at least one of three trials must succeed, 29.0 and 23.9 when all three must.

Source: Jie-Jing Shao, Xiao-Wen Yang, Tao Han, Lan-Zhe Guo, Haiyan Yin, "AI Agent Governance with Formal Verification", Sections 3.1 and 3.2, Figure 4 and Table 1, [arXiv:2612.19882v1](https://arxiv.org/abs/2612.19882v1).

## What the numbers do not show

Table 1 also shows losses. Task completion when at least one of three trials must succeed fell on average, from 92.4% to 90.8% for DeepSeek and from 90.1% to 89.2% for Qwen. The largest drop was in the Library domain, from 78.3% to 65.2% and from 71.7% to 60.9%. Part of the prompt-only figure counts tasks completed with a rule broken on the way. On the compliant measure, the same regime fell only in Healthcare: from 87.5% to 85.6% and from 83.7% to 82.7%.

The paper reports three trials per task and no significance test or interval. It reports no time spent auditing the contracts, no cost of proof synthesis and no plugin latency. Prompt injection and jailbreaks appear in the argument, but no attack was run in the evaluation. Our own reading, not the authors' claim: a guard that reads only the harness's history cannot see a change that another writer makes to the backend between two calls.

Source: Jie-Jing Shao, Xiao-Wen Yang, Tao Han, Lan-Zhe Guo, Haiyan Yin, "AI Agent Governance with Formal Verification", Sections 2.2 and 3, Table 1, [arXiv:2612.19882v1](https://arxiv.org/abs/2612.19882v1).

## Our state

On 15 December our research review proposed a trial of two parts of TAP for rules that our own agents follow, and an offline test ran the same day. It is smaller than the paper's method: a declarative reference and a state-machine guard, both in Python and with no proof, for one rule: a write needs an earlier read, an approval tied to the version read, and no change in between. On 500 generated cases the two agreed every time. In 10 further cases another writer changed the backend after a valid history: a guard reading only its history allowed all 10, and a guard that also checked the backend's version tag refused all 10. A second agent re-ran it and got the same results. Nothing of this runs in production.

The authors close with a call for official formal versions of laws, so that a proof of compliance can be checked by a regulator or a customer without trusting the vendor.

Source: Jie-Jing Shao, Xiao-Wen Yang, Tao Han, Lan-Zhe Guo, Haiyan Yin, "AI Agent Governance with Formal Verification", Section 4, [arXiv:2612.19882v1](https://arxiv.org/abs/2612.19882v1).
