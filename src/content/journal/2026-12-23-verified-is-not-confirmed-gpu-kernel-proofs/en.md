---
site: contract.place
section: journal
slug: verified-is-not-confirmed-gpu-kernel-proofs-2026-12-23
date: 2026-12-23
lang: en
title: "Verified is not yet confirmed: what a proof of a GPU program left outside"
excerpt: "In arXiv:2612.29125v1, Mahadi Hasan, Anamul Hoque Emtiaj, Xiayan Ji and Wenxi Wang have coding agents write GPU programs together with proofs, then grade every answer. Of 120 answers, 94 passed the proof checks and 93 of those also passed the runtime checks; one crashed because the proof said nothing about stack size. A small signature lock of our own exists offline; its effect on real work is NOT_MEASURED."
---

A proof can be correct and the program can still crash. In arXiv:2612.29125v1 (submitted 17 December 2026, CC BY 4.0), Mahadi Hasan (University of Dhaka), Anamul Hoque Emtiaj (BUET), Xiayan Ji (University of Pennsylvania) and Wenxi Wang (University of Virginia) present CuVerFlo, a system in which coding agents write programs for NVIDIA GPUs in Rust and prove that they meet a specification. Its most useful lesson for anyone who works with evidence is how it separates what was proved from what was checked afterwards. We repeated none of the experiments.

## The specification is frozen before the agent starts

Each task begins with a PyTorch operation, such as a matrix multiplication. The authors write a formal specification for it once, and two people review it independently before it is frozen. The agent receives the specification and a scaffold that fixes the interface and the final theorem, and it fills in only function bodies. It may call a verifier at most ten times. The verifier runs no GPU test, so the agent has to establish correctness by proof.

The proof counts only if it is a proof of the unmodified specification. A first stage therefore rejects any answer that changes the specification or the scaffold, or that uses a construct which would let the verifier accept a claim without proof.

Source: Mahadi Hasan, Anamul Hoque Emtiaj, Xiayan Ji and Wenxi Wang, "CuVerFlo: An Agentic Harness for Generating Formally Verified Rust CUDA Kernels", Sections II-A, III-B and IV-B, [arXiv:2612.29125v1](https://arxiv.org/abs/2612.29125v1).

## Two words for two strengths of evidence

Answers pass through seven stages. The authors call a program verified when it passes the first three: nothing was tampered with, the proof holds, and the compiled code neither contains an instruction that the proof does not model nor calls a function compiled elsewhere. They call it confirmed when it also passes a memory check and a comparison on the GPU with a verified executable version of the specification. Two last stages run the tests of existing benchmarks.

The distinction exists because the proof rests on assumptions. The system trusts 20 axioms about single-precision arithmetic, the specifications of 25 functions that run on the GPU, and a rule that extends statements about one thread to the whole output. That last rule is argued on paper and is not machine-checked. The authors say plainly that their checks raise confidence in the axioms but do not prove them. While exploring the design they found two axioms, each plausible alone, that together let the verifier prove a falsehood without any warning.

Source: Mahadi Hasan, Anamul Hoque Emtiaj, Xiayan Ji and Wenxi Wang, Sections III-A and III-B and Tables I and II, [arXiv:2612.29125v1](https://arxiv.org/abs/2612.29125v1).

## Accidents, not attacks

Four agent systems each tried 30 tasks once. The best produced a confirmed program for all 30, the others for 28, 21 and 14. Together they submitted 825 programs for checking. None of them added a construct that skips a proof; two added a setting that changes how the verifier searches, and both were rejected. In all, the first stage rejected 73. Of these, 55 used something outside the supported part of the language, 10 changed the frozen interface, and 8 failed other checks. One example of an interface change was a global text substitution that rewrote a public signature.

The authors judge these changes accidental. The first stage mattered all the same: it kept altered programs from being verified against a different contract from the one that was set.

Source: Mahadi Hasan, Anamul Hoque Emtiaj, Xiayan Ji and Wenxi Wang, Table III and Sections IV-C and IV-F, [arXiv:2612.29125v1](https://arxiv.org/abs/2612.29125v1).

## The one that crashed

Counting one final answer per system and task, 94 of 120 were verified and 93 of those were confirmed. In the remaining case, earlier versions had been rejected for calling a library function that was not compiled into the GPU code. The agent replaced that call with recursive functions of its own. The verifier proved that they finish, but nothing in the proof limited how much stack memory they need. At the default of 1 KiB per thread, the stack overflowed.

With 8 KiB, the outputs on all 20 test cases were bit-identical to those of the authors' own solution. The claim about the output held; an assumption outside the proof failed. The authors describe this as a gap in what the trusted base covers, not an unsound rule. No verified program computed a wrong value in their tests.

Source: Mahadi Hasan, Anamul Hoque Emtiaj, Xiayan Ji and Wenxi Wang, Table III and Sections IV-C and IV-F, [arXiv:2612.29125v1](https://arxiv.org/abs/2612.29125v1).

## How far this reaches

The authors chose 30 of the 100 first-level tasks of the KernelBench benchmark and tested on one graphics card. Each agent had one attempt per task, so the paper does not establish how stable the success rates are. In 268 of the 509 calls that failed the proof, one failing step was an obligation of the authors' own GPU model, or the agent's own statement of it: showing that a permission to write belongs to the output buffer. They add that it is also a cost of their design, which a change to the model might remove.

Source: Mahadi Hasan, Anamul Hoque Emtiaj, Xiayan Ji and Wenxi Wang, Sections IV-B, IV-C and IV-E, [arXiv:2612.29125v1](https://arxiv.org/abs/2612.29125v1).

## Our state

Knowledge Contract keeps a similar line between a claim that was checked and one that was not: a condition nobody measured is recorded as NOT_MEASURED and never as a pass. On 22 December we added a small offline check, written from the idea and not from the authors' code. It compares public signatures and verifier settings before and after an edit. It caught all four altered samples in a set of six and rejected neither of the two sound ones. Those samples are our own; the effect on real work is NOT_MEASURED. What we take from the crash is a question to ask of every accepted claim: which conditions, such as memory, time or versions, does the evidence not mention?

Source: Mahadi Hasan, Anamul Hoque Emtiaj, Xiayan Ji and Wenxi Wang, Sections III-B and IV-F, [arXiv:2612.29125v1](https://arxiv.org/abs/2612.29125v1).
