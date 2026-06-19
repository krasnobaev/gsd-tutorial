# Phase 3: Reliable Completion by Stable ID - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-19
**Phase:** 3-Reliable Completion by Stable ID
**Areas discussed:** Invalid ID handling, Already-done policy, Success confirmation output, Extra argument handling

---

## Invalid ID handling

| Option | Description | Selected |
|--------|-------------|----------|
| `Todo ID must be a positive integer.` plus `Usage: todo done <id>` | Clear validation error for malformed IDs and out-of-range numeric forms. | ✓ |
| A short error only, without usage | Keep the message terse but provide less recovery help. | |
| The same generic message used for nonexistent IDs | Collapse malformed and missing-ID cases into one outcome. | |

**User's choice:** `todo done abc`, `todo done 0`, and `todo done -3` should all print `Todo ID must be a positive integer.` plus `Usage: todo done <id>`.
**Notes:** `todo done 99` should instead print `Todo #99 not found.` with no usage hint, and `todo done 01` should be accepted as ID `1`.

---

## Already-done policy

| Option | Description | Selected |
|--------|-------------|----------|
| Return a clear error and leave storage unchanged | Treat repeated completion as a failed mutation request. | ✓ |
| Treat it as a successful no-op | Idempotent UX with no explicit error. | |
| Re-mark it done and update timestamps anyway | Force a write even though the visible state is unchanged. | |

**User's choice:** Return a clear error and leave storage unchanged.
**Notes:** The exact message should be `Todo #<id> is already done.` with no usage hint, and the command should exit non-zero because the requested state change did not happen.

---

## Success confirmation output

| Option | Description | Selected |
|--------|-------------|----------|
| `Completed todo #<id>: <title>` | Confirms both the stable ID and the completed record. | ✓ |
| `Marked todo #<id> as done.` | Shorter, but does not echo the title. | |
| No success output | Silent success. | |

**User's choice:** `Completed todo #<id>: <title>`
**Notes:** This keeps the success path aligned with the existing short `add` confirmation pattern.

---

## Extra argument handling

| Option | Description | Selected |
|--------|-------------|----------|
| Reject it as invalid usage and print `Usage: todo done <id>` | Keep the contract strict and predictable. | ✓ |
| Ignore extra arguments and use ID `1` | Lenient parsing. | |
| Treat everything after `done` as one raw ID token | Avoid a separate extra-arg branch. | |

**User's choice:** Reject extra arguments as invalid usage.
**Notes:** The short error text should be `Too many arguments for done.` before the usage line.

---

## the agent's Discretion

- Exact file-write hardening strategy for `DATA-03`.
- Whether to factor successful completion metadata updates through new shared helpers or existing service/store modules.

## Deferred Ideas

None.
