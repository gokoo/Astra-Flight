Two performance reviews both show 54. One is ready for a grade, the other still needs a rating. Could you tell them apart from a column of totals?

When I built PerfGrid (now EPM) for business-unit performance reviews, I set one requirement for the scoring engine. **Every score should tell us how it was calculated and what still needs a decision.**

## What a blank cell means in PerfGrid

A blank might mean a reviewer has yet to submit, a metric is on hold or its owner has yet to enter a target. Those cases arise at different stages of scoring and need different treatment.

Consider three reviewers grading one item. Two submit 80 and 100 while the third has yet to submit. The mean is 90. If the third submits a zero, the mean drops to 60. PerfGrid counts submitted, non-null scores, so the denominator moves from two to three.

Now combine two items. Delivery quality scores 90 and carries 60% of the weight. The other item carries 40% and is still pending. Skipping it, as we did with the missing reviewer, would give the first item the entire weight and return 90.

::weights

With no other adjustments, an active second item keeps its share of the denominator. Pending input leaves a subtotal of 54 with no final score or grade. An explicit zero gives the same 54, but both items are complete. Only “pause and exclude” removes that item from the denominator, yielding `54 ÷ 0.6 = 90`.

::perf-code

The `_weighted` function returns the weighted sum, active weight and current score. The caller separately checks whether every active item has a score. If the interface received just 54, a reviewer could submit the missing zero without changing anything on screen.

## Checking the formula before returning a zero-target score

For the second item, a zero target earns an agreed 100. Positive targets score by completion rate up to 120. I ran these four cases through PerfGrid’s scoring functions, keeping the first item’s contribution at 54.

::formula-inputs

`_raw_item_score` checks inputs first. A missing target, or a non-zero target without an actual value, keeps the item pending. An explicit zero target allows scoring without an actual value, giving `54 + 100 × 0.4 = 94`. At 130% completion the cap sets item two to 120 for a total of 102.

A zero target can also hide a configuration error until a later month when the formula finally runs. That is why `evaluate_formula` validates the entire Python syntax tree before returning the fixed score. I put an undefined `mystery()` call in a conditional branch. Even with a zero target it raised `FormulaError` immediately.

## Does less code mean an easier delivery?

I can test the arithmetic and the workflow one rule at a time. Designing the metric itself calls for a different question. Does the easiest route to a high score reward the behaviour we want?

For a team turning custom software into a reusable product, I wanted to measure how much effort a second deployment saves. I considered code reuse, custom engineering cost as a share of price and order margin. Take lines of custom code first.

I could move custom logic into configuration tables. The line count would drop, while implementation engineers might spend two extra days tuning parameters. Building a reusable component for two clients, on the other hand, takes more code and tests on the first job. A line-count metric rewards the shortcut.

What about the cost ratio? Assume two orders have identical scope and effort, each requiring ¥80,000 in custom work. Selling one for ¥800,000 and the other for ¥1.6 million moves the ratio from 10% to 5%. Pricing alone changes the engineering score.

::orders

**These orders establish a price difference. To judge reuse, I want to know which tasks disappeared from the second delivery.**

## Which decisions stay with people?

I would track the same capability across two deliveries. What extra work went into reuse the first time? Which steps disappeared the second time? Did the remaining cost fall or simply move from engineering to implementation timesheets?

PerfGrid breaks a rubric into dimensions. A model can read delivery documents and suggest marks with supporting excerpts. The scoring engine’s `AI_ASSISTED` branch reads the confirmed human score and records its `evaluation_id`. Following that record lets a reviewer point out that the cited evidence belongs to an earlier delivery and reuse did not happen this time.

Before adopting a metric, I look for a way to raise the score without improving delivery. The engine can distinguish those two 54s through explicit states. When the answer depends on comparing two deliveries, reviewers need a way to inspect the evidence and revise the judgement.
