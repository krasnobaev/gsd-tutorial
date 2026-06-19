# Walking Skeleton — Todo CLI

**Phase:** 1
**Generated:** 2026-06-19T01:18:16.184+03:00

## Capability Proven End-to-End

A user can invoke the local `todo` CLI, get clear help for invalid usage, and run `todo list` in a fresh repository to silently create `data/todos.json` and see an empty-state hint.

## Architectural Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Framework | Plain Node.js 22+ CommonJS CLI | Matches the Node-built-ins-only constraint and keeps module-relative path resolution simple in a greenfield repo. |
| Data layer | Human-readable JSON at deterministic project-local `data/todos.json` | Satisfies locked storage behavior and gives later phases a stable persistence target. |
| Auth | None | The product is a single-user local CLI with no sign-in surface. |
| Deployment target | Local terminal execution via `node bin/todo.js` and npm `bin` wiring | The product is intentionally command-line only and does not require a server or hosted runtime. |
| Directory layout | `bin/` entrypoint, `src/` CLI and storage modules, `test/` native smoke tests, `data/` runtime storage | Keeps parsing, storage, and verification separate without adding framework overhead. |

## Stack Touched in Phase 1

- [x] Project scaffold (Node CLI package metadata, bin entrypoint, native `node:test`)
- [x] Routing — one real CLI route set (`help`, validation branches, `list`)
- [x] Database — deterministic local JSON read/write bootstrap at `data/todos.json`
- [x] UI — terminal help, error, and empty-state text wired to the executable CLI
- [x] Deployment — documented local full-stack run command: `node bin/todo.js list`

## Out of Scope (Deferred to Later Slices)

- Persisting real todo items from `todo add`
- Stable ID allocation and rendered saved-item rows
- `todo done <id>` mutation behavior and invalid-ID domain errors
- Safe-write mutation strategy for normal add/done updates
- Any external packages, databases, GUI/TUI flows, or cloud sync

## Subsequent Slice Plan

Each later phase adds one vertical slice on top of this skeleton without altering its architectural decisions:

- Phase 2: Persist real `todo add` and `todo list` behavior with stable numeric IDs.
- Phase 3: Persist `todo done <id>` safely with clear invalid-ID errors and reliable normal-write behavior.
