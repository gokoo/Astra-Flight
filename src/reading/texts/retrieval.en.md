In Lingshu iHR’s knowledge base, policy documents are edited locally in PostgreSQL while Agent Infra serves hybrid search from an asynchronously synced remote index. That sync window creates a real hazard: if I edit a local guide from “A paper list is required.” (`需提交纸质清单。`) to “A paper list is no longer required.” (`无需提交纸质清单。`) before the index catches up, can the stale clause still pass local source verification?

Yes—yet simply swapping the full stop for an exclamation mark gets the old clause rejected.

::substring

## How a single character slipped past verification

Type `"需提交纸质清单。" in "无需提交纸质清单。"` into Python and you get `True`. Chinese lets a single character at the front invert the entire instruction while leaving every character of the original sentence intact inside the new one.

The snippet below is the final text check Lingshu iHR runs whenever a remote hit comes back from Agent Infra.

::retrieval-code

I extracted `_infra_hits` and ran it four times against an in-memory table and a fixed search response. The test isolates one question—**whether Lingshu iHR accepts a stale passage once remote search returns it**—without measuring live recall frequency or asking a model to draft an answer.

## Why verify locally—and what the check already catches

In early October, both documents and chunks lived in PostgreSQL, where search required a literal keyword match before ranking by hits and `word_similarity`. That left an obvious blind spot: querying “how to change shifts” (`怎样更换班次`) missed a guide titled “shift-change procedure” (`调班流程`) whenever extra synonyms were missing. Connecting general search to Agent Infra’s hybrid keyword-and-vector retrieval on 3 December solved synonym recall, but introduced a second copy updated asynchronously.

Because local edits take effect immediately while the remote index lags behind, Lingshu iHR cannot take remote snippets on trust. When asked for four passages, it over-fetches up to `min(100, max(2 × k, 12))` candidates and verifies each one locally. Replaying the project’s shift-change regression test with its five fixed candidates shows what that filter already catches.

::retrieval

Passages from another space, disabled files, superseded versions and text removed from the source are all cleanly discarded, leaving one admissible passage—or triggering a fallback to local keyword search if nothing survives.

That regression test assumed a policy change either deletes a sentence or flips document status. In the “no longer required” example, the document remains enabled, its status is still `current`, and the old substring still sits verbatim inside the revised sentence—clearing every existing guard.

## Moving verification from substring to document digest

A substring check can only prove that a string still appears somewhere in the file; it cannot prove that its negation or surrounding scope survived unchanged. On the next revision, I would move verification up to a **document-level content digest**: every indexed chunk carries the hash of the source document it came from, and Lingshu iHR compares that hash against the live local copy, falling back to local search until re-indexing catches up whenever the two diverge.

That trade-off is deliberate: even editing a punctuation mark temporarily pauses vector search for that document until the next sync finishes. In exchange, document-level versioning closes both silent failure modes at once—blocking not only single-character inversions like “需提交” to “无需提交”, but also newly added scope lines elsewhere in the guide (such as “Applies only to cross-department transfers”) that silently change whether the unchanged checklist below applies at all.
