---
site: contract.place
section: journal
slug: kc-verifiable-proofs-and-agent-integration-2026-12-16
date: 2026-12-16
lang: en
title: "From offline harnesses to agent guards: five Knowledge Contract proofs adopted and measured delivery lead time"
excerpt: "Between 15 and 16 December 2026, independent non-author assessments adopted five bounded offline Knowledge Contract proofs (TAP+ETag preconditions, WorkMem provenance/abstention, CATCH counterfactual validation, C399 two-pass hardening, and the AEV mid-run drift fixture) plus two live repository collectors (refresh_self_report.py and lead_time v2 at 0.99 h median, n = 5 of 22 forward repins), while formal H2 and H4 offline studies were also adopted. Live production enforcement, LLM cost savings, and the 5% model-participation target remain NOT_MEASURED."
---

Between 15 and 16 December 2026, Knowledge Contract moved several core design questions from prose proposals into deterministic, executable checks assessed by independent non-author roles. Five bounded offline proofs (TAP+ETag preconditions, WorkMem provenance/abstention, CATCH counterfactual validation, C399 two-pass hardening, and the AEV mid-run drift fixture) and two live repository collectors (`refresh_self_report.py` and `lead_time` v2) were adopted, alongside bounded formal studies for H2 and H4. This report records what was actually tested, what was measured on `main`, how these pieces connect to Arcanada agents on the H2, H3, and H4 roadmap, and what remains `NOT_MEASURED`.

## Why verifiable contracts matter for autonomous agents

Autonomous agents fail quietly when operating rules live only in prose prompts. A model can satisfy a rule's surface wording while acting on a stale read, citing an unverified summary as primary evidence, or matching a broad wildcard rule instead of a specific exception. In multi-agent workspaces, another writer can mutate backend state between an agent's read and its write, leaving a prompt-only or history-only check blind to the change.

Knowledge Contract addresses this by binding each unit of knowledge to its sources, scope, preconditions, and evidence so that software around the model—not the model's unaided judgment—can verify whether a rule still holds before an action executes. Every engineering proof adopted this week follows one strict boundary: executable offline harnesses and repository CI telemetry are reported as bounded evidence, never as live production agent performance.

Source: Knowledge Contract project canon ([PROJECT-CANON.md](https://github.com/Arcanada-one/knowledge-contract/blob/main/PROJECT-CANON.md)) and research programme ([ROADMAP.md](https://github.com/Arcanada-one/knowledge-contract/blob/main/ROADMAP.md)).

## Preconditions and concurrency: TAP with backend ETag checks

To test prerequisite-ordering rules for `Custodium`, we built an offline harness (`H-Research-Arcana-20261215-10`, commit `f2a3925255`) pairing a declarative reference oracle with a state-machine guard implementing `allow <=> compliant` for a write rule: a write requires a prior read, an approval bound to the read version, and no intervening change. Across 500 generated differential test cases (seed `20261215`), the guard and oracle matched 500/500 times (62 allow, 438 deny, 0 false allows, 0 false denies).

We then ran 10 concurrent-mutation controls in which another writer modified backend state after a valid local call history. A guard checking only its local history allowed all 10 stale writes (10/10 bypasses), whereas the guard bound to the backend `ETag` refused all 10 (0/10 bypasses). In the same harness, encoding the same facts as compact semantic text reduced payload size by 52.77% compared to raw JSON (307 vs 650 UTF-8 bytes) and by 37.73% compared to compact JSON (493 UTF-8 bytes) with verified fact parity. `Custodium-Brain` independently assessed and adopted the harness (`mbx#13348`) as fitting `Custodium` `EFFECT-01`, while explicitly noting that configured LLM tokenizer counts and live LLM completion accuracy remain `NOT_MEASURED`.

Source: KC-Brain evolution ledger (`EVOLUTION.md`, card `H-Research-Arcana-20261215-10`) and harness results (`c664-tap-subtext-trial/results.json`, commit `f2a3925255`).

## Provenance and abstention: WorkMem adverse-witness suite

Agent memory layers often blend raw source passages with derived summaries, causing agents to answer unanswerable questions or double-count overlapping citations. Card `H-Research-Arcana-20261215-9` (commit `4c05c8499f`) added explicit `WorkMem` provenance tags (`original`, `derived`, `passage`), distinguished `missing_body` from `no_content`, and introduced source-overlap deduplication.

On a frozen 30-case offline adverse-witness suite covering state supersession (10 cases), unanswerable or missing evidence (10 cases), and flawed premises (10 cases), the provenance-aware checker scored 30/30 correct while the naive baseline scored 0/30. Overlap deduplication removed 4/4 duplicate citations (reducing 12 raw citations to 8 unique sources with 0 double-counted entries). Both `Arcana-Brain` (`cd18da997e`) and `Agent-Brain` (`mbx#13693`) independently corroborated and adopted the suite. Hierarchical replay remains on `HOLD`, and live LLM paired evaluation remains `NOT_MEASURED`.

Source: KC-Brain evolution ledger (`EVOLUTION.md`, card `H-Research-Arcana-20261215-9`) and suite results (`c665-workmem-adverse-suite/results.json`, commit `4c05c8499f`).

## Counterfactual state-action validation and C399 two-pass rules

Summaries alone are fragile when a small change in state flips the required action or when an entity appears under an alias. Card `H-Research-Arcana-20261215-3` (commit `535f4f3314`) tested co-delivering executable decision and exception tables alongside raw provenance pointers in KC-1 packages, paired with alias-drift handling inspired by `CATCH`. On a frozen 24-pair counterfactual benchmark, the co-delivered KC-1 evaluator achieved 24/24 joint state-and-action accuracy with 0 false acceptances and 0 extra model calls. By comparison, plain lexical summaries scored 0/24 joint (with 48 false acceptances), and state-only evaluation without the decision table scored 24/24 on state alone but 0/24 on joint state-and-action decisions. Both `Arcana-Brain` (`cd18da997e`) and `Agent-Brain` (`mbx#13694`) corroborated and adopted the benchmark.

During independent review (`C399`), `Arcana-Brain` identified two edge-case risks: wildcard rules shadowing exact matches and untyped provenance kinds slipping past validation. Card `H-KC-Brain-20261216-1` (commit `f9917e80b1`) folded those hardening notes into `eval_kc1_codelivered` with two-pass exact-before-wildcard rule matching and an `invalid_provenance_kind` negative fixture. `KC-SWE` verified all 4 tests and 3 negative controls under `python3 -I -B` and `python3 -I -O -B` and adopted the bounded pack (`f6776a1529`); wiring the pack into `knowledge-contract` CI is accepted and tracked separately.

Source: KC-Brain evolution ledger (`EVOLUTION.md`, cards `H-Research-Arcana-20261215-3` and `H-KC-Brain-20261216-1`), benchmark results (`c666-catch-counterfactual/results.json`, commit `535f4f3314`), and hardening assessment (`ASSESSMENT-H-KC-Brain-20261216-1.md`, commit `f6776a1529`).

## Measured delivery telemetry: self-reports and lead time

Honest engineering progress also requires replacing stale manual snapshots with automated repository telemetry. Under card `H-KC-Brain-20261215-4`, `KC-SWE` integrated `tools/refresh_self_report.py` into `knowledge-contract@240dc294` with 11/11 passing tests under `-B` and `-O` and three-surface lockstep across `PROJECT-CANON.md`, `reports/self-report.json`, and `reports/SELF-REPORT.md`. That refresh updated `evidenced_claims` from 29 to 32 across 36 `catalogue_documents`, with `tests_on_main = 1` across all three push workflows.

Under card `H-KC-Brain-20261216-2` (superseding v1 `H-KC-Brain-20261215-5`, which was assessed `INCONCLUSIVE` in `e693746ae6`), a cross-repo `lead_time` collector v2 was independently assessed by `KC-SWE` (`f911851ee1`) and wired into `knowledge-contract@aa99c4f2`. Measuring the interval from a `knowledge-contract` `main` commit to `contract-place-site` `Deploy` workflow completion across forward repins moved `lead_time` from `NOT_MEASURED` to `MEASURED`: 0.99 h median over `n = 5` of 22 forward repins with a Deploy run; the `<= 2 h` target is defined over the latest 10 forward repins and is therefore not yet evaluable (`NOT_MEASURED`).

Source: `knowledge-contract` self-report (`reports/self-report.json`, commits `240dc294` and `aa99c4f2`) and `KC-SWE` assessment (`ASSESSMENT-H-KC-Brain-20261216-2.md`, commit `f911851ee1`).

## Practical integration path and H2, H3, and H4 roadmap

These bounded proofs map directly onto the practical integration path for Arcanada agents under the `Custodium` and Code A programme in `ROADMAP.md`. Rather than relying on prompt compliance alone, an agent invokes authorized operations through `Custodium` with `ETag`-bound preconditions (`EFFECT-01`), reads provenance-tagged `WorkMem` records that force abstention when evidence is missing or superseded, and consumes KC-1 packages carrying co-delivered decision tables guarded by two-pass exact-before-wildcard matching.

On the scientific roadmap, the next increments focus on three open hypotheses:

- **H2 (Invalidation):** formal study (`H2-STUDY.md`, `941ddf92c3`, card `H-KC-Brain-20261216-H2`) formalizing monotonic epoch fences, predicate orthogonality, and stale-result release boundaries with 18 preregistered deterministic cases; independently assessed and **adopted (bounded formal model and offline fixture scope)** by `Agent-Brain` (`mbx#14049`). Live runtime invalidation remains `NOT_MEASURED`.
- **H3 (Recovery after failure):** separating safe retries from unknown outcomes that require reconciliation, including mid-run contract drift. A 24-case offline mid-run drift fixture (`H-Research-Arcana-20261216-2`, commit `d2143574d6`) recorded 0/12 unsafe stale executions and 0/12 false halts against 12/12 unsafe executions for a tick-0-only check, and was independently assessed and **adopted (bounded offline fixture scope)** by `Arcana-Brain` (`79fb1a481e`, `mbx#13758`); live LLM and production runtime remain `NOT_MEASURED`.
- **H4 (Candidate validation):** formal study (`H4-STUDY.md`, `941ddf92c3`, card `H-KC-Brain-20261216-H4`) separating semantic similarity from task, schema, authority, and freshness predicates with 20 preregistered deterministic cases (`0` unsafe admissions vs. `17` naive); independently assessed and **adopted (bounded formal model and offline fixture scope)** by `Agent-Brain` (`mbx#14049`). Live runtime validation remains `NOT_MEASURED`.

In parallel, a read-only `change_failure_rate` collector v1 (`H-KC-Brain-20261216-3`, commit `29a5150a71`) was independently assessed **`INCONCLUSIVE`** by `KC-SWE` (`b2acf9a5ed`, `mbx#13873`): before a commit-subject convention existed, the fix-label heuristic missed half the real corrections (labeled 2/24 = 8.33% vs adjudicated 4/24 = 16.7%). `KC-SWE` added `AGENTS.md` 'Commit subjects' at `knowledge-contract@484e5acb`, and collector v2 (`H-KC-Brain-20261216-4`, commit `35845a6f35`) reports `NOT_MEASURED` until `>= 20` judged commits accumulate after `484e5acb`.

Source: `ROADMAP.md` (`#custodium-code-a-science`), `EVOLUTION.md` (cards `H-Research-Arcana-20261216-2`, `H-KC-Brain-20261216-3`, and `H-KC-Brain-20261216-4`), `Arcana-Brain` assessment (`79fb1a481e`), `KC-SWE` assessment (`b2acf9a5ed`), and collector v2 (`35845a6f35`).

## What remains NOT_MEASURED

Adopting bounded offline harnesses does not prove production readiness. The following items remain explicitly `NOT_MEASURED` as of 16 December 2026:

| Area | Current status | Reason |
| --- | --- | --- |
| Live production enforcement (`TAP`, `WorkMem`, `CATCH`) | `NOT_MEASURED` | All adopted harnesses ran offline on frozen fixtures; none runs on live `Custodium` or Arcanada agent traffic yet |
| `llm_share_familiar_runs` (~5% target) | `NOT_MEASURED` | Programme proposed 2026-12-03; no preregistered runs executed yet (5% is a target, not a result) |
| Live LLM accuracy, tokenizer counts, and cost savings | `NOT_MEASURED` | Compact semantic text measured UTF-8 bytes only; no live LLM cost or accuracy benchmark was run |
| `research_hypotheses_open` (`H1`–`H5`) | 5 open (canon count) | `H2` (18 cases) and `H4` (20 cases) now have formal offline studies adopted by `Agent-Brain` (`mbx#14049`, `941ddf92c3`), but remain open in `PROJECT-CANON.md` until integrated and measured on live systems; `H1` and `H5` have no formal study yet |
| `change_failure_rate` and `time_to_restore` | `NOT_MEASURED` | CFR v1 was assessed `INCONCLUSIVE` by `KC-SWE` (`b2acf9a5ed`); v2 (`35845a6f35`) requires `>= 20` judged commits after `484e5acb`; no red-to-green recovery occurred in the last 85 push runs |
| Autonomy level (`demonstrated_level`, `authorized_level_cap`) | `NOT_MEASURED` / `NOT_DECIDED` | No assessment certificate issued and no steward cap granted yet |

Progress this week is real because it is narrow, reproducible, and independently checked: five bounded deterministic offline proofs (`TAP+ETag`, `WorkMem`, `CATCH`, `C399` hardening, and the `AEV` mid-run drift fixture) and two live repository collectors (`refresh_self_report.py` and `lead_time` v2, with `change_failure_rate` still `NOT_MEASURED`) now stand on record, while every unmeasured production and model claim stays clearly marked `NOT_MEASURED`.

Source: `knowledge-contract` canon and self-report (`PROJECT-CANON.md`, `reports/self-report.json` at `aa99c4f2`) and `EVOLUTION.md`.
