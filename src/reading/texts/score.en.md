Type `(80.385).toFixed(2)` into a JavaScript console and you get `"80.39"`, yet running the exact same `toFixed(2)` on an identical average computed from three judges’ ratings gave me `"80.38"`. That 0.01 split surfaced in my online interview scoring system, where the live dashboard and the sign-off sheet calculated totals independently—and before asking any panel member to sign, both views had to agree on the number.

::rounding

## Behind a 0.01 discrepancy: three separate ways to calculate one score

A naive regression test like `expect(format(80.385)).toBe("80.39")` stays green even on the buggy build. Reproducing the first row in Figure 01 requires starting from all twelve individual criterion ratings.

::decimal

To lock down the boundary, I constructed the panel above: judges A and B score 80 across all four criteria, while judge C’s weighted subtotal is 81.155, giving an exact equal-weight mean of 80.385. In production, however, each judge’s weight was stored as `0.3333`, so the code multiplied each subtotal by `0.3333`, summed them and divided by `0.9999`. Factors that cancel cleanly on paper drifted by `1.42 × 10⁻¹⁴` in IEEE-754 `Number` arithmetic—just enough to cross the rounding tie, meaning **the discrepancy was already locked in before `toFixed(2)` ever ran**.

In the 11 September fix, I moved the dashboard API onto `Prisma.Decimal` arithmetic, preserving full precision across dimension subtotals and rounding half-up only once after dividing by the weight sum. That also sidesteps intermediate rounding traps: for subtotals of `80.025`, `80.025` and `80.05`, averaging before rounding yields **80.03**, whereas rounding each judge first pushes the final mark to **80.04**.

::score-code

Fixing one service, however, exposed a deeper architectural root cause: the same score was still being computed by three separate paths—`Prisma.Decimal` on the dashboard API, scaled integer arithmetic on the signing sheet and a plain judge average in the exported workbook. Equal weights happen to keep all three aligned at `80.39` today, but the moment business rules assign a lead judge 60% weight, patching the dashboard alone will let the three views drift apart again unless every surface reads from one canonical server-side calculation.

## Still 80.39: why editing one remark invalidates three signatures

Once the numbers agree, sign-off raises an equally sharp question: is a reviewer endorsing only the final score, or the full record behind it? Running the signing service directly on three co-reviewers who had confirmed row 1, I edited a single remark written by Judge A. The total stayed at 80.39, yet all three prior approvals immediately became invalid, while Judge D—assigned to a separate row—remained unaffected.

::approval

Each judge’s approval sheet covers every row they are assigned to, bundling all required co-reviewers’ sub-scores, written remarks and scoring rules in a canonical order. Because Judge A’s remark appears inside Judges B and C’s approval sheets as well, recomputing the SHA-256 digest at confirmation and export causes all three digests to mismatch the moment a single character changes.

From a usability standpoint, that design carries a deliberate trade-off: forcing Judges B and C to re-confirm because Judge A fixed a typo creates real friction. Yet excluding co-reviewers’ remarks from the digest would open a quiet audit hole in which written rationales could be rewritten after sign-off under yesterday’s approvals. In formal panel reviews, consensus binds the score and its justification together—so the cleaner answer is to highlight the exact diff on screen rather than weaken the hash.

## Keeping both checks in the same release gate

The 11 September release verification notes record the full loop run with demo signatures: confirm, export, edit a remark and attempt a second official export. The service blocked the fresh export until all three reviewers re-confirmed the updated text, while leaving the first exported file’s original digest untouched.

Both fixtures now sit side by side in the test suite: one starting from twelve raw dimension ratings to guard single-source rounding accuracy, and one altering a single sentence after approval to guarantee that an edited sheet can never go out carrying yesterday’s signatures.
