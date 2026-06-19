# Phase 1: Command Surface & Storage Bootstrap - Context

**Gathered:** 2026-06-19
**Status:** Ready for planning

<domain>
## Phase Boundary

This phase defines the user-facing command contract and first-run bootstrap behavior for the Todo CLI. It covers help/usage behavior, validation flow, automatic creation of project-local storage for valid storage-backed commands, and the empty-state behavior of `todo list`.

</domain>

<decisions>
## Implementation Decisions

### Help and Usage Style
- **D-01:** Help output should be terse: a `Usage:` line first, then one command per line with a short description and exactly one example.
- **D-02:** Help should document only current v1 commands and list them in this order: `add`, `list`, `done`, then `help`.
- **D-03:** The CLI should support both `todo help` and `todo --help`.
- **D-04:** Running `todo` with no command should print the full help screen and exit successfully.
- **D-05:** Help examples should use realistic sample text such as `todo add "buy milk"`.
- **D-06:** Help should include a brief storage note: `Data file: data/todos.json`.

### Error Message Style
- **D-07:** Invalid usage errors should be short and direct, with a usage hint when helpful.
- **D-08:** Unknown commands should print a one-line error followed by the full help screen.
- **D-09:** Missing required arguments should print a short error plus command-specific usage rather than the full help screen.
- **D-10:** User-caused command errors should exit with a non-zero status code.

### Empty-State Output
- **D-11:** `todo list` with no saved items should print a friendly plain-text empty-state message plus a hint to use `todo add`.
- **D-12:** Empty-state output should stay focused on the next user action and should not mention storage initialization.
- **D-13:** An empty list is a valid result and should exit successfully.

### Bootstrap Behavior
- **D-14:** `data/todos.json` should be created only when a valid command that needs storage runs; Phase 1 explicitly includes `todo list` in that set.
- **D-15:** If `data/` is missing, the CLI should create both the directory and the file automatically.
- **D-16:** Successful bootstrap should be silent by default.
- **D-17:** Command validation must happen before bootstrap; invalid commands must not create storage.

### the agent's Discretion
None — the user locked the visible CLI behavior for this phase in detail.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Scope
- `.planning/PROJECT.md` — core value, constraints, and locked project decisions such as Node built-ins only and deterministic project-local storage.
- `.planning/REQUIREMENTS.md` — Phase 1 requirements `DATA-02` and `UX-01`, plus v1 boundaries.
- `.planning/ROADMAP.md` — Phase 1 goal, dependencies, and success criteria.

### Research Guidance
- `.planning/research/SUMMARY.md` — distilled research guidance and roadmap implications for the CLI, storage policy, and reliability priorities.
- `.planning/research/ARCHITECTURE.md` — recommended lightweight CLI layering and the `data/todos.json` project-local storage pattern.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- None yet — this is a greenfield repository with planning artifacts only.

### Established Patterns
- Planning already locks a dependency-free Node.js CLI with deterministic project-local storage at `data/todos.json`.
- Roadmap phases are vertical MVP slices; Phase 1 should deliver visible behavior without pulling Phase 2's full add/list/done implementation forward.

### Integration Points
- Future implementation should align with the roadmap's Phase 1 boundary and feed cleanly into Phase 2's persistent add/list workflow.

</code_context>

<specifics>
## Specific Ideas

- Help should show `todo add "<text>"`, `todo list`, `todo done <id>`, and `todo help` with one concrete example each.
- Storage location can be surfaced in help as a short note: `Data file: data/todos.json`.
- Empty-state output should guide the user toward `todo add` instead of talking about internal storage setup.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 1-Command Surface & Storage Bootstrap*
*Context gathered: 2026-06-19*
