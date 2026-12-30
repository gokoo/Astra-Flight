Can I borrow someone for two days if project bookings take up just 20% of their time? I used the same attendance and project records in the Lingshu iHR workload rules and changed one input. Both runs showed 0.2 allocation. One returned “Underallocated” and the other a green light.

::signal-check

## One ratio on screen, another behind the light

When I built the workload radar, I wanted project leads to open a red marker and look for help among people with lighter project schedules.

Someone on operations support can spend an entire week handling incidents and log time every day without appearing on a project roster. Counting every unallocated day as free would put that person first in line for more work.

Start with the same three months for both measures. Twelve project days over 60 days attended gives `12 ÷ 60 = 0.2` allocation. Suppose the schedule also calls for 60 eight-hour days, or 480 hours. Logging 320 hours covers about 67%. At 384 hours the ratio is `384 ÷ 480 = 0.8`.

::signal-diff

I added a rule to `v_workload_radar`. For staff in a project unit with recorded attendance, the view first checks for overload at 11 hours a day or allocation of 1.2 and above. This example averages 8.2 hours with allocation below 0.5, so the result turns on whether logged hours reach 0.7 of expected hours.

::signal-code

## Two date windows behind one light

The radar plots allocation on the horizontal axis and daily attendance hours on the vertical. Dot colour also depends on the time-log ratio. Tracing both views in SQL showed that their definitions of the last three months can be a month apart.

::workload-periods

`v_workload_radar` takes the latest three attendance months. `v_worklog_3m` selects the three most recent closed months with logged time. As soon as December attendance arrives, the horizontal axis moves forward. Even if people are already logging December hours, those entries only become eligible in January.

A third measure, `planned_days_next3`, adds up three calendar months starting next month. A total of 19 planned days on 2 December tells me nothing about bookings for the rest of December. To borrow someone this week I still need this week’s schedule and the support rota.

## How can three minutes change the result?

I isolated the 0.7 threshold. Seventy per cent of 480 hours is exactly 336. Both totals below fall short, yet a three-minute difference flips the light from red to green.

::hours-threshold

The upstream view `v_worklog_3m` rounds the ratio to three decimal places. By the time the radar’s `CASE` receives `335.8 ÷ 480 ≈ 0.69958`, the value has become `0.700` and passes the check.

I would compare `logged time × 10 >= expected time × 7` in the same units when expected time is positive and round only for display. I would show “12 of 60 project days” and “384 of 480 hours logged” with the month range for each. That tells a manager what period the light explains and which schedule still needs checking.
