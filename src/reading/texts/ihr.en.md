Lingshu iHR counted three developers in Qinglan. Which three? I replayed the question with 23 project records to see exactly what happened when I chose “View details and names”.

::drill-menu

In the 17:15 build I clicked the developer count for Qinglan. A new question appeared in the chat, **sent in my name**.

> Show the detailed records and names for Qinglan (development) in “Developer and tester counts by team”.

## The first version asked the model again

I built Lingshu iHR so managers could ask a question in plain language and trace the answer back to records they were allowed to see. In a staffing meeting, someone looking at “three people” might ask, “Lin Qiao worked on two projects. How many times did you count her?” The chart is useful only if I can explain the list using the same counting rules.

I changed this button twice on 26 November. At 17:15 the browser assembled the chart title, team and role into a question, attached the previous task ID as `parent_id: 86` and requested a fresh analysis. That gave every chart type a common path.

Compare that follow-up with the original question and one condition is conspicuously absent.

> How many people did development or testing in each team this year? Only count people who put in time. Count heads.

Fang He belongs to a Qinglan project but has zero days against it. Drop the time condition and he appears on the list. The model might recover that rule from context, but the chart query already contained `total_days > 0`. Why make it infer the rule again?

## Following the chart’s own SQL

In the 18:37 build the button retrieves records from the chart query. The drawer lists Lin Qiao, Xu Chuan and Zhou Ran and lets you inspect the original SQL. Here are the four steps that lead to those names.

::drill-query

The browser sends the selection and expected count to `/api/tasks/86/chart-drill`. The payload identifies the team and series. The year and time conditions stay in the original server-side query.

::drill-request

The server retrieves the SQL from task 86 and parses it into a syntax tree with `pglast`. Adding Qinglan to `WHERE` handles the horizontal axis. But nothing in that clause identifies a developer.

::drill-filter

Because development and testing share a single chart, each series lives inside its own `FILTER` clause. The server follows the clicked `dev` alias to that expression and lifts its predicate into `WHERE`; skip that step and Xia Ning, a tester, slips straight into the list.

::drill-sql

The endpoint passes the detail query to `safe_query` with the current viewer’s permissions and allowed views, a 500-row limit and a 20-second timeout. This example returns three rows without a second model call.

## Two extra columns, one misleading total

Lin Qiao is on the list. Put her two project records beside one possible result from the query and look at the last two columns.

::drill-days

Lin Qiao worked on two projects and correctly counts as one person. Yet “Order import” beside “18 days” makes that figure look like her full year of development work.

`DISTINCT ON` keeps the first row for each employee. The query orders by employee ID alone, so **nothing determines which assignment for that ID comes first**. Either 18 or 7 days is valid. Even choosing the largest project explicitly would give us just one project’s days.

To answer “How many days did she spend on development this year?”, I kept the same filters and tried grouping by employee ID. In this version Lin’s row shows two projects totalling 25 days.

::drill-rollup

For a name check alone I would drop both columns. Before displaying them I need to decide whether a row describes one project assignment or a person’s full year.

## Same count, same people?

One more discrepancy can arise without changing the SQL. I kept the original chart count at three, gave Fang six days and then changed Zhou’s fourteen days to zero. After each edit I reran the same query.

::drill-swap

After the second edit the endpoint’s `matched` flag returns to `true`. Zhou has left the list and Fang has joined it.

The request carries only `3` in `expected_value`. For an untruncated count query with a non-negative whole number as its expected value, the endpoint checks `len(row_dicts) == int(expected)`. It has no copy of the three original IDs to compare.

I would label this **“3 people now, using the original filters”** and add a query timestamp. To identify who joined or left, we need the original set of IDs. Auditing last month’s assignments and days requires versioned records as well, with access checked again when someone opens the history.

::drill-file
