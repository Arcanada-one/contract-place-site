---
site: contract.place
section: journal
slug: executable-contracts-and-version-selection-2026-12-21
date: 2026-12-21
lang: en
title: "Executable contracts and version selection: catalogue filtering left 1 of 1,824 targets uninterrupted across five generations"
excerpt: "In arXiv:2612.29296v1, Tianyi Yu and Lilin Wang evaluate TENET and baseline handover conditions across 1,753 frozen programs and 1,358,528 simulated robot-arm replays. Passive catalogue filtering left only 1 of 1,824 targets uninterrupted across five generations despite 246 passes at G0 and 246 at G4 (103 shared); per-handover continuity gating cut temporary mid-lineage losses from 419 to 7 across 3,770 endpoint-passing tasks in the 14B study. Whether our own contract handovers suffer silent mid-lineage capability loss is NOT_MEASURED."
---

When AI agents hand over control software across isolated sessions, archiving every revision alone does not guarantee that verified physical capability is preserved. In arXiv:2612.29296v1 (submitted 17 December 2026, CC BY 4.0), Tianyi Yu and Lilin Wang at Zhejiang University formalize TENET, an executable-contract framework built atop OmniForge, and dissect which governance layer actually keeps capability alive across multi-generation handovers. Because an initial dual-source rotary test missed its prespecified threshold (P = 0.634 against 0.01), the authors explicitly classify all robot-arm handover mechanism analyses as exploratory. We reproduced nothing.

## Six-tuple contracts and dual-identity provenance

TENET binds each transferable procedure to a typed six-tuple S = (D, P, A, V, G, O): interface dictionary D (physical quantity, unit, reference frame and observation convention), program lock P (code and execution environment), applicability domain A (evidence-supported preconditions), independent verifier V, dependency graph G and accountability record O. Composition checks the transformed post-map state against the downstream admissible domain rather than intersecting static input domains. On a controlled 100-input finite composition benchmark, static domain intersection admitted 30 invalid compositions, omitting the intermediate map yielded 9 false admissions and 3 false refusals, and post-map checking drove both error classes to 0. In a coordinate-mirroring fault test, a verifier sharing the defect admitted all 8 faulty candidates and caused all 32 downstream tasks to fail, while an independent reference verifier rejected all 8 faulty candidates and admitted all 8 valid ones.

Source: Tianyi Yu and Lilin Wang, Results ("TENET executable contracts and dual-identity provenance"), [arXiv:2612.29296v1](https://arxiv.org/abs/2612.29296v1).

## Decoupling computation from qualification

Each node receives two orthogonal cryptographic hashes: a computation hash covering only the locked program, environment, canonical inputs and numerical ancestors, and a qualification hash layering acceptance rules, evidence, independent verifier and qualification ancestors on top. Whenever acceptance tolerances tighten, cached numerical outputs remain valid while stale downstream approvals are invalidated strictly along qualification edges. Across a finite DAG of deterministic operators and verifiers with complete canonical inputs, uncorrupted caches and collision-free digests, incremental reuse keyed on matching digests reproduces bit-identical numerical values and verdicts to full recomputation.

Source: Tianyi Yu and Lilin Wang, Results and Methods ("Executable records and replay equivalence"), [arXiv:2612.29296v1](https://arxiv.org/abs/2612.29296v1).

## Why passive archives lose capability silently

Across both the 76-lineage 14B primary study (Q4_K_M quantized Qwen2.5-Coder-14B-Instruct) and the 16-lineage scaling extension (Q4_K_M quantized Qwen3-Coder-Next, 80B total, about 3B active), plus engineering controls, the primary workload ledger replayed 688 five-generation archives (G0 to G4) covering 1,753 frozen numerical programs and 1,358,528 MuJoCo simulation attempts. Decomposing historical union coverage U, retrospective best single version B and deployed final score D exposes dormant capability lost between generations. With passive catalogue filtering alone, only 1 of 1,824 fixed targets remained uninterrupted across all five generations even though 246 targets passed at G0 and 246 at G4 (with 103 targets passing at both endpoints). In lineage L075 from the 80B tool-graph extension, generation G2 passed 18 of 24 fixed targets before later revisions degraded it.

Source: Tianyi Yu and Lilin Wang, Abstract, Results ("Retention decomposition and dissection of lineage L075" and "Catalogue filtering versus deployment gating"), Fig. 6a and Methods, [arXiv:2612.29296v1](https://arxiv.org/abs/2612.29296v1).

## Selection versus continuity gating

Applying a uniform eight-target validation selector to frozen 80B archives narrowed TENET's lead over a tool graph from 33.07 percentage points to 4.69 percentage points, showing that a large share of headline architectural differences came from whether deployment selection and fallback were enforced rather than from archive contents alone. However, retrospective selection after the fact cannot recover experiments missed during broken middle generations. Enforcing per-handover continuity gating cut temporary mid-lineage losses from 419 to 7 across 3,770 endpoint-passing tasks in the 14B study. Three additional engineering workloads (a 20 MW floating wind turbine, a dual-source rotary stage and transient electrothermal control) further tested provenance invalidation, false-claim reduction and out-of-domain applicability refusal (TENET refused 192 of 192 unsupported out-of-domain stage calls in electrothermal control while doubling runnable complete problems from 48 to 97 of 768, at the cost of 690 false refusals on 2,112 valid in-domain calls, yet all five 14B agent arms scored 0 of 768 complete passes against 768 of 768 for the deterministic engineering reference, demarcating formal governance from physical modelling competence).

Source: Tianyi Yu and Lilin Wang, Abstract, Results ("Validation selection and per-handover continuity gating" and "Cross-domain stress tests of TENET pillars and limits"), Fig. 1, Fig. 8 and Discussion, [arXiv:2612.29296v1](https://arxiv.org/abs/2612.29296v1).

## Limits the authors state

All measurements come from deterministic physical simulations rather than calibrated hardware. Neither the 80B extension nor the frozen-archive counterfactual replays were publicly preregistered, and because the sequential rotary gate missed its prespecified threshold (P = 0.634 against 0.01), the robot-arm mechanism findings are strictly exploratory. Sequential replays also gave every handover access to terminal-environment validation targets that early online sessions did not have, the 14B and 80B studies overlapped on 16 lineages, and the 32-configuration dissection probed one retrospectively chosen lineage. Prospective randomized trials with sealed targets per handover remain future work.

Source: Tianyi Yu and Lilin Wang, Discussion and Methods, [arXiv:2612.29296v1](https://arxiv.org/abs/2612.29296v1).

## Our state

Knowledge Contract already separates verified source artifacts from admissibility verdicts and relies on independent review rather than self-certification. TENET's orthogonal dual-hash model and per-handover continuity gate map directly onto our contract architecture: tightening an acceptance rule should invalidate downstream approvals without discarding verified raw artifacts, and every handover should block regressive revisions before deployment rather than relying on passive archives. Whether our own multi-cycle contract handovers experience mid-lineage silent regressions is NOT_MEASURED; evaluating dual-hash invalidation and continuity gating is logged as a candidate for our contract runtime.

Source: Tianyi Yu and Lilin Wang, Results and Discussion, [arXiv:2612.29296v1](https://arxiv.org/abs/2612.29296v1).
