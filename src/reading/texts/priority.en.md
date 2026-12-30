I gave the staffing algorithm in Lingshu iHR two skill profiles. Next month’s order-system migration needs one engineer to move the backend API and another to reconcile the ledgers. How would you assign them?

::team-skills

I put the API first. Cen scored 86 and Fang 76. Cen got the slot and Fang became the alternate. For reconciliation the selection function returned `shortage: 1`.

For the second run I swapped just the order of the roles. **Cen took reconciliation, Fang took the API, and both slots were filled.**

Both runs used the same profiles, high priority and the same two Lingshu functions, `rank_candidates` and `suggest_team`. Why did changing the order fill an extra slot?

## You can only spend an 86 once

For the API role, high priority gives skills a 65% weight. Medium priority shifts 15 percentage points from skills to availability. With more time free, Fang would overtake Cen 79 to 75 at medium priority.

::ranking

Under high-priority weights, Cen scores `100 × (0.65 × 1 + 0.15 × 0.30 + 0.20 × 0.80)`, rounding to 86—ten points ahead of Fang. If I only needed one backend developer, that ordering would be spot on.

The snag is that only Cen’s profile lists reconciliation experience, and the culprit sits on the final line of the loop in `team.py`.

::team-code

After filling each role, the function adds the chosen IDs to `taken` and filters them out before scoring the next role. By the time the loop reaches reconciliation, Cen is not even on the ballot.

::assignment

When `TeamBuilder.tsx` receives a shortage it suggests training, hiring or a loan from another team. I would first explain the conflict in plain language. “Reconciliation is open. Its only candidate, Cen, has been assigned to the API.” Then I would offer the swap before asking anyone to hire.

## Why starting with the scarcest role still breaks

One small change is to sort roles once by the number of eligible candidates. Reconciliation has one and the API has two. Tackling reconciliation first fixes the opening case. Four people and four roles are enough to break that rule.

::scarcity

A dash means ineligible and ties go in alphabetical order. Slots 1, 2, 3 and 4 take D, C, A and B. Sort by initial candidate count and the order becomes 1, 2, 4, 3. Slot 4 claims the higher-scoring A. That leaves slot 3 with all its candidates A, C and D already taken. B cannot cover it.

What if we count the remaining candidates again after every pick? Consider three slots.

> Slot 1 can take A or C, while slots 2 and 3 can each take A or B, with A scoring highest on every slot.

All three slots start with two options. If the tie goes to slot 1, it takes A and leaves the other two fighting over B. Reassigning slot 1 to C frees A for one of them. This chain of alternating available and occupied links that fills an extra slot is an **augmenting path**. In the four-person case, slot 3 takes A from slot 4 and B fills slot 4.

::reroute

## What should the matcher optimise first?

In a separate prototype I maximised filled slots first and total score second. Three people, three roles and three cell values (ineligible, 1 or 2) give `3⁹ = 19,683` matrices. Compared with exhaustive enumeration, request order underfilled 4,600 matrices. Sorting once cut that to 672. Counting again at each step still missed 192. Min-cost max-flow using augmenting paths matched both objectives in every case. The script `matching.py` reproduces this test.

Now change the opening scores. Cen still scores 86 on the API but only 1 on reconciliation. Fang scores 1 on the API. If a score of 1 qualifies, the objective **trades an 86-point API assignment for two 1-point placements**.

Before bringing global matching into the product, I would ask the hiring team to define what someone needs to work independently. Requirements determine who can enter the pool. Additional skills rank eligible candidates. When several roles compete for one engineer, I would show the vacancies, score trade-offs and support each plan requires so the manager can decide which role to leave open.

::match-files
