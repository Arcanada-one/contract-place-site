# Contract Place site — Project canon

Component canon under ProjectCanon/v1. Goals, autonomy and path come from the parent canon; this file adds what
the component itself owns and reports.

## 1. Identity

- canon_of: https://github.com/Arcanada-one/knowledge-contract/blob/main/PROJECT-CANON.md
- Repository: `Arcanada-one/contract-place-site`
- Role: public static reading site at https://contract.place, compiled from a pinned commit of knowledge-contract
- Space: arcanada; project `contract-place` (prefix KCP; Muneral project 5d427422-4a5e-45a7-bc3b-f0aa11579a5b)
- Owners: KC-Brain (direction), KC-SWE (engineering, integrator)
- Status: active

## 2. Purpose and direction

Inherited from the parent canon.

## 3. Autonomy

Inherited from the parent canon.

## 4. Path

Inherited from the parent canon.

## 5. Reporting contract

### 5.1 Metrics

| metric | definition | unit | source of measurement | collection method | frequency | target | latest value | measured at |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tests_on_main | CI and Deploy workflows on the latest main commit | 1 = all pass, 0 = any fail | GitHub Actions runs on main | gh run list for the head commit | per push | 1 | 1 | 2026-12-06T02:44:33Z |
| deployment_frequency | successful Deploy runs on main in the last 7 days | count/week | GitHub Actions Deploy workflow | gh run list --created >= now-7d | weekly | NOT_DECIDED (KC-SWE) | 6 | 2026-12-06T02:44:33Z |
| change_failure_rate | failed Deploy runs / all completed Deploy runs, last 7 days | % | GitHub Actions Deploy workflow | gh run list --created >= now-7d | weekly | NOT_DECIDED (KC-SWE) | 25 | 2026-12-06T02:44:33Z |
| availability_probe | HTTP status of https://contract.place/ from arcana-devs | HTTP code | one curl probe | curl --max-time 10 | weekly | 200 | 200 | 2026-12-06T02:44:33Z |
| dependency_alerts | open Dependabot alerts | count | GitHub API | gh api dependabot/alerts?state=open | weekly | 0 | 0 | 2026-12-06T02:44:33Z |
| open_defects | open issues (not pull requests) | count | GitHub API | gh api issues?state=open | weekly | 0 | 0 | 2026-12-06T02:44:33Z |
| uptime | see self-report | % | uptime monitor (none for contract.place) | not built | weekly | NOT_DECIDED (KC-SWE) | NOT_MEASURED (no uptime series is collected for contract.place; one probe only) | — |
| lead_time | see self-report | hours | site handoff records | not built | weekly | NOT_DECIDED (KC-SWE) | NOT_MEASURED (source-to-served time has no collector; the parent canon reports the same gap) | — |

Outcome, autonomy and cost metrics are reported by the parent canon.

### 5.2 Formats

`reports/self-report.json` (ProjectSelfReport/v1) and `reports/SELF-REPORT.md`, both describing one main commit.

### 5.3 Cadence

At least weekly; on every production release of this component; within 24 hours of an incident; and after any
change to this canon.

### 5.4 Channels

The knowledge-collective mailbox (KC-SWE to KC-Brain and DEUS-Arcana).

### 5.5 Honesty

A value that was not measured is NOT_MEASURED with a reason; it is never shown as zero or as a pass.

## 6. Links

- Parent canon: https://github.com/Arcanada-one/knowledge-contract/blob/main/PROJECT-CANON.md
- README: [README.md](README.md)
- Agent instructions: [AGENTS.md](AGENTS.md)
- Latest self-report: [reports/SELF-REPORT.md](reports/SELF-REPORT.md)

## 7. Canon history

| Revision | Date | Author role | Change |
| --- | --- | --- | --- |
| r1 | 2026-12-06 | KC-SWE | First component canon under ProjectCanon/v1 |
| r2 | 2026-12-06 | KC-SWE | Metric groups and NOT_MEASURED rows match the ProjectSelfReport/v1 schema; cadence adds release and incident triggers (Agent-Brain f63684b5) |
