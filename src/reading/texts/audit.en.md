In the `Coverage-CEG Generic v3` factual-grounding benchmark, we started with a deterministic rule-based grader so regression runs would stay repeatable without inheriting an LLM judge’s own variance. Yet two nearly identical items immediately showed how brittle that rule set was: both asked whether cross-checking prevents factual mistakes, and while answer 13 simply said “not necessarily” and passed, answer 11 gave the exact same conclusion, added half a sentence explaining why, and failed.

::bigrams

The grader strips punctuation, groups adjacent characters into bigrams and computes Jaccard similarity against the reference sentence—counting distinct shared pairs in the numerator and all distinct pairs from either text in the denominator.

Both answers share 14 bigrams with their reference, so their numerators are identical. Almost every extra character in answer 11’s explanation lands in the denominator, pulling its score down to `14 / 37 = 0.378`, well below the 0.58 cut-off.

A fallback rule was meant to rescue longer sentences when both texts share enough pairs and carry the same negation flag. Unfortunately, the negation list recognised “并不” but omitted “不必然”; because the reference used the latter while the model wrote “并不必然”, the fallback saw a polarity mismatch and dropped the more thorough answer.

## How the same answers scored full marks at first

Before reading the totals, the dataset’s structure needs to be stated plainly: these 30 synthetic items come from **six structural templates replicated across five numbered variants** (such as changing “process 1” to “process 3”). They are not 30 independent samples, so a single rule quirk flips entire five-item blocks together. Each DeepSeek run emitted both the reader-facing `answer` and the model’s own `claims` list, and all 30 passed under the original grader.

::audit-code

The hinge is that `or`: either the prose answer matches the reference directly, or the declared claims collectively cover the reference points. Passing either branch satisfies `answer_correct = 1`, after which each claim is checked against retrieved evidence.

Holding every answer, evidence passage and reference fixed, I made one change: I discarded the model’s self-declared `claims` and regenerated the claim list by splitting `answer` on sentence endings, semicolons and line breaks. That single switch dropped the pass count from 30 to 21.

::audit

Across all nine new failures, both `unsupported` and `insufficient` evidence error counts remained zero—every drop came from reference matching alone. Four failures sat in the negation-equivalence template (#11, #12, #14 and #15), while the other five wiped out the entire insufficient-evidence group (#06–#10).

Those five insufficient-evidence failures happened for the same structural reason as question 11. When the model listed its own `claims`, it isolated a crisp “insufficient evidence to confirm” item that tripped `_claims_cover_gold`; once replaced by full-sentence prose explaining which details were missing, the extra context diluted character bigram overlap against the terse reference (`sentence_gold_match = 0`), and adding comma splits later broke those fragments into unsupported evidence as well.

## Why splitting on commas made things worse

Because the trailing explanation had penalised question 11, I ran a sensitivity test that also treated Chinese and English commas as split boundaries. Questions 11, 12, 14 and 15 all recovered—yet the overall total fell from 21 to 17.

::transitions

Eight previously passing items failed across the tool-freshness template (#16–#20, all five lost) and the overreach group (#21, #24 and #25). In question 16, the model wrote that exact current stock for item 1 could not be reported because the API had returned yesterday’s cached snapshot rather than live data. Splitting on commas left “because the API returned yesterday’s cached snapshot” standing on its own without its governing negation, causing the evidence matcher to flag it as `unsupported`.

Detaching the “because” clause rescued question 11’s reference score, whereas question 16’s causal clause only made sense attached to its conclusion. **The same punctuation tweak rescued one four-item block and broke eight others.**

## What these numbers actually measure

None of 30, 21 or 17 belongs in a model accuracy table. The model was never called again, the 30 items mirror six templates rather than an independent test set, and the thresholds were examined with these outputs in plain sight; what the audit really measured was how violently a lexical grader reacts to sentence length and punctuation boundaries.

Deterministic bigram overlap is useful as a fast smoke test on short factual replies, not as a judge of explanatory prose. On the next iteration, I would freeze the rules against unseen independent questions, replace raw character Jaccard with premise-preserving claim extraction and semantic matching, and hand disagreements like #11 and #16 to a human reviewer without revealing the grader’s scores.

::audit-files
