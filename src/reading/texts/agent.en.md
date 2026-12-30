Ask AgentPlatform to read a bundle of documents and write a report, then close the browser tab immediately. From the browser’s point of view, the connection is gone; on the server, the job may not even have finished reading the first attachment.

When designing this runtime, I separated “open it again” from “run it again” into two distinct operations. The real difficulty begins when a server worker drops out mid-run as well: where can its replacement safely pick up?

::run-map

## Reconnecting to the same run

AgentPlatform executes long-running document synthesis and reporting tasks that routinely take several minutes across model calls and tool reads. When I reworked the runtime in July, I kept Agno for model routing, tool calling and replanning, and moved durable run coordination straight into PostgreSQL rather than standing up a separate workflow cluster alongside our stack. One transactional database holds run state, worker leases and checkpoints with minimal operational overhead, while workers run independently and browsers subscribe to progress.

Network drops have a habit of striking at the worst moment: the server creates the run, sends back the run ID, and the connection dies in transit—leaving the browser without an ID to poll.

To close that gap, the client generates an idempotency key before the first request and reuses both key and payload on a handshake retry. On the server, we also verify a request fingerprint covering the caller, resolved agent, conversation, message digest and attachment IDs.

Take a short prompt like “Analyse this” paired first with a Q1 spreadsheet and later with Q2. Even if the client accidentally reuses an idempotency key on the second attachment, the fingerprint mismatch raises a conflict immediately instead of quietly returning last quarter’s report.

## Who can write once the row lock is gone?

Workers claim queued runs with `FOR UPDATE SKIP LOCKED`, so two workers racing for work never collide on the same row. Once that claim transaction commits, however, the row lock disappears while report generation still runs for minutes.

Each claim therefore carries a monotonic counter called `lease_generation`. Leases last 45 seconds by default and renew every 10 seconds; scrubbing across seconds 44, 45 and 46 shows how an expired handoff behaves.

::lease

::lease-code

Of the six boundary inputs I tested against this guard, second 45 is the decisive one: the database still lists worker A at generation 7, yet expiry must sit **strictly later than** now, so exact equality already blocks the write.

One second later, worker B claims generation 8 and locks out any late result from A. Even if worker A itself reclaims the task under the same worker ID, its stale generation-7 output is still rejected—which is precisely why the generation number exists alongside the worker name.

## Reopening the tab without losing a line

Ownership solves who may write, leaving an ordering problem that users notice immediately: stream text to the screen before saving it, and a quick refresh can erase the last two lines you just read; persist the full body on every single token, and long reports churn storage rewriting the same opening paragraphs over and over.

The runtime enforces a commit-before-stream rule instead. The first batch of text is persisted promptly, subsequent chunks are coalesced by size or elapsed time, and any non-text event flushes pending prose first. Server-sent events are emitted only after a checkpoint commits—with the latest 128 checkpoint versions kept per run—and the final report body commits alongside the terminal run state in a single transaction.

That ordering introduces a small pause in live streaming, but it buys a clear guarantee: whatever lines appeared on screen before you closed the tab are already safely stored when you return.

## Where database leases end and side effects begin

With state persistence and lease fencing in place, one classic distributed boundary remains. Suppose worker A dispatches a tool call and dies right before saving the response: worker B sees no stored result, yet the external service may already have completed the action. A database lease protects our own tables, not the outside world.

One of the guards controlling automatic retry is this compact check.

::retry-code

Testing the four combinations of zero and one for model requests and tool calls confirms that any recorded call returns `False` and halts blind retry. Passing an empty dictionary `{}` returns `True`, because the `or 0` defaults treat missing fields as zeros.

That boundary test pinpoints the narrow crash window: if a worker is interrupted **after sending a tool request and before recording its usage**, this counter alone cannot tell whether the external call already landed. Rather than pretending a single counter makes arbitrary steps safe to repeat, AgentPlatform enforces an explicit side-effect boundary. Automatic retry is gated jointly on eligibility, attempt limits, cancellation and recorded usage—and tools themselves are split by risk: read-only lookups can be replayed safely after lease expiry, whereas state-changing or external-write tools require downstream idempotency keys or an explicit human confirmation gate. Reliable agent infrastructure is not about retrying every failure silently; it is about knowing exactly which steps can resume on their own and which must pause and ask.
