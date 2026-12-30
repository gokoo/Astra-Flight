If an LLM only called a dozen pre-existing business APIs, I would rarely redesign authorisation for it. Each endpoint already fixes its allowed actions, parameter schema and visible records in code. Whether a user clicks a button or asks a chat box to invoke that same endpoint barely changes the security model.

Two pressures broke that comfort at the same time. On one side, Lingshu iHR needed to answer ad-hoc analytical questions that engineers never anticipated at build time—meaning the agent selects tables, writes joins and generates SQL at runtime. On the other side, several internal systems—iHR, PerfGrid EPM and review tooling—all started duplicating document parsing, knowledge retrieval, file generation and web acquisition. At what point does that shared work justify maintaining a dedicated infrastructure service, Agent Infra?

One looks like a security boundary problem and the other like a code-reuse problem, yet both collapse into the same architectural tradeoff: when specialized logic splits into generic tools and shared services, **which constraints must travel down with the capability, which judgments must remain in the calling application, and which costs are you deliberately agreeing to pay?**

## From hardcoded checks and RBAC to Cartesian privilege leaks

Start with the organisational constraint, stripped to what actually shapes design: roughly 1,600 employees whose reporting lines are never a clean single-parent tree. One manager can simultaneously lead a home department, coordinate a cross-functional initiative and cover a temporary acting scope with its own start and end dates—shifting far faster than software releases.

For a small internal utility with a handful of fixed users, hardcoding an allowlist in code is often the most economical design: zero admin UI, obvious call paths, five-minute debugging. Once staffing changes outpace feature deployments, however, authorisation has to leave the release cycle.

Mapping users directly to permissions does not scale cleanly: 1,600 employees across 200 distinct permission items yields 320,000 theoretical pairs. Worse, granting and revoking are asymmetric. An approval ticket states clearly what to add; when someone rotates out, a flat checklist cannot tell you which permissions to revoke and which belong to another concurrent duty. What RBAC truly reuses is the lifecycle of a responsibility—detaching one role leaves every other concurrent role intact.

Push granularity down to organisation scope plus data sensitivity, though, and RBAC runs into role explosion—and into a subtler engineering bug: **Cartesian privilege escalation from naive role union**.

Suppose a manager holds two grants: Basic Profile + Cost Data for Org A, and Basic Profile only for Org B. If the backend merges allowed organisations into `{Org A, Org B}` and allowed data domains into `{Basic, Cost}` independently, then crosses the two sets, Org B’s cost data quietly opens without anyone ever granting it.

::auth-matrix

In Lingshu iHR, I split this into two tiers. For standard roles where one management scope covers several data classes uniformly, capabilities and data domains live in permission groups while org scope binds to the account—so changing a manager’s territory never duplicates roles. The moment different data classes carry different org boundaries, separate unions must stop: grants are stored and merged as intact `(scope, domain)` tuples. Asking users to “switch active role” in the UI is a convenience feature, never a security boundary.

## What AI changes: moving data access from build time to runtime

Traditional enterprise software rests on a quiet assumption: engineers know at build time which tables an endpoint touches, which joins it performs and which filter parameters it accepts. Menus hide entry points, APIs check actions and hand-written SQL enforces data filters.

Giving an agent autonomous table selection and SQL generation breaks that premise: **data-access logic that used to be fixed at build time is deferred to runtime.**

Both “view my own attendance” and “execute read-only SQL” are read tools. The first locks its target directly into the tool’s name; the second constrains only mutability—who was queried, which sensitive tables were joined and how rows were aggregated remain unknown until the query is generated. The more general the tool, the less authorisation meaning its name can carry.

::access-modes

Fixed business APIs are routinely underrated. An audited endpoint can expose a single summary metric without ever letting callers touch the underlying rows used to compute it. For rigid, high-frequency KPIs, letting a model compose SQL adds risk without improving accuracy; widening the query surface only pays off when exploratory questions grow faster than engineering can wrap endpoints.

Nor can system prompts enforce authorisation. Writing a user’s identity and visible scope into the prompt helps the model pick sensible tools and explain refusals cleanly. Yet if the underlying tool holds broad read privileges, a hallucination, a crafted user prompt or an indirect prompt injection hidden inside an uploaded résumé, policy PDF or fetched webpage can override the prompt. The model may propose a query plan; the backend always binds the execution identity and scope from the authenticated session.

## Pushing row scope into PostgreSQL RLS—and the four costs we accepted

Once dynamic SQL over controlled views stays on the table, the tempting shortcut is post-filtering: run the query first, then strip unauthorised rows in application code. For rankings and aggregates, post-filtering produces mathematically wrong answers.

Suppose a viewer is authorised to see records A, C and E and asks for the top three in their scope. If the database takes the global top three (A, B, C) and the application deletes B afterwards, record E—fifth globally but genuinely third within the viewer’s scope—was discarded before filtering ever ran. Averages, shares and percentiles break the same way. Authorisation scope must participate before sorting and aggregation.

::filter-order

Enforcing scope before computation left four realistic options: retreat to fixed APIs, parse and rewrite arbitrary SQL in the application tier, introduce a standalone policy engine such as OPA or Cedar, or push row boundaries into PostgreSQL Row-Level Security (RLS).

::rls-options

Teams often assume a dedicated policy engine solves the whole problem. In reality, even after an external engine computes that user X may see Org A and Org B, the execution layer still has to inject that predicate into every dynamic query without leaks. At roughly 1,600 staff with analytical tables already consolidated in PostgreSQL, what we lacked most was not another policy DSL—it was an unbypassable enforcement floor shared by both business endpoints and Agent SQL tools.

So both entry paths converge onto one transaction-scoped database boundary: the backend resolves effective scope from user, role groups and org bindings; business APIs validate actions while the agent tool additionally checks the SQL AST via `pglast`, view allowlists and function restrictions; both then execute through the same restricted database path.

::rls-boundary

::rls-sql

None of this is free. Choosing RBAC plus PostgreSQL RLS meant consciously accepting four ongoing costs.

First, strict execution-identity discipline. Table owners bypass RLS by default, and ordinary PostgreSQL views run with the view owner’s privileges. Application and agent queries must run as a restricted non-owner role, analytical views must enable `security_invoker = true`, and scope context must bind with transaction-scoped `SET LOCAL`—under connection pooling, an accidental session-level `SET` leaks one user’s scope straight into the next request.

Second, harder debugging and diverging query plans. Reproducing a slow production query as a DBA bypasses RLS predicates and hides the real bottleneck; because different viewers see different fractions of a table, PostgreSQL may pick completely different plans. Incident triage now requires replaying both the SQL and the exact caller role and scope context.

Third, post-query leakage once rows leave PostgreSQL. RLS protects execution inside the database, not chat histories, caches, async runs or exported reports. If a manager’s scope narrows tomorrow, asking the agent to “summarise yesterday’s table” never touches PostgreSQL again. We extended checks to jobs and artifacts: background jobs recompute permissions at execution time, and reusing cached answers or opening linked reports requires current scope to cover the creation-time scope snapshot. That produces false-positive blocks—a report created while holding two orgs may only have used one—yet until row-level data lineage pays for itself, accepting occasional forced regeneration is the cleaner tradeoff.

Fourth, tight coupling to PostgreSQL. We traded database portability and policy-maintenance overhead for avoiding an endless backlog of bespoke analytical endpoints. As long as the underlying schema changes much more slowly than new analytical questions arrive, that trade stays in our favour.

::link-ihr

## Reuse boundaries and timing: duplicate code, SDK, or standalone service?

For data permissions, I pulled scattered filters down into one database layer. When iHR, PerfGrid EPM and review workflows all needed document parsing, knowledge retrieval and artifact generation, I resisted splitting out services for far longer. Replacing an in-process function call with a network hop hands every caller a new failure mode that can time out, stall or go dark.

The popular “Rule of Three” misleads here. Three code paths looking identical today does not prove they will change for the same business reason tomorrow. The classic scar of premature abstraction is a shared helper that soon demands an `app_name` parameter and fills up with `if app == 'ihr' ... else ...`. You did not remove duplication—you welded two independent release cycles onto one fragile function. When twenty lines of code are still evolving along separate trajectories, keeping two copies is cheaper than forcing a premature union.

A sharper litmus test asks: **once you extract shared code into a library or SDK, how much runtime operational burden does every calling application still duplicate?**

::reuse-ladder

Document parsing draws that line cleanly. Reading plain text in-process belongs in a library; wrapping it in a remote service is pure overhead. Once workloads include scanned PDFs, OCR engines, raw object storage, async queues, retries and page-level provenance, shipping an identical SDK to three apps still leaves three teams upgrading OCR engines separately, draining three queues and reconciling historical outputs. The truly expensive part—operations—never got shared.

That operational weight, not line count, is why document parsing, knowledge retrieval, artifact generation and source acquisition moved into `Agent Infra`. The price of centralisation arrives immediately: with an SDK, one caller can delay upgrading for two months; behind a shared service, granting that breathing room forces the service to maintain backward-compatible contracts, and a bad release can disrupt every connected app at once.

## Why shared infrastructure should describe outcomes, not judge business rules

`Agent Infra` exposes four foundational modules to both conversational agents and ordinary web pages or cron jobs—deliberately without forcing every app onto one unified agent framework. Uploading a file for parsing and letting an agent pick a parsing tool share file-processing semantics, not chat state or workflow orchestration.

Once an infrastructure layer serves multiple apps, architectural restraint shows up less in internal algorithms than in **how faithfully interfaces describe factual outcomes while refusing to absorb business policy**.

Take a twenty-page PDF where four scanned pages fail OCR. Returning one concatenated string hides the missing pages; failing the whole job throws away sixteen good ones. Instead, our parsing API returns structured page segments, an explicit `partial` status, exact failed page ranges and warnings. A quick-preview UI can render the sixteen readable pages immediately, while a formal compliance review sees `partial` and halts until clean scans are uploaded.

> The more precisely shared infrastructure describes factual outcomes, the less business logic it needs to know. The day “whether four missing pages still pass” enters the parser, every new caller adds another branch to the base layer.

The same boundary shaped cross-system authorisation. Once knowledge retrieval lives in a separate service, incoming calls arrive from another backend rather than directly from a human session. It is tempting to wire org trees and role tables into `Agent Infra` so it computes permissions centrally.

I declined central permission evaluation because the facts that govern access live across upper-layer business systems, each with its own lifecycle—such as a temporary review grant expiring the instant a panel closes. If the retrieval service evaluated permissions on its own, it would either query upstream business state before every search or replicate state asynchronously and own a painful revocation-lag SLA.

::infra-boundary

The resulting split is crisp: each business backend calculates the caller’s allowed knowledge spaces from live business rules and sends **application credentials, actor identifier and granted space list** as distinct fields. `Agent Infra` authenticates the calling app and enforces a fail-closed check on every requested space—even one unauthorised space rejects the entire call—while verifying app ownership on raw files and generated artifacts.

That boundary carries an explicit trust assumption: the shared service guarantees execution never exceeds the granted list, while trusting authenticated business backends to represent their own users honestly. While each app remains the source of truth for its own workflow state, that boundary is far cleaner than synchronising ephemeral business facts across systems.

::link-retrieval

## Deployment topology, blast radius, and failure semantics

Listing four infrastructure modules makes it easy to draw four microservices on a whiteboard. Yet four distinct logical boundaries do not automatically justify four release pipelines, four databases and four operational alert channels on day one.

Split deployments along **change cadence and workload-failure pressure**, not module labels. Because the four HTTP contracts frequently evolve together—an end-to-end integration test fetches a webpage attachment, parses pages, indexes evidence and writes a summary into Excel—keeping them in one repository behind a unified Hub lets contracts and cross-module tests move atomically. What actually fights for resources is heavy background work: bursts of OCR saturate compute, while external crawls stall on flaky third-party sites.

So we separated background execution processes first, before splitting the API or database instance.

::deploy-topology

All four modules share one PostgreSQL instance across four isolated schemas—`doc`, `kb`, `art` and `acq`—under two non-negotiable rules: **no cross-schema joins and no cross-schema foreign keys**. Giving up occasional join convenience today preserves a surgical exit path: when one module eventually needs its own database or service deployment, the other three keep running without rewriting a single SQL query.

Centralisation also changes failure design across every caller. One subtle security hazard hides inside generic error handling: collapsing **transient unavailability** and **explicit access denial** into a single exception.

If a document service throws one generic `ParseError` for both a `503` timeout and a `403` permission rejection, an application engineer adding a helpful “fallback to local file reading” branch for resilience can accidentally bypass an explicit authorisation denial. Shared services must keep failure semantics distinct so callers never fail open.

::failure-matrix

Even successful remote calls create concurrency hazards under LLM latencies. Analysing a dossier can take thirty to sixty seconds, during which source attachments, scoring rubrics or review status may change. Holding a database row lock across a model call turns LLM latency into database write contention. Instead, we capture a precondition snapshot (cycle, rubric version and attachment IDs) before calling the model, re-verify inside a short write-back transaction, and discard and recompute if the underlying evidence drifted.

::link-agent

## Flip conditions: when today's architecture should be reconsidered

Architecture essays go stale when they dress up context-dependent tradeoffs as timeless best practices. RBAC plus PostgreSQL RLS, app-side delegated scope lists and a Modular Hub with dedicated workers over four schemas work today because they fit our current headcount, data volume and team bandwidth.

Good architecture documentation records not only why a design won today, but **the concrete observable thresholds that invalidate it**. Whenever any of the four triggers below fires in practice, the heavier architecture we rejected today stops being over-engineering and becomes necessary.

::evolution-triggers

Returning to the two choices we began with: separating “who may see” from “how this query computes” lets analytical questions grow without new endpoints, while demanding disciplined policy tests whenever a new sensitive domain appears. Separating “how a document is parsed” from “whether partial pages pass review” lets OCR engines upgrade without coordinating every caller’s release, while shifting error-handling clarity onto the shared contract.

Every decoupling moves cost rather than erasing it. Maintaining RLS policies, honouring backward-compatible service contracts and handling partial failures or stale snapshots all carry recurring interest.

> The real test of an architectural split is not how clean the boxes look on a diagram, but how many systems and teams are forced to deploy together for a change that should belong to one.
