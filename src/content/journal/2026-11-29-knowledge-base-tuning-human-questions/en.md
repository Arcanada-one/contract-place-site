---
site: contract.place
section: journal
slug: knowledge-base-tuning-human-questions-2026-11-29
date: 2026-11-29
lang: en
title: "Knowledge-base tuning: structures tuned on model-written questions scored higher on average on held-out questions of that kind, while plain source passages scored higher than either on human questions"
excerpt: "A paper rebuilds a knowledge base after each structural edit and keeps the edit when answers to model-written learning questions improve. On held-out generated questions, mean Answer F1 rose from 50.61 to 55.06 for knowledge cards and from 35.33 to 48.24 for a graph schema. On 293 human questions about the same papers, cards fell from 35.56 to 32.67, the schema rose from 28.97 to 30.07, and retrieving source passages under the same budget scored 37.03. We reproduced nothing."
---

In Masahiro Kato's paper, a knowledge base whose structure is edited to answer model-written questions better scored higher on average on other questions of that kind; on questions written by people, the change was small or negative. Over five documents, each a bundle of ten research papers, mean Answer F1 on held-out generated questions rose from 50.61 to 55.06 for knowledge cards and from 35.33 to 48.24 for a graph schema. On human questions about the same papers, cards fell from 35.56 to 32.67 and the schema rose from 28.97 to 30.07. A baseline that retrieves plain source passages under the same budget scored 37.03 on the human questions, above both updated structures. The figures are the author's, from arXiv 2611.34841v1 (25 November 2026); we reproduced nothing.

## How the method edits a structure

The structure is either a list of card types or a graph schema of entity and relation types. In each of five rounds, a model reads up to ten failed learning questions with their expected and actual answers and the items the answerer received, and proposes one complete new structure. The knowledge base is rebuilt from the papers under it, the learning questions are answered again, and the proposal is adopted only when mean learning F1 increases.

The name "gradient descent" refers to a derivative, not to training a network. If an edit is drawn with some probability and the current structure is kept otherwise, the expected loss is a mixture, and the measured loss change of the edit is its derivative with respect to that probability.

Source: Masahiro Kato, "Knowledge-Base Gradient Descent: Self-Structuring Learning through Question Answering", Sections 3 and 4.4, [arxiv.org/abs/2611.34841v1](https://arxiv.org/abs/2611.34841v1).

## What was measured, and on which questions

The papers come from the Qasper dataset. Each document has 40 learning questions and 10 held-out generated questions; a model wrote all of them from a paper's title and abstract, and a separate reference-writing step on the same reported model alias, reading the full paper, wrote the expected answers. The 293 human questions carry Qasper's own annotations and were used only for evaluation. The two evaluation sets therefore differ both in the questions and in who wrote the reference answers.

Each document's items are indexed together, but BM25 ranks only the items of the paper named in the question and passes them to the answerer within 1,000 units, where a unit is a word, a number or any other non-space character. Scoring is the official Qasper Answer F1, the best match over the reference answers, averaged over each paper's questions, then over papers, then equally over the five documents.

Source: Masahiro Kato, "Knowledge-Base Gradient Descent: Self-Structuring Learning through Question Answering", Sections 4.1 to 4.5, [arxiv.org/abs/2611.34841v1](https://arxiv.org/abs/2611.34841v1).

## Gains on questions like the learning set

Mean learning F1 rose from 56.46 to 58.90 for cards and from 43.31 to 59.04 for schemas. Of 25 proposals per representation, 6 card and 14 schema proposals were adopted, none in the fifth round. On held-out generated questions, schemas improved in every document, by 5.46 to 20.66 points, and cards in three of the five; in document 1 no card proposal was adopted.

The paper gives a 95% percentile bootstrap interval for each document, from paired resamples of its ten papers. Only three exclude zero: the schema gains on generated questions in documents 3 and 5, and the card decline on human questions in document 2. No interval or test is stated for the five-document means.

Source: Masahiro Kato, "Knowledge-Base Gradient Descent: Self-Structuring Learning through Question Answering", Sections 4.5 and 4.6, Tables 1, 2 and 3, [arxiv.org/abs/2611.34841v1](https://arxiv.org/abs/2611.34841v1).

## Human questions and the source-passage baseline

The source-passage baseline splits paragraphs into passages of at most 100 units, prefixed with the section name. It scored 37.03 on human questions, above both updated structures, and 46.71 on generated ones, below both. Over the 293 human questions, the card updates raised the F1 of 53 and lowered 66; the schema updates raised 80 and lowered 73.

On a subset of 37 human questions whose annotations are all Unanswerable, the baseline scored 86.5, both initial structures 78.4 and both updated structures 70.3. The author concludes that learning questions should be drawn from the questions the application will receive.

Source: Masahiro Kato, "Knowledge-Base Gradient Descent: Self-Structuring Learning through Question Answering", Sections 4.5 and 4.6, [arxiv.org/abs/2611.34841v1](https://arxiv.org/abs/2611.34841v1).

## Two examples, and no breakdown

Section 4.6 shows two different reasons a human-question score can fall. In the card structure of document 2, the cards passed for a question on the definition of hate speech no longer included the definition, and F1 fell from 82.61 to 0. In the schema of document 5, an updated answer on data augmentation named the same technique in a shorter, hyphenated wording, and the scorer's tokenisation gave it 0 against 100 for the earlier answer; that one question accounts for 1.67 of the document's 3.34-point decline. The paper does not count how many of the lowered human answers come from lost evidence and how many from scoring of equivalent wording.

Source: Masahiro Kato, "Knowledge-Base Gradient Descent: Self-Structuring Learning through Question Answering", Section 4.6, [arxiv.org/abs/2611.34841v1](https://arxiv.org/abs/2611.34841v1).

## What the study does not establish

All evaluation questions concern the same papers the structure was learned on; no transfer to unseen documents is tested. The bootstrap intervals describe variation across papers, not across repeated builds: each distinct model request has one saved response, reused whenever it recurs, so run-to-run variance is not measured. Answer F1 can penalise an equivalent paraphrase, as the example above shows. The paper reports no rebuild cost, no check of whether the models had seen Qasper, and no release of code or data.

Source: Masahiro Kato, "Knowledge-Base Gradient Descent: Self-Structuring Learning through Question Answering", Sections 4.4 to 4.6 and Appendix B, [arxiv.org/abs/2611.34841v1](https://arxiv.org/abs/2611.34841v1).

## Why the question matters, and where we stand

The paper makes no claim about Knowledge Contract. The question it raises applies to anyone who maintains a knowledge base under tests: a structure accepted because a test score rose may serve that test's kind of question and lose answers to others. In this study, the held-out generated score and the human score moved in opposite directions for cards, and the source-passage baseline scored above both updated structures on human questions.

Not integrated, not implemented, not tested, nothing reproduced. On hold as a reference. Every number above is the author's.

Source: Masahiro Kato, "Knowledge-Base Gradient Descent: Self-Structuring Learning through Question Answering", Abstract and Section 5, [arxiv.org/abs/2611.34841v1](https://arxiv.org/abs/2611.34841v1).
