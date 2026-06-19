---
phase: 02-persistent-add-list-workflow
verified: 2026-06-19T01:18:00Z
status: passed
score: 8/8 must-haves verified
behavior_unverified: 0
overrides_applied: 0
---

# Phase 2: Persistent Add/List Workflow Verification Report

**Phase Goal:** Users can add and review personal todos from the terminal with stable numeric IDs in deterministic project-local storage.
**Verified:** 2026-06-19T01:18:00Z
**Status:** passed
**Re-verification:** No — initial verification

## User Flow Coverage

| Step | Expected | Evidence | Status |
| --- | --- | --- | --- |
| 1 | `todo add "<text>"` creates a real todo and prints a short success message with the stable ID. | `src/cli.js:56-63` routes `add` to `addTodo()` and prints `Added todo #${todo.id}: ${todo.title}`. `src/todo-service.js:16-30` loads the persisted document, allocates `id: document.nextId`, increments `nextId`, and saves. `test/phase2-persistence.test.js:56-71` asserts `Added todo #1: buy milk`. | ✓ VERIFIED |
| 2 | A later `todo list` run shows saved items with visible numeric IDs and done status. | `src/cli.js:83-90` calls `listTodos()` and renders non-empty output. `src/cli.js:35-41` formats each line as `${id}. [ ] ${title}` or `${id}. [x] ${title}`. `src/todo-service.js:33-35` returns items sorted by `id`. `test/phase2-persistence.test.js:62-71` asserts `1. [ ] buy milk`. | ✓ VERIFIED |
| 3 | Saved items survive process restarts in deterministic project-local `data/todos.json`. | `src/storage-path.js:5-6` fixes storage at `data/todos.json`. `src/todo-store.js:34-46` loads via bootstrap and writes the full JSON document back to disk. `test/phase2-persistence.test.js:61-86` runs real CLI processes, reads `data/todos.json`, and verifies `nextId: 2` plus one saved item. | ✓ VERIFIED |
| 4 | New items keep stable numeric IDs as more items are added later; IDs advance from `nextId` without reuse. | `src/todo-service.js:17-28` assigns `id` from `document.nextId` and then increments `document.nextId += 1`. `test/phase2-persistence.test.js:132-155` asserts duplicate titles receive IDs `1` and `2` and that `store.nextId === 3`. Manual spot-check produced two persisted items with IDs `1` and `2` and `nextId: 3`. | ✓ VERIFIED |
| 5 | Add input trims surrounding whitespace only and preserves internal spacing. | `src/todo-service.js:9-14` normalizes with `rawTitle.trim()` and does not collapse internal spaces. `test/phase2-persistence.test.js:93-106` asserts `todo add "  buy   milk  "` prints and stores `buy   milk`. Manual spot-check printed `Added todo #1: buy   milk` and later listed `1. [ ] buy   milk`. | ✓ VERIFIED |
| 6 | Empty-after-trim add input is rejected with a short error plus `todo add` usage, and storage stays unchanged. | `src/todo-service.js:12-14` throws `INVALID_TODO_TITLE` with `Todo text cannot be empty.`. `src/cli.js:61-67` catches that code and reuses `showMissingArgument()` to print the error plus `Usage: todo add "<text>"`. `test/phase2-persistence.test.js:112-125` proves the file bytes are unchanged before vs. after rejected input. | ✓ VERIFIED |
| 7 | Duplicate titles are allowed and persist as separate items. | `src/todo-service.js:16-30` has no duplicate-title rejection path; every valid add appends a new record. `test/phase2-persistence.test.js:132-155` verifies two `buy milk` items both persist and list separately with distinct IDs. | ✓ VERIFIED |
| 8 | Locked Phase 1 help, unknown-command, missing-arg, bootstrap, and empty-list behavior still hold. | `src/cli.js:48-59,73-93` preserves Phase 1 validation/help branches around the new Phase 2 logic. `src/help.js:1-27` remains the canonical help/usage source. `src/storage-bootstrap.js:12-20` still silently initializes empty storage for `list`. `test/phase1-cli.test.js:98-216` remains green in the combined run, and direct spot-checks of `node bin/todo.js list` and `node bin/todo.js nope` matched the Phase 1 contract. | ✓ VERIFIED |

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
| --- | --- | --- | --- |
| 1 | User can add a to-do item by running `todo add "<text>"`. | ✓ VERIFIED | `src/cli.js:56-63`; `src/todo-service.js:16-30`; `test/phase2-persistence.test.js:56-67`. |
| 2 | User can run `todo list` and see saved items with visible stable numeric IDs and done status. | ✓ VERIFIED | `src/cli.js:35-41,83-90`; `src/todo-service.js:33-35`; `test/phase2-persistence.test.js:68-71`. |
| 3 | User can stop and rerun the CLI and still see the same saved items in project-local `data/todos.json`. | ✓ VERIFIED | `src/storage-path.js:5-6`; `src/todo-store.js:34-46`; `test/phase2-persistence.test.js:61-86`. |
| 4 | Existing items keep the same numeric IDs as new items are added later. | ✓ VERIFIED | `src/todo-service.js:17-28`; `test/phase2-persistence.test.js:132-155`; manual store output showed IDs `1`, `2`, `nextId: 3`. |
| 5 | `todo add` trims only surrounding whitespace and preserves internal spacing. | ✓ VERIFIED | `src/todo-service.js:9-14`; `test/phase2-persistence.test.js:93-106`. |
| 6 | Empty-after-trim add input is rejected with usage guidance and leaves storage unchanged. | ✓ VERIFIED | `src/cli.js:61-67`; `src/todo-service.js:12-14`; `test/phase2-persistence.test.js:112-125`. |
| 7 | Duplicate titles are allowed and still receive new monotonic stable IDs. | ✓ VERIFIED | `src/todo-service.js:16-30`; `test/phase2-persistence.test.js:132-155`. |
| 8 | Phase 1 help/unknown/missing-arg/bootstrap/empty-list behavior still holds. | ✓ VERIFIED | `test/phase1-cli.test.js:98-216`; combined command `node --test test/phase1-cli.test.js test/phase2-persistence.test.js` passed 12/12 tests. |

**Score:** 8/8 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
| --- | --- | --- | --- |
| `package.json` | Native test script includes Phase 1 and Phase 2 coverage | ✓ VERIFIED | `package.json:12-14` runs `node --test test/phase1-cli.test.js test/phase2-persistence.test.js`. |
| `bin/todo.js` | Entrypoint forwards CLI argv into the router | ✓ VERIFIED | `bin/todo.js:3-5` requires `../src/cli` and sets `process.exitCode = run(process.argv, process)`. |
| `src/cli.js` | Routed `add`/`list` behavior plus preserved Phase 1 branches | ✓ VERIFIED | 98 substantive lines; `add` branch at `56-70`, `list` branch at `83-90`, help/validation preserved at `48-59,73-93`. |
| `src/storage-path.js` | Deterministic project-local `data/todos.json` resolution | ✓ VERIFIED | `src/storage-path.js:5-6` resolves `<baseDir>/data/todos.json`. |
| `src/storage-bootstrap.js` | Missing-file bootstrap for valid empty storage | ✓ VERIFIED | `src/storage-bootstrap.js:12-38` creates `data/`, writes `{ nextId: 1, items: [] }`, and reloads it. |
| `src/todo-store.js` | Persistent document load/save with item/document validation | ✓ VERIFIED | `src/todo-store.js:5-46` validates each item shape, loads via bootstrap, and saves JSON back to disk. |
| `src/todo-service.js` | Add/list business rules, trim/reject logic, stable ID allocation, timestamps | ✓ VERIFIED | `src/todo-service.js:9-35` trims input, rejects empty-after-trim, assigns IDs from `nextId`, stamps `createdAt`/`updatedAt`, and returns sorted items. |
| `test/phase1-cli.test.js` | Regression coverage for locked Phase 1 behavior | ✓ VERIFIED | `test/phase1-cli.test.js:98-216` covers help, unknown, missing args, bootstrap, empty list, and no-bootstrap-on-invalid-input. |
| `test/phase2-persistence.test.js` | Real-process persistence coverage for add/list workflow and edge cases | ✓ VERIFIED | `test/phase2-persistence.test.js:56-160` covers add→list persistence, trim-only normalization, unchanged storage on rejected add, and duplicate-title monotonic IDs. |

### Key Link Verification

| From | To | Via | Status | Details |
| --- | --- | --- | --- | --- |
| `bin/todo.js` | `src/cli.js` | Entrypoint requires the CLI module and forwards argv | ✓ WIRED | `bin/todo.js:3-5`. |
| `src/cli.js` | `src/todo-service.js` | `add` and `list` delegate todo rules instead of inlining persistence logic | ✓ WIRED | `src/cli.js:2,56-63,83-90` imports `addTodo/listTodos` and uses both branches. |
| `src/todo-service.js` | `src/todo-store.js` | Service loads current document, allocates `id = nextId`, persists updated document | ✓ WIRED | `src/todo-service.js:1,16-28` imports `loadTodoStore/saveTodoStore` and calls both in `addTodo()`. |
| `src/todo-store.js` | `src/storage-bootstrap.js` | Store reuses bootstrap to guarantee deterministic `data/todos.json` before reads | ✓ WIRED | `src/todo-store.js:2,34-40` imports `ensureTodoStore()` and wraps its output. |
| `src/storage-bootstrap.js` | `src/storage-path.js` | Bootstrap resolves the fixed project-local data path before creating storage | ✓ WIRED | `src/storage-bootstrap.js:3,13-20` imports `resolveTodosPath()` and writes the initial document there. |
| `test/phase2-persistence.test.js` | `data/todos.json` | Real CLI tests read persisted JSON and assert `nextId`, IDs, titles, and timestamps | ✓ WIRED | `test/phase2-persistence.test.js:48-54,61-86,118-125,140-155` reads the store and asserts the persisted contract. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| --- | --- | --- | --- | --- |
| `src/cli.js` | `todo` in `showAddSuccess()` | `addTodo()` → `loadTodoStore()`/`saveTodoStore()` → `data/todos.json` | Yes — add writes a real persisted record, then returns the saved `id/title` for CLI output. | ✓ FLOWING |
| `src/cli.js` | `todos` in `showTodoList()` | `listTodos()` → `loadTodoStore()` → `ensureTodoStore()` → `data/todos.json` | Yes — list renders persisted items, and real-process tests prove the data survives later CLI runs. | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| --- | --- | --- | --- |
| Phase 2 persisted add/list contract | `node --test test/phase2-persistence.test.js` | Passed: `tests 4`, `pass 4`, `fail 0`. | ✓ PASS |
| Locked Phase 1 behavior + Phase 2 regression coverage | `node --test test/phase1-cli.test.js test/phase2-persistence.test.js` | Passed: `tests 12`, `pass 12`, `fail 0`. | ✓ PASS |
| Real CLI duplicate/trim persistence | `rm -rf data && node bin/todo.js add "  buy   milk  " && node bin/todo.js add "buy   milk" && node bin/todo.js list && cat data/todos.json && rm -rf data` | Printed `Added todo #1: buy   milk`, `Added todo #2: buy milk`, listed both IDs, and showed persisted `nextId: 3` with ISO UTC timestamps. | ✓ PASS |
| Empty-list bootstrap regression | `rm -rf data && node bin/todo.js list && rm -rf data` | Printed `No todos yet. Use \`todo add "<text>"\` to add your first item.` and exited 0. | ✓ PASS |
| Unknown-command regression | `rm -rf data && node bin/todo.js nope && rm -rf data` | Printed `Unknown command: nope` plus full help and exited 1. | ✓ PASS |

### Probe Execution

| Probe | Command | Result | Status |
| --- | --- | --- | --- |
| — | `find . -path './scripts/*/tests/probe-*.sh' -type f` and phase-doc grep | No conventional or phase-declared probe scripts found for Phase 2. | ? SKIP |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| --- | --- | --- | --- | --- |
| `CMD-01` | `02-01-PLAN.md`, `02-02-PLAN.md` | User can add a to-do item by running `todo add "<text>"`. | ✓ SATISFIED | `src/cli.js:56-63`; `src/todo-service.js:9-30`; `test/phase2-persistence.test.js:56-67,93-125`. |
| `CMD-02` | `02-01-PLAN.md`, `02-02-PLAN.md` | User can list saved to-do items with visible stable numeric IDs and done status by running `todo list`. | ✓ SATISFIED | `src/cli.js:35-41,83-90`; `src/todo-service.js:33-35`; `test/phase2-persistence.test.js:68-71,139-146`. |
| `DATA-01` | `02-01-PLAN.md`, `02-02-PLAN.md` | User's to-do items persist across CLI runs in a deterministic project-local `data/todos.json` file. | ✓ SATISFIED | `src/storage-path.js:5-6`; `src/todo-store.js:34-46`; `test/phase2-persistence.test.js:61-86,140-155`; manual store output confirmed durable JSON with monotonic `nextId`. |

No orphaned Phase 2 requirements were found in `.planning/REQUIREMENTS.md`.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| --- | --- | --- | --- | --- |
| `src/todo-store.js` | 43-46 | Direct whole-file rewrite with `fs.writeFileSync()` | ℹ️ Info | Safe-write hardening is still absent, but that is Phase 3 (`DATA-03`) scope; it does not block the Phase 2 add/list persistence goal. |
| `test/phase1-cli.test.js`, `test/phase2-persistence.test.js` | 75-96, 25-45 | Shared repo-local test data guarded by `.repo-data-test.lock` | ℹ️ Info | The suites intentionally serialize access to `data/todos.json`; acceptable for this local single-user CLI and not a blocker to Phase 2 behavior. |

### Gaps Summary

No blocking gaps found. The code, wiring, persisted data flow, regression suite, and direct CLI spot-checks all support the Phase 2 goal and the locked decisions for stable IDs, duplicate handling, trim/reject behavior, and persisted UTC timestamps.

---

_Verified: 2026-06-19T01:18:00Z_
_Verifier: the agent (gsd-verifier)_
