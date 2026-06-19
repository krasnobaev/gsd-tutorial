---
phase: 03-reliable-completion-by-stable-id
verified: 2026-06-19T10:46:30Z
status: passed
score: 8/8 must-haves verified
behavior_unverified: 0
overrides_applied: 0
---

# Phase 3: Reliable Completion by Stable ID Verification Report

**Phase Goal:** Users can complete saved todos by stable numeric ID without losing valid local data.
**Verified:** 2026-06-19T10:46:30Z
**Status:** passed
**Re-verification:** No — initial verification

## User Flow Coverage

| Step | Expected | Evidence | Status |
| --- | --- | --- | --- |
| 1 | `todo done 1` completes an existing saved todo and prints the locked success text. | `src/cli.js:87-112` validates the `done` branch, delegates to `completeTodo()`, and prints `Completed todo #${todo.id}: ${todo.title}` via `showDoneSuccess()`. `src/todo-service.js:44-60` finds the todo by stable `id`, marks `done = true`, updates `updatedAt`, and persists once. `test/phase3-completion.test.js:56-89` asserts `Completed todo #1: buy milk`. Named behavioral check `node --test test/phase3-completion.test.js --test-name-pattern "done success"` passed. | ✓ VERIFIED |
| 2 | A later `todo list` shows the same stable numeric ID as done, while preserving the original title and `createdAt`. | `src/cli.js:40-46,115-122` renders persisted todos as `id. [x] title`. `src/todo-service.js:39-41` returns items sorted by stable `id`. `test/phase3-completion.test.js:67-84` proves list output becomes `1. [x] buy milk`, `id` stays `1`, `title` stays `buy milk`, `createdAt` is unchanged, and only `updatedAt` changes. | ✓ VERIFIED |
| 3 | Invalid `done` IDs (non-numeric, zero, negative, malformed decimal) print `Todo ID must be a positive integer.` plus `Usage: todo done <id>`. | `src/cli.js:49-56` accepts only digit-only decimal strings and rejects values `<= 0`. `src/cli.js:96-100` maps invalid parses to the exact error plus usage. `test/phase3-completion.test.js:91-136` covers `abc`, `0`, `-3`, `1abc`, and `1.5`, all with exact stderr assertions and no store creation. | ✓ VERIFIED |
| 4 | Leading-zero input like `todo done 01` is accepted as ID `1`, while numeric missing IDs print a targeted not-found error with no usage hint. | `src/cli.js:49-56` parses `01` with `Number.parseInt(..., 10)` after digit-only validation. `src/todo-service.js:48-50` throws `TODO_NOT_FOUND` with `Todo #${id} not found.` and `src/cli.js:106-109` prints that message alone. `test/phase3-completion.test.js:138-159` proves `done 01` completes todo `1`; `test/phase3-completion.test.js:161-179` proves `done 999` exits 1 with `Todo #999 not found.` and unchanged store bytes. | ✓ VERIFIED |
| 5 | Completing an already-done todo exits non-zero, prints `Todo #<id> is already done.`, and leaves storage unchanged. | `src/todo-service.js:52-54` rejects already-done records before any mutation or save. `src/cli.js:106-109` maps `TODO_ALREADY_DONE` to stderr and exit `1`. `test/phase3-completion.test.js:181-202` verifies the second `done 1` call leaves `data/todos.json` byte-for-byte unchanged. Manual spot-check `rm -rf data && node bin/todo.js add "buy milk" && node bin/todo.js done 1 && node bin/todo.js list && node bin/todo.js done 1` printed the expected success/list/already-done sequence. | ✓ VERIFIED |
| 6 | Extra `done` arguments are rejected with `Too many arguments for done.` plus `Usage: todo done <id>`. | `src/cli.js:92-94` rejects `rest.length > 1` with the exact message through `showMissingArgument()`. `test/phase3-completion.test.js:117-120,123-129` asserts `todo done 1 extra` exits `1` with the locked stderr contract. | ✓ VERIFIED |
| 7 | Successful `add` and `done` runs both use one centralized safe-write path so later loads still see valid JSON. | `src/todo-service.js:22-35` and `44-58` both persist through `saveTodoStore(document, options)`. `src/todo-store.js:43-55` validates the whole document, writes a sibling temp file with `fs.writeFileSync(..., { encoding: 'utf8', flush: true })`, then replaces the live store with `fs.renameSync()`. `test/phase2-persistence.test.js:162-180` re-proves the add path leaves parseable JSON; `test/phase3-completion.test.js:56-89` proves the done path leaves loadable JSON and a later `list` succeeds. | ✓ VERIFIED |
| 8 | Phase 1 help/bootstrap/validation behavior and Phase 2 add/list/stable-ID behavior remain intact. | `package.json:12-14` keeps all three suites in the default test command. Full regression check `npm test` passed `18/18`, covering `test/phase1-cli.test.js`, `test/phase2-persistence.test.js`, and `test/phase3-completion.test.js`. That preserves the earlier help, bootstrap, add, list, trim/reject, duplicate, and stable-ID contracts. | ✓ VERIFIED |

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
| --- | --- | --- | --- |
| 1 | User can mark a saved to-do item done by running `todo done <id>`. | ✓ VERIFIED | `src/cli.js:87-112`; `src/todo-service.js:44-60`; `test/phase3-completion.test.js:56-89`; named test command passed. |
| 2 | A later `todo list` shows the correct item as done while preserving its original numeric ID. | ✓ VERIFIED | `src/cli.js:40-46,115-122`; `src/todo-service.js:39-41`; `test/phase3-completion.test.js:67-84`. |
| 3 | User receives a clear error when `todo done` is given a non-numeric or nonexistent ID. | ✓ VERIFIED | `src/cli.js:49-56,92-100,106-109`; `src/todo-service.js:48-54`; `test/phase3-completion.test.js:91-179`. |
| 4 | After normal `add` and `done` runs, saved data remains valid and loadable on later CLI runs. | ✓ VERIFIED | `src/todo-store.js:43-55`; `src/todo-service.js:22-35,44-58`; `test/phase2-persistence.test.js:162-180`; `test/phase3-completion.test.js:56-89`; manual add→done→list spot-check left valid JSON. |
| 5 | Invalid `done` IDs such as non-numeric, zero, or negative input print `Todo ID must be a positive integer.` plus `Usage: todo done <id>`. | ✓ VERIFIED | `src/cli.js:49-56,96-100`; `test/phase3-completion.test.js:91-136`. |
| 6 | Leading-zero input such as `todo done 01` is accepted as ID `1`, while a missing saved record prints `Todo #<id> not found.` with no usage hint. | ✓ VERIFIED | `src/cli.js:49-56`; `src/todo-service.js:48-50`; `test/phase3-completion.test.js:138-179`. |
| 7 | Attempting to complete an already-done todo exits non-zero, prints `Todo #<id> is already done.`, and leaves storage bytes unchanged. | ✓ VERIFIED | `src/todo-service.js:52-54`; `src/cli.js:106-109`; `test/phase3-completion.test.js:181-202`; manual spot-check matched. |
| 8 | Extra `done` arguments print `Too many arguments for done.` plus `Usage: todo done <id>`. | ✓ VERIFIED | `src/cli.js:92-94`; `test/phase3-completion.test.js:117-129`. |

**Score:** 8/8 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
| --- | --- | --- | --- |
| `package.json` | Default test command includes the Phase 3 completion suite | ✓ VERIFIED | `package.json:12-14` runs `node --test test/phase1-cli.test.js test/phase2-persistence.test.js test/phase3-completion.test.js`. |
| `bin/todo.js` | Entrypoint forwards argv into the CLI router | ✓ VERIFIED | `bin/todo.js:1-5` is a shebang entrypoint that requires `../src/cli` and sets `process.exitCode = run(process.argv, process)`. |
| `src/cli.js` | Exact `done` parsing, success output, and error mapping | ✓ VERIFIED | `src/cli.js:35-37,49-56,87-112` contains success output, digit-only ID parsing, extra-arg rejection, invalid-ID rejection, and not-found/already-done handling. |
| `src/todo-service.js` | Completion business rules for a stable numeric ID | ✓ VERIFIED | `src/todo-service.js:44-60` exports `completeTodo`, finds a record by `id`, rejects not-found/already-done, mutates only the targeted item, and saves once. |
| `src/todo-store.js` | Centralized safe whole-document persistence for add and done | ✓ VERIFIED | `src/todo-store.js:43-55` validates the document, writes a temp sibling file with `flush: true`, renames it over the live file, and removes the temp file on error. |
| `test/phase3-completion.test.js` | Real-process completion coverage with repo-data locking | ✓ VERIFIED | `test/phase3-completion.test.js:25-45` implements the shared repo-data lock; `56-202` covers success, validation, leading-zero, not-found, and already-done flows. |
| `test/phase2-persistence.test.js` | Add-path JSON-validity regression after safe-write refactor | ✓ VERIFIED | `test/phase2-persistence.test.js:162-180` parses `data/todos.json` after `todo add` and proves a later `todo list` still loads it. |

### Key Link Verification

| From | To | Via | Status | Details |
| --- | --- | --- | --- | --- |
| `src/cli.js` | `src/todo-service.js` | `done` delegates the normalized ID to `completeTodo()` | ✓ WIRED | `src/cli.js:2,96-104` imports `completeTodo` and passes the parsed numeric ID into it. |
| `src/todo-service.js` | `src/todo-store.js` | Completion logic loads the document and persists through `saveTodoStore()` | ✓ WIRED | `src/todo-service.js:1,45,58` imports `loadTodoStore/saveTodoStore` and uses them in `completeTodo()`. |
| `src/todo-store.js` | `data/todos.json` | Save writes a temp sibling file, flushes it, and renames it over the live store | ✓ WIRED | `src/todo-store.js:45-51` resolves `data/todos.json`, writes `${todosPath}.*.tmp`, then `renameSync()` replaces the live file. |
| `src/todo-service.js` | `test/phase3-completion.test.js` | Not-found and already-done branches are proven without rejected writes | ✓ WIRED | `test/phase3-completion.test.js:161-179,181-202` asserts exact `TODO_NOT_FOUND`/`TODO_ALREADY_DONE` user-visible outcomes and unchanged file bytes. |
| `test/phase2-persistence.test.js` | `src/todo-store.js` | Add regression re-proves successful writes still leave parseable JSON | ✓ WIRED | `test/phase2-persistence.test.js:167-176` reads raw store bytes, `JSON.parse`s them, then runs `todo list` successfully. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| --- | --- | --- | --- | --- |
| `src/cli.js` | `todo` in `showDoneSuccess()` | `completeTodo()` → `loadTodoStore()` / `saveTodoStore()` → `data/todos.json` | Yes — real-process tests show the persisted record changes to `done: true`, keeps `id/title/createdAt`, and prints the saved title back to the CLI. | ✓ FLOWING |
| `src/cli.js` | `todos` in `showTodoList()` | `listTodos()` → `loadTodoStore()` → `ensureTodoStore()` / `data/todos.json` | Yes — after `done 1`, a later `list` renders `1. [x] buy milk`, proving list output comes from persisted state, not hardcoded text. | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| --- | --- | --- | --- |
| Phase 3 done success path | `node --test test/phase3-completion.test.js --test-name-pattern "done success"` | Passed; Node reported `pass 5 fail 0` for the Phase 3 suite run. | ✓ PASS |
| Full regression coverage | `npm test` | Passed; Node reported `tests 18`, `pass 18`, `fail 0`. | ✓ PASS |
| Real CLI add → done → list → already-done | `rm -rf data && node bin/todo.js add "buy milk" && node bin/todo.js done 1 && node bin/todo.js list && node bin/todo.js done 1` | Printed `Added todo #1: buy milk`, `Completed todo #1: buy milk`, `1. [x] buy milk`, then `Todo #1 is already done.`; `data/todos.json` remained valid JSON with `done: true`, `nextId: 2`. Final exit was non-zero as expected for the last rejected completion. | ✓ PASS |

### Probe Execution

| Probe | Command | Result | Status |
| --- | --- | --- | --- |
| — | `find . -path './scripts/*/tests/probe-*.sh' -type f` plus phase-doc grep | No declared or conventional probe scripts found for Phase 3. | ? SKIP |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| --- | --- | --- | --- | --- |
| `CMD-03` | `03-01-PLAN.md`, `03-02-PLAN.md` | User can mark a saved to-do item as done by stable numeric ID by running `todo done <id>`. | ✓ SATISFIED | `src/cli.js:87-112`; `src/todo-service.js:44-60`; `test/phase3-completion.test.js:56-89,138-202`. |
| `DATA-03` | `03-01-PLAN.md`, `03-02-PLAN.md` | User's saved data remains valid if the CLI exits normally during add or done operations. | ✓ SATISFIED | `src/todo-store.js:43-55`; `src/todo-service.js:22-35,44-58`; `test/phase2-persistence.test.js:162-180`; `test/phase3-completion.test.js:56-89,161-202`. |
| `UX-02` | `03-02-PLAN.md` | User receives a clear error when they provide a non-numeric or nonexistent ID to `todo done`. | ✓ SATISFIED | `src/cli.js:49-56,92-100,106-109`; `src/todo-service.js:48-54`; `test/phase3-completion.test.js:91-179`. |

No orphaned Phase 3 requirements were found in `.planning/REQUIREMENTS.md`.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| --- | --- | --- | --- | --- |
| `test/phase3-completion.test.js`, `test/phase2-persistence.test.js` | `25-45`, `25-45` | Shared repo-local test data guarded by `.repo-data-test.lock` | ℹ️ Info | The suites serialize access to `data/todos.json`; acceptable for this local single-user CLI, but external commands run in parallel with the tests can still interfere because the lock is test-harness-local. |
| `src/todo-store.js` | `49-54` | Temp-file cleanup on write/rename failure has no direct negative-path test | ℹ️ Info | Normal successful write reliability is covered and satisfied; explicit simulated filesystem-failure coverage is still absent, but that is outside the phase contract. |

### Gaps Summary

No blocking gaps found. The codebase evidence shows that Phase 3 actually achieves the goal: users can complete saved todos by stable numeric ID, receive the locked validation and rejection messages, and continue to load valid local JSON after successful `add` and `done` runs through the centralized safe-write path.

---

_Verified: 2026-06-19T10:46:30Z_
_Verifier: the agent (gsd-verifier)_
