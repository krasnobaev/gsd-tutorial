# Phase 3: Reliable Completion by Stable ID - Context

**Gathered:** 2026-06-19
**Status:** Ready for planning

<domain>
## Phase Boundary

This phase completes the core todo loop by implementing `todo done <id>` on top of the existing persisted add/list workflow. It covers marking a saved todo done by stable numeric ID, surfacing clear user-facing errors for invalid or impossible completion requests, reflecting the completed state on later `todo list` runs, and keeping `data/todos.json` valid after normal successful `add` and `done` executions.

</domain>

<decisions>
## Implementation Decisions

### Invalid ID Handling
- **D-01:** Non-numeric IDs should print `Todo ID must be a positive integer.` plus `Usage: todo done <id>`.
- **D-02:** Zero and negative IDs should be treated the same as other invalid IDs and print the same positive-integer error plus usage.
- **D-03:** Leading-zero input such as `todo done 01` is allowed and should be interpreted as ID `1`.
- **D-04:** A numeric ID that does not exist should print `Todo #<id> not found.` with no usage hint.

### Already-Done Behavior
- **D-05:** Attempting to complete a todo that is already done should return a clear error and leave storage unchanged.
- **D-06:** The already-done error should be `Todo #<id> is already done.` with no usage hint.
- **D-07:** The already-done case should exit non-zero because the requested state change did not happen.

### Success and Argument Contract
- **D-08:** A successful completion should print `Completed todo #<id>: <title>`.
- **D-09:** Extra arguments such as `todo done 1 extra` should be rejected as invalid usage.
- **D-10:** The extra-argument error text should be `Too many arguments for done.` followed by `Usage: todo done <id>`.

### the agent's Discretion
- The exact file-write strategy is open as long as normal successful `add` and `done` runs leave `data/todos.json` valid and loadable.
- The implementation may reuse existing CLI/service/store layering and synchronous built-in filesystem patterns from earlier phases.
- On successful completion, downstream agents may use standard mutation semantics for persisted metadata, including updating `updatedAt` while preserving stable IDs and `createdAt`.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Scope
- `.planning/PROJECT.md` — project constraints, validated Phase 1/2 outcomes, and locked decisions about deterministic storage and stable numeric IDs.
- `.planning/REQUIREMENTS.md` — Phase 3 requirements `CMD-03`, `DATA-03`, and `UX-02`.
- `.planning/ROADMAP.md` — Phase 3 goal, dependency on Phase 2, and success criteria.
- `.planning/STATE.md` — current workflow position and noted Phase 3 reliability concerns.

### Prior Phase Decisions
- `.planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md` — locked help, validation, bootstrap, and empty-state behavior that `done` must preserve.
- `.planning/phases/01-command-surface-storage-bootstrap/01-VERIFICATION.md` — verified evidence for Phase 1 command-contract behavior.
- `.planning/phases/02-persistent-add-list-workflow/02-CONTEXT.md` — locked add/list, stable-ID, and timestamp decisions that Phase 3 builds on.
- `.planning/phases/02-persistent-add-list-workflow/02-VERIFICATION.md` — verified evidence for persisted add/list behavior, duplicate handling, and current list formatting.

### Current Implementation Surface
- `package.json` — existing Node-native test command for the CLI suites.
- `bin/todo.js` — entrypoint that forwards argv into `run()`.
- `src/cli.js` — current help, add, list, and placeholder `done` routing.
- `src/help.js` — canonical `todo done <id>` usage text.
- `src/storage-path.js` — deterministic `data/todos.json` resolution.
- `src/storage-bootstrap.js` — current bootstrap path and empty-store creation.
- `src/todo-store.js` — current store load/save validation surface.
- `src/todo-service.js` — current persisted add/list service layer to extend for completion behavior.
- `test/phase1-cli.test.js` — regression coverage for help, bootstrap, and invalid-input behavior.
- `test/phase2-persistence.test.js` — regression coverage for persisted add/list behavior and current repo-data locking pattern.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/cli.js` — already centralizes user-facing output, exit codes, and command-specific usage handling.
- `src/help.js` — already contains the canonical `todo done <id>` usage string.
- `src/todo-service.js` — current service layer is the natural home for `done` business rules and persisted mutation logic.
- `src/todo-store.js` — current store validation and write path can be extended or wrapped for Phase 3 reliability work.
- `test/phase1-cli.test.js` and `test/phase2-persistence.test.js` — established real-entrypoint regression pattern, including repo-data serialization for tests that touch `data/todos.json`.

### Established Patterns
- The codebase is CommonJS, Node built-ins only, and currently uses synchronous filesystem calls.
- CLI branches validate user input early and print short, exact messages with command-specific usage where appropriate.
- Storage-backed behavior flows through thin CLI -> service -> store helpers rather than inlining persistence inside the entrypoint.
- List output is already ascending by stable ID and displays done state via `[ ]` / `[x]`.

### Integration Points
- `src/cli.js` needs to replace the placeholder `done is not implemented yet` branch without regressing earlier help/validation paths.
- `src/todo-service.js` should add the persisted completion mutation and reuse the existing `{ nextId, items }` document shape.
- `src/todo-store.js` is the likely place for any Phase 3 safe-write hardening needed to satisfy `DATA-03`.
- The current test suites should remain the base for Phase 3 regression coverage, with new completion-specific cases added alongside them.

</code_context>

<specifics>
## Specific Ideas

- `todo done abc`, `todo done 0`, and `todo done -3` should all surface the same positive-integer error plus the existing `todo done <id>` usage line.
- `todo done 01` should be accepted as ID `1`, not rejected for formatting.
- A successful completion should confirm both the stable ID and title immediately with `Completed todo #<id>: <title>`.
- Numeric-but-missing IDs and already-done IDs should use targeted short errors with no usage hint.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 3-Reliable Completion by Stable ID*
*Context gathered: 2026-06-19*
