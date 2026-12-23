---
site: contract.place
section: journal
slug: when-refusing-every-refund-passes-2026-12-24
date: 2026-12-24
lang: en
title: "How to refuse every refund and still pass verification"
excerpt: "Five faulty implementations kept the balance in bounds on 17,992 inputs. What obligation did the check miss, and how could we test it independently?"
---

24 December 2026 issue. Available from 23 December.

## A promise about an outcome

A shop takes ten units and has already refunded four. The customer asks for the remaining six. The program refuses and leaves the counter at four. Did it exceed the amount collected? No. Did it keep the promise in our model? No again.

Reading the Rattle documentation led us to write down the exact property a verifier might establish. A bound on total refunds says nothing about when the customer is entitled to a refund. A flawless proof of that bound would leave the question open.

Source: [Rattle project description and verification scope](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/README.md).

## Five ways to pass a weak check

Let c be the amount captured, r the amount refunded so far, and a the new request, all in integer minor units. Given r between zero and c inclusive, our policy accepts exactly when a is positive and at most c − r. On acceptance the total becomes r + a. On refusal it stays at r. A separate reference adds with unbounded integers and compares the sum with c. We compare both outputs, decision and total.

We enumerated c from 0 to 31, r from 0 to c and a from 0 to 33, all inclusive. That gives 17,952 triples. We added 40 cases near the unsigned 64-bit limit. We introduced one fault in each of five versions of the function. Every version passed the balance check on every input.

The full rule caught 5,470 disagreements for blanket refusal, 501 for a strict inequality, 536 for accepting zero, 14 for wrapping addition and 5,470 for accepting without updating the total. The counts overlap because the same input can expose several faults.

Consider the two identical counts. For the request of six, one version says no and leaves four. The other says yes and also leaves four. Record just the balance and the distinction disappears. For Knowledge Contract we plan to keep the original rule, who authorized it, the input, the expected and observed pairs and the checker revision together.

## An experiment in specification review

In the archived Remy source a separate agent updates a specification after code changes. That suggests an experiment. Give one group of reviewers the original requirement and the proposed edit side by side. Give another group only the updated text. Measure missed obligations, false rejections and review time. The benefit of this separation is still a hypothesis.

Source: [Remy specification synchronization instructions](https://github.com/mindstudio-ai/remy/blob/9cbc761ddf64f4814f1b21014286d45ff29f89f9/src/subagents/specSync/prompt.md).

This finite local experiment covers a single request. Payment processing, retries and concurrency lie outside the result. We want to preserve that boundary in the contract too.
