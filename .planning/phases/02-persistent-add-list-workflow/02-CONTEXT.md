# Phase 2: Persistent Add/List Workflow - Context

**Gathered:** 2026-06-19
**Status:** Ready for planning

<domain>
## Phase Boundary

This phase adds real `todo add` and `todo list` behavior on top of the Phase 1 command contract. It covers creating persisted todo items with stable numeric IDs, listing saved todos from `data/todos.json`, and preserving those records across CLI runs without changing the locked Phase 1 help and validation behavior.

</domain>

<decisions>
## Implementation Decisions

### Add Command Input
- **D-01:** `todo add` should trim surrounding whitespace from the title and reject input that is empty after trimming.
- **D-02:** Duplicate titles are allowed and should be stored as separate todos.
- **D-03:** Successful `todo add` should print a short confirmation that includes the new stable ID.
- **D-04:** Empty-after-trim add input should print a short error plus `todo add` usage.
- **D-05:** Internal spacing inside the title should be preserved after trimming the ends.

### Stable IDs and Stored Fields
- **D-06:** IDs should always increase from `nextId`; future deletion must not cause ID reuse.
- **D-07:** Phase 2 should add both `createdAt` and `updatedAt` fields.
- **D-08:** Timestamps should use ISO 8601 UTC strings.

### the agent's Discretion
- List formatting details beyond showing visible stable IDs and done status are open to standard simple CLI presentation.
- Display ordering can follow the simplest stable approach that preserves ID consistency and Phase 1 behavior.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Scope
- `.planning/PROJECT.md` — current product scope, validated Phase 1 outcomes, and locked storage/runtime decisions.
- `.planning/REQUIREMENTS.md` — Phase 2 requirements `CMD-01`, `CMD-02`, and `DATA-01`.
- `.planning/ROADMAP.md` — Phase 2 goal, dependency on Phase 1, and success criteria.

### Prior Phase Decisions
- `.planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md` — locked help, validation, empty-state, and bootstrap behavior that Phase 2 must preserve.
- `.planning/phases/01-command-surface-storage-bootstrap/01-VERIFICATION.md` — verified evidence for what already works and should not regress.

### Research Guidance
- `.planning/research/SUMMARY.md` — roadmap implications, stable ID guidance, and small-CLI constraints.
- `.planning/research/ARCHITECTURE.md` — recommended store/service/CLI layering and JSON shape direction.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/cli.js` — existing command router with help, validation, and `list` bootstrap hook.
- `src/help.js` — canonical help and command-usage rendering that must stay consistent.
- `src/storage-path.js` — deterministic project-local `data/todos.json` resolution with test seam support.
- `src/storage-bootstrap.js` — current bootstrap/load path for the todo store.
- `test/phase1-cli.test.js` — smoke coverage pattern for CLI behavior and storage assertions.

### Established Patterns
- The codebase is CommonJS, Node built-ins only, and uses synchronous filesystem calls.
- CLI behavior returns numeric exit codes from `run()` and lets `bin/todo.js` assign `process.exitCode`.
- Storage-backed behavior is already isolated behind helper modules rather than being inlined into the entrypoint.

### Integration Points
- `todo add` should extend `src/cli.js` without breaking Phase 1 help/error flows.
- Real persisted list output should build on the existing `list` branch and bootstrap path.
- Store-shape changes must remain compatible with the current `{ nextId, items }` bootstrap document.

</code_context>

<specifics>
## Specific Ideas

- A successful add flow should confirm the new stable ID immediately.
- Stored todos should gain `createdAt` and `updatedAt` in ISO 8601 UTC form during Phase 2.
- The implementation should preserve the Phase 1 empty-state message for an empty store.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 2-Persistent Add/List Workflow*
*Context gathered: 2026-06-19*
