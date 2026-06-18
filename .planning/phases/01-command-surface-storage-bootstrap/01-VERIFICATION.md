---
phase: 01-command-surface-storage-bootstrap
verified: 2026-06-18T23:26:07Z
status: passed
score: 6/6 must-haves verified
behavior_unverified: 0
overrides_applied: 0
---

# Phase 1: Command Surface & Storage Bootstrap Verification Report

**Phase Goal:** Users can run the todo CLI with a predictable command contract and automatic local storage bootstrap.
**Verified:** 2026-06-18T23:26:07Z
**Status:** passed
**Re-verification:** No — initial verification

## User Flow Coverage

| Step | Expected | Evidence | Status |
| --- | --- | --- | --- |
| 1 | `todo`, `todo help`, and `todo --help` show the same canonical help contract. | `bin/todo.js:3-5` forwards argv into `run()`. `src/cli.js:40-46` routes bare/no-command and help flags to one `showHelp()`. `src/help.js:1-19` defines one canonical help block. `test/phase1-cli.test.js:73-91` covers bare/help/--help. Spot-check: `node bin/todo.js` printed the expected help and exited 0. | ✓ VERIFIED |
| 2 | Unknown commands show a one-line error plus full help and exit non-zero. | `src/cli.js:13-17,74` writes `Unknown command: ${command}` plus `renderHelp()` and returns `1`. `test/phase1-cli.test.js:93-101` asserts stderr/help and no storage creation. Spot-check: `node bin/todo.js nope` printed the error plus help and exited 1. | ✓ VERIFIED |
| 3 | Missing required args for supported commands show short command-specific usage and exit non-zero. | `src/cli.js:48-61` guards `add` and `done` before any other work. `src/help.js:16-27` provides command-specific usage strings. `test/phase1-cli.test.js:103-120` asserts exact output and exit 1 for missing `add` text and missing `done` ID. | ✓ VERIFIED |
| 4 | `todo list` on a fresh workspace silently creates valid empty storage and succeeds. | `src/cli.js:64-72` calls `ensureTodoStore()` only in the `list` branch. `src/storage-path.js:3-7` resolves deterministic `data/todos.json`. `src/storage-bootstrap.js:12-37` creates `data/`, writes `{ nextId: 1, items: [] }`, and loads it. `test/phase1-cli.test.js:147-163` verifies the real entrypoint creates repo-local storage silently and exits 0. Additional temp-dir spot-check returned `{\"exit\":0,\"exists\":true,\"data\":{\"nextId\":1,\"items\":[]}}`. | ✓ VERIFIED |
| 5 | Empty `todo list` output stays user-focused and points to `todo add` without storage-internals wording. | `src/cli.js:31-34,67-68` prints `No todos yet. Use \`todo add "<text>"\` to add your first item.` when `items.length === 0`. `test/phase1-cli.test.js:132-140,153-160` asserts the exact empty-state output. | ✓ VERIFIED |
| 6 | Invalid or incomplete commands do not create storage because validation happens before bootstrap. | `src/cli.js:40-63` returns from help/unknown/missing-arg branches before the `list` branch. `test/phase1-cli.test.js:94-120,166-179` asserts no `data/todos.json` is created on unknown or missing-arg paths. Temp-dir spot-check for `todo done` returned `{\"exit\":1,\"exists\":false}`. | ✓ VERIFIED |

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
| --- | --- | --- | --- |
| 1 | User receives clear usage guidance when they run an unknown command. | ✓ VERIFIED | `src/cli.js:13-17,74`; `test/phase1-cli.test.js:93-101`; `node bin/todo.js nope` exited 1 with `Unknown command: nope` plus full help. |
| 2 | User receives clear usage guidance when they omit required arguments for a supported command. | ✓ VERIFIED | `src/cli.js:48-61`; `src/help.js:16-19`; `test/phase1-cli.test.js:103-120` verifies exact command-specific usage for `add` and `done`. |
| 3 | User can run the CLI before any data file exists and have valid empty storage initialized automatically. | ✓ VERIFIED | `src/cli.js:64-72`; `src/storage-path.js:3-7`; `src/storage-bootstrap.js:12-37`; `test/phase1-cli.test.js:147-163` verifies `data/todos.json` is created with `{ nextId: 1, items: [] }`. |
| 4 | Users who run `todo`, `todo help`, or `todo --help` see the same terse help output. | ✓ VERIFIED | `src/cli.js:40-46`; `src/help.js:1-19`; `test/phase1-cli.test.js:73-91`. |
| 5 | `todo list` with no saved items prints a friendly next-step message that points to `todo add` without talking about storage internals. | ✓ VERIFIED | `src/cli.js:31-34,67-68`; `test/phase1-cli.test.js:132-140,153-155`. |
| 6 | Invalid or incomplete commands do not create `data/todos.json` because validation runs before bootstrap. | ✓ VERIFIED | `src/cli.js:40-65`; `test/phase1-cli.test.js:94-120,166-179`; temp-dir spot-check confirmed `exists:false` on invalid `done`. |

**Score:** 6/6 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
| --- | --- | --- | --- |
| `package.json` | CommonJS CLI metadata, `bin` wiring, native test script | ✓ VERIFIED | Lines 1-15 define `type: commonjs`, `bin.todo`, Node 22+ engine, and `scripts.test`. |
| `bin/todo.js` | Executable CLI entrypoint | ✓ VERIFIED | Lines 1-5 include shebang, require `../src/cli`, and forward `process.argv` into `run()`. |
| `src/cli.js` | Command routing, validation order, exit-code behavior | ✓ VERIFIED | 79 substantive lines covering help, unknown command, missing args, `list`, and empty-state handling. Wired to help and bootstrap modules. |
| `src/help.js` | Canonical help renderer and command usage text | ✓ VERIFIED | Lines 1-32 provide one shared help block plus `add`/`done` usage strings used by the router. |
| `src/storage-path.js` | Deterministic resolution of `data/todos.json` | ✓ VERIFIED | Lines 1-12 resolve repo-local storage from project root, with `baseDir` override for tests. |
| `src/storage-bootstrap.js` | Silent empty-store creation and loading | ✓ VERIFIED | Lines 1-43 create `data/`, initialize valid JSON, read it back, and validate `nextId/items` shape. |
| `test/phase1-cli.test.js` | Executable CLI smoke coverage for command surface and bootstrap | ✓ VERIFIED | 180 lines of substantive tests covering help, misuse branches, bootstrap, empty list, and no-bootstrap-on-invalid-input. |

### Key Link Verification

| From | To | Via | Status | Details |
| --- | --- | --- | --- | --- |
| `bin/todo.js` | `src/cli.js` | Entrypoint requires the CLI module and forwards argv | ✓ WIRED | `bin/todo.js:3-5` does `require('../src/cli')` and `process.exitCode = run(process.argv, process)`. |
| `src/cli.js` | `src/help.js` | Router reuses canonical help and command usage helpers | ✓ WIRED | `src/cli.js:1,9,15,21` imports `renderHelp/renderCommandUsage` and uses both in help/error branches. |
| `src/cli.js` | `src/storage-bootstrap.js` | Valid `list` command ensures the store exists before rendering empty state | ✓ WIRED | `src/cli.js:2,64-68` imports `ensureTodoStore()` and calls it only in the `list` branch. |
| `src/storage-bootstrap.js` | `src/storage-path.js` | Bootstrap resolves deterministic repo-local path before creating storage | ✓ WIRED | `src/storage-bootstrap.js:3,13` imports `resolveTodosPath()` and uses it to derive the file path. |
| `src/storage-bootstrap.js` | `data/todos.json` | Missing-file path writes Phase 2-compatible empty document | ✓ WIRED | `src/storage-bootstrap.js:18-23` writes and reads the JSON store; test assertions confirm `{ nextId: 1, items: [] }`. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| --- | --- | --- | --- | --- |
| `src/cli.js` | `store.data.items` | `ensureTodoStore()` → `src/storage-bootstrap.js` → `data/todos.json` | Yes — bootstrap writes valid JSON and reloads it before `list` inspects `items.length`. | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| --- | --- | --- | --- |
| Bare CLI help | `node bin/todo.js` | Printed canonical help block and `EXIT:0`. | ✓ PASS |
| Unknown command guidance | `node bin/todo.js nope` | Printed `Unknown command: nope` plus full help and `EXIT:1`. | ✓ PASS |
| Fresh-storage bootstrap | Inline `node` spot-check calling `run(['node','todo','list'], io, { baseDir })` | Returned `exit:0`, created temp `data/todos.json`, and loaded `{ nextId: 1, items: [] }`. | ✓ PASS |
| Invalid command avoids bootstrap | Inline `node` spot-check calling `run(['node','todo','done'], io, { baseDir })` | Returned `exit:1` and left `exists:false` for temp `data/todos.json`. | ✓ PASS |
| Existing automated coverage | `node --test test/phase1-cli.test.js --test-name-pattern "help: bare todo prints the full help screen and exits 0"` | Node ran the phase test file and reported `pass 8 fail 0`, covering help, misuse, bootstrap, and no-bootstrap assertions. | ✓ PASS |

### Probe Execution

| Probe | Command | Result | Status |
| --- | --- | --- | --- |
| — | Probe discovery (`find scripts -path '*/tests/probe-*.sh'`) | No declared or conventional probe scripts found for this phase. | ? SKIP |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| --- | --- | --- | --- | --- |
| `UX-01` | `01-01-PLAN.md` | User receives clear usage guidance when they run an unknown command or omit required arguments. | ✓ SATISFIED | `src/cli.js:13-22,48-61,74`; `src/help.js:16-19`; `test/phase1-cli.test.js:93-120`. |
| `DATA-02` | `01-02-PLAN.md` | User can run the CLI before any data file exists and have the tool initialize valid empty storage automatically. | ✓ SATISFIED | `src/cli.js:64-72`; `src/storage-path.js:3-7`; `src/storage-bootstrap.js:12-37`; `test/phase1-cli.test.js:147-163`. |

No orphaned Phase 1 requirements were found in `.planning/REQUIREMENTS.md`.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| --- | --- | --- | --- | --- |
| `test/phase1-cli.test.js` | 123-145 | Direct `run()` seam test instead of entrypoint-only coverage | ℹ️ Info | By itself this would not prove `bin/todo.js` wiring or default repo-local path, but Phase 1 also includes real-entrypoint coverage at lines 147-163, so this is not a blocker. |
| `src/storage-bootstrap.js` | 25-31 | Existing invalid JSON throws uncaught error path | ℹ️ Info | Corrupted-store recovery is untested and not user-friendly yet, but Phase 1 requirements only cover missing-file bootstrap, not damaged-file recovery. |

### Gaps Summary

No blocking gaps found. The codebase, wiring, data flow, and executed checks support the Phase 1 goal and both requested requirements.

---

_Verified: 2026-06-18T23:26:07Z_
_Verifier: the agent (gsd-verifier)_
