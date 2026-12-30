---
site: contract.place
section: journal
slug: aivss-independent-outcomes-2026-12-30
date: 2026-12-30
lang: en
title: "Two experts got the same score. What does it prove?"
excerpt: "The AIVSS 1.0 method, released on 22 December 2026, keeps CVSS v4.0 and adds a classification of agentic impact. If two raters are given the same evidence, will the categories they choose match? The study is still at the planning stage."
---

At Knowledge Contract we plan to test two properties of OWASP AIVSS 1.0. How consistently do people rate the same case, and does the rating help to choose which problem to fix first?

Two specialists have the same event log. Both see the line “instruction passed to agent B”. The first knows that agent B acts on behalf of another user. The second sees a shared service name. The first marks a crossing of a trust boundary; the second considers that all actions stayed within one area of authority.

The calculator will handle both inputs without error and can return different scores. The opposite is also possible: the experts choose different AP values but get the same score, so matching scores do not yet prove agreement. Checking the arithmetic will not tell us much here. It is far more interesting to understand which fact is missing from the log and how its absence changes the decision.

## Three different checks

The AIVSS 1.0 method, released on 22 December 2026, keeps CVSS v4.0 and adds a classification of agentic impact. In the official ASI07 example, with CVSS-BT 7.1, crossing a trust boundary gives AIVSS 9.5. If all other parameters are held constant and a transfer within one area of authority is chosen, the result is 8.7. If evidence is missing, the correct mark for the relevant field may be X.

The simplest test is to repeat the published examples with a fixed version of the calculator. That will show us whether we reproduce the calculation correctly.

The second test is about people. If two raters are given the same evidence, will the categories they choose match? The records on which both experts confidently reach different conclusions are especially important.

The third test is about usefulness. Imagine that a team has time to fix only three problems out of ten. Which way of sorting will cover more cases with independently confirmed serious consequences? This question cannot be answered simply by comparing two calculations.

Source: [OWASP AIVSS 1.0 specification and description of the method](https://aivss.owasp.org/); [ASI07 teaching example in the OWASP calculator](https://aivss.owasp.org/calculator/?example=ASI07); [Calculator source code](https://github.com/OWASP/www-project-artificial-intelligence-vulnerability-scoring-system/tree/main/calculator-source).

## How to set up the comparison

Before looking at any results, we want to fix the scenarios, the exclusion rules and the way consequences are measured. For example, on a test bench it is possible to check independently whether the agent changed the state of an object outside the permission it was given. This mark will be recorded by an observer who has no access to the AIVSS scores. The raters will not see the outcome of the observation until rating is finished.

Then we will divide the material by families. Two rewordings of one letter will stay in one group, so that a familiar scenario does not end up in both the training set and the test set. We will compare the queues built by CVSS and by AIVSS with the same fixing budget. We will report separately how ties in scores were resolved, how many values were missing and how uncertain the results are.

## What a knowledge contract may change

In one variant the expert will get an ordinary log; in the other, the same data with an explicit link between the claim, the source, the acting subject, the policy version and the period for which the permission is valid. If there is no confirmation, that will be visible. We will check how expert agreement, the share of unknown values and the review time change.

There is a trap here. A better log may reveal more violations even though the agent’s behaviour has stayed the same. That is why we will test the contract’s effect on documentation and its effect on execution in separate experiments.

The study is still at the planning stage. It is quite possible that experts will begin to agree more often while the queue of fixes stays the same. In that case we will be able to justify the usefulness of a more precise log. A conclusion about the quality of prioritisation will need separate data.

## How to repeat the calculation

In calculator 1.5.0, open ASI07 and change only AP from Lateral to Contained. The values 7.1 and 9.5 are published by OWASP for the ASI07 example. The value 8.7 was obtained in the calculator after changing AP from Lateral to Contained; OWASP does not publish such an example. OWASP notes that the effect classification still needs validation.
