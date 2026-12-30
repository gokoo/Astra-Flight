While auditing my review assistant’s execution logs, I pulled every project-history lookup that ran longer than 30 seconds. Across two sequential batches of the exact same function, all 23 slow calls in the first batch succeeded—and all 62 slow calls in the next batch failed.

::outcome

In the outer workflow log, however, all 85 records shared the exact same status: `completed`.

## Three real outcomes hidden inside 933 completed steps

Part of each review report summarises projects an applicant has worked on, fetched by a step named `load_project_markdown`. Because some roles need no lookup and some applications lack an external identifier, the function returns `skipped` straight away in those cases.

When a lookup does run and fails, the adapter catches the exception and writes `failed` into its payload so the remaining scoring steps can still finish. From the outer runner’s perspective, the call returned cleanly and its output was persisted, so the step gets marked `completed`.

::adapter

To see what sat beneath that outer label, I joined step durations from the workflow log with only the inner `status` field from each saved payload, splitting the records in local database row-ID order into two sequential runs: a first batch of 933 calls matching the original report, followed by a second batch of 500.

Expanding those 933 “completed” steps reveals three completely different populations: 883 calls skipped the lookup altogether (with the fastest 871 finishing in under 10 milliseconds), 27 failed quickly within 30 seconds, and only 23 actually returned project data—every single one of them taking over 30 seconds, with the slowest stretching to 1,088 seconds.

## How skips distort P95 and why offline budget clipping misleads

Sorting all 933 durations and taking index `round((933 − 1) × 0.95)` lands on item 886: `1.003` seconds. Because 883 skips sit at the front of the list, that P95 sits right at the hand-off between skipped calls, the 27 fast failures and the 23 slow successes—making it useless for deciding how long a real external query needs.

Earlier, I had also replayed those logs offline against per-step time budgets, counting everything beyond 30 seconds on a project lookup as time a hard timeout could save. Across 11,628 completed steps in batch one, that calculation suggested a tempting 17.27% reduction in total step time.

::caps

Of that apparent saving, 9,512.664 seconds—92.36% of the total gap—came from `load_project_markdown`. Cross-checking the adapter status turns the conclusion upside down: those 23 clipped calls were **every successful lookup in the entire batch**. Enforcing a hard 30-second deadline from step start would not have sped up the pipeline; it would have wiped out every genuine project record, and summing per-step savings ignores parallel branches anyway.

## The 75-second ceiling and three observability rules

In the subsequent batch of 500 lookups, the mean duration actually fell from 10.97 to 8.86 seconds while P95 leapt to 75.013 seconds. Fifty-four of the 62 slow failures landed tightly between 74.950 and 75.050 seconds, with the maximum capped at 75.027 seconds against batch one’s 1,088-second tail—the unmistakable signature of a fixed timeout ceiling taking effect at one layer between runs.

Step-level duration alone cannot pinpoint which layer imposed it, because the timer starts before the step waits for an available session and therefore blends queue wait with upstream response time. Rather than leaving that as an open mystery, the trace points straight to three concrete observability rules for agent pipelines.

First, never let an outer `completed` status swallow inner `ok`, `skipped` and `failed` outcomes, or dashboards will mistake silent degradation for healthy throughput. Second, strip out `skipped` calls before computing P95 latency or simulating timeouts, and always verify whether the slow tail holds dead waits or your only valid successes. Third, log session acquisition separately from request dispatch—and split the reviewer-facing report copy cleanly between “Lookup succeeded; no matching projects found” and “Lookup failed; verify project history during the interview.”
