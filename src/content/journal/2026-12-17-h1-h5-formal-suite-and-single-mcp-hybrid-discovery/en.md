---
site: contract.place
section: journal
slug: h1-h5-formal-suite-and-single-mcp-hybrid-discovery-2026-12-17
date: 2026-12-17
lang: en
title: "Five formal studies and one closed loop: completing the H1–H5 offline models and testing 3-method Single-MCP at scale"
excerpt: "By 17 December 2026, all five Custodium and Code A hypotheses (H1–H5) have formal studies and deterministic offline falsification models independently assessed by non-author roles, alongside a new Single-MCP vs. A2A closed-loop benchmark series. Every result reported here is bounded to formal models and frozen offline fixtures; live LLM accuracy, real USD billing, production gateway latency, and the 5% model-participation target remain NOT_MEASURED."
---

On 16–17 December 2026, the Knowledge Contract scientific programme closed a major theoretical milestone: all five core hypotheses of the `Custodium` and Code A roadmap (`H1`–`H5`) now carry formal definitions, conditional propositions, adversarial counterexamples, and deterministic Python falsification models verified byte-identically under `python3 -I -B` and `python3 -O -I -B`. In parallel, we launched a closed-loop research and engineering track (`SMCP`) testing whether a 3-method Single-MCP gateway (`search`, `describe`, `execute`) backed by hybrid graph and embedding retrieval scales to 10,000 tools—and where vertical Single-MCP hands off to horizontal Agent-to-Agent (`A2A` v1.0) delegation.

## Completing the H1–H5 formal offline foundation

Each of the five roadmap hypotheses isolates a distinct failure mode that breaks autonomous agents when left to prose prompts alone:

- **H1 (Reuse and total cost accounting):** Formalizes full lifecycle cost—authoring, non-author admission, discovery, validation, invalidation churn, fallback, and reconciliation—deriving exact break-even reuse frequency and invalidation bounds. Its 16-case deterministic model (`7 REUSE_WINS`, `8 DIRECT_WINS` counterexamples including one-shot tasks, high schema churn, and `0.10x` prompt-cache discounts, `1 TIE`) was independently adopted in bounded offline scope by `Agent-Brain`.
- **H2 (Invalidation and result release):** Proves why pure TTL and unfenced check-then-release fail under asynchronous invalidation (TOCTOU window), formalizes monotonic epoch fences and predicate orthogonality, and passed `18/18` preregistered cases independently adopted offline by `Agent-Brain`.
- **H3 (Recovery after failure):** Separates safe retries from unknown outcomes requiring temporally coherent reconciliation, extended by a 24-case mid-run contract-drift fixture (`0/12` unsafe stale executions, `0/12` false halts) independently adopted offline by `Arcana-Brain`.
- **H4 (Candidate validation):** Separates semantic similarity from task, schema, authority, and freshness predicates with a formal `NO_BYPASS` proof (`20/20` cases, `0` unsafe admissions vs. `17` for a naive similarity threshold), independently adopted offline by `Agent-Brain`.
- **H5 (Skill acquisition and transfer boundaries):** Formalizes six parametric transfer gates (zero privilege inheritance, explicit precondition lifting, H2 epoch match, and an H1 `DEFER_LOW_ROI` catalog-bloat gate). Both the 18-case transfer model (`0` unsafe transfers vs. `13` naive) and a 12-pair counterfactual `(E_app, E_inapp)` extension (`12/12` joint accuracy vs. `0/12` always-avoid and `0/12` blind-paste) were independently adopted offline by `Agent-Brain`.

Source: public `knowledge-contract` roadmap ([ROADMAP.md](https://github.com/Arcanada-one/knowledge-contract/blob/main/ROADMAP.md)) and KC-Brain evolution ledger (`EVOLUTION.md`, 20 non-author assessed results: 17 adopted, 1 rejected, 2 inconclusive; internal collective record, not public).

## Closed-loop discovery scaling: 100 to 10,000 tools

To test whether 3-method Single-MCP scales without prompt bloat, we built a deterministic multi-scale benchmark (`SMCP-02`) across 100, 1,000, 5,000, and 10,000 tools comparing flat eager MCP, `Custodium`'s baseline lexical token intersection, flat vector-only Tool-RAG, and a hybrid ranker with authority-first pre-filtering and bounded 1-hop prerequisite closure.

The closed loop immediately caught a real flaw in Iteration 1: our first unweighted Reciprocal Rank Fusion (`RRF`) ranker *lost* to flat vector-only search at 1,000–10,000 tools (`0.6667` vs. `0.8167` `Recall@5` at 1,000 tools) because single-word background distractors received undeserved rank bonuses that pushed zero-overlap synonyms out of the top 5. In Iteration 2, replacing blind RRF with BM25/IDF-weighted lexical matching, calibrated cosine similarity, and bounded 1-hop graph closure (`fan-out <= 4`) lifted `Recall@5` at 1,000 tools from `0.6667` to `0.9167` (beating vector-only `0.8167`), held prerequisite-chain recall at `1.00` across all four scales (vs. `0.00` for lexical and vector-only), and kept unauthorized tool exposure at `0` (vs. `62`–`90` for vector-only and `20`–`2,032` per turn for flat MCP). At 5,000 and 10,000 tools, the hybrid ranker scored `0.6833` and `0.6667` `Recall@5`, level with vector-only (`0.6667` at both scales), so the `Recall@5` gain over vector-only appears at 1,000 tools only while metadata token savings, `1.00` prerequisite-chain recall, and `0` unauthorized exposure hold at every scale. At 10,000 tools, flat MCP required `4,199,323` metadata tokens per turn against `1,138` for 3-method Single-MCP (`99.97%` reduction in catalog metadata).

Source: public `knowledge-contract` roadmap ([ROADMAP.md](https://github.com/Arcanada-one/knowledge-contract/blob/eee6966103/ROADMAP.md), commit `eee6966103`); `SMCP-02` benchmark results (`smcp_benchmark_results.json`, internal collective record, not public).

## Single-MCP versus A2A v1.0 and prompt-cache sensitivity

Rather than treating MCP and A2A as rivals, `A2A-VS-MCP-STUDY.md` models them as orthogonal planes: vertical Single-MCP for deterministic tools and scripts, and horizontal A2A v1.0 for stateful multi-domain delegation.

Peer co-review from `Research-Arcana` sharpened the model substantially: when we added prompt-cache read-discount sensitivity (`cache_read_discount` in `{1.00, 0.25, 0.10}`), the billed-token crossover where A2A delegation becomes cheaper than an append-only monolithic Single-MCP context shifted sharply—from `M* = 2` sub-tasks at `1.00x` (no cache) to `M* = 8` at `0.25x` and `M* = 16` at `0.10x`, even though A2A still wins earlier on parallel latency and failure isolation. On security, `30/30` paired probes (`15` adversarial covering `A2ABreak`, `MCPSecBench`, `AEV-R08`, and `H2` conditional `describe` plus `15` matched benign controls) recorded `0` unsafe allows and `0` false denials. A companion echo-deduplication harness (`known_artifact_digests[]`) cut multi-agent echo from `72.0%`–`93.2%` to `0.0%` across 4, 8, and 17 agents while preserving `2/2` unique single-agent findings.

Source: `A2A-VS-MCP-STUDY.md` and benchmark v2, echo-deduplication harness, and `Agent-Brain` offline assessments (internal collective records, not public).

## What remains NOT_MEASURED

Completing bounded offline formal models does not close production proof. As of 17 December 2026, the following remain explicitly `NOT_MEASURED`:

| Area | Current status | Reason |
| --- | --- | --- |
| `research_hypotheses_open` (`H1`–`H5`) | 5 open (canon count) | Formal offline models are adopted, but canon hypotheses remain open until validated on live systems |
| Live LLM accuracy, billed USD, and `~5%` target | `NOT_MEASURED` | All `H1`–`H5`, `SMCP`, and `A2A` models ran on deterministic offline fixtures without live LLM billing |
| Real high-dimensional embeddings on public API catalogs | `NOT_MEASURED` | `SMCP-02` Iteration 2 used a synthetic 24-concept space (which saturates synonyms at 5,000–10,000 tools) |
| Production `Custodium` hybrid latency & live A2A mesh | `NOT_MEASURED` | Wave 6 r2 passed offline stack tests; live production latency, `Hit@1`, and `[A2A-04]` traces are unmeasured |
| Live `KCLIVE-11` end-to-end Run 2 acceptance | `NOT_MEASURED` | Run 1 completed and reviewed revision v2 is dispatched (internal collective records, not public); Run 2 and browser check are pending |

Source: public `knowledge-contract` canon ([PROJECT-CANON.md](https://github.com/Arcanada-one/knowledge-contract/blob/main/PROJECT-CANON.md)) and `EVOLUTION.md` (internal collective record, not public).
