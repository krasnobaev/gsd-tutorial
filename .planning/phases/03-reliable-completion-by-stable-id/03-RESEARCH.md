# Phase 3: Reliable Completion by Stable ID - Research

**Researched:** 2026-06-19  
**Domain:** Node.js built-in CLI mutation safety and done-by-ID behavior  
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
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

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CMD-03 | User can mark a saved to-do item as done by stable numeric ID by running `todo done <id>`. [VERIFIED: REQUIREMENTS.md] | CLI parses one decimal ID, service completes by stable `id`, store persists whole-document update safely. [VERIFIED: codebase][CITED: https://nodejs.org/api/fs.html][CITED: https://man7.org/linux/man-pages/man2/rename.2.html] |
| DATA-03 | User's saved data remains valid if the CLI exits normally during add or done operations. [VERIFIED: REQUIREMENTS.md] | Replace direct target overwrite with same-directory temp write + flush + rename in the store layer so successful writes expose only complete JSON. [VERIFIED: codebase][CITED: https://nodejs.org/api/fs.html][CITED: https://man7.org/linux/man-pages/man2/rename.2.html] |
| UX-02 | User receives a clear error when they provide a non-numeric or nonexistent ID to `todo done`. [VERIFIED: REQUIREMENTS.md] | Reuse CLI-owned exact stderr/usage contract, with distinct paths for invalid ID, missing ID, extra args, not found, and already done. [VERIFIED: Phase 3 CONTEXT.md][VERIFIED: codebase] |
</phase_requirements>

## Summary

This repo already uses the right high-level seam for Phase 3: `bin/todo.js` forwards argv into a thin CLI router, `src/cli.js` owns user-facing messages and exit codes, `src/todo-service.js` owns todo business rules, and `src/todo-store.js` owns persisted document reads and writes. [VERIFIED: codebase] Phase 3 should preserve that layering and add `done` by extending the existing service/store path instead of pushing persistence logic into the CLI. [VERIFIED: codebase]

The main reliability gap is the current store write path. `saveTodoStore()` writes directly to `data/todos.json` with `fs.writeFileSync()`, and Node documents the default write flag as `'w'`, which truncates an existing file before writing. [VERIFIED: codebase][CITED: https://nodejs.org/api/fs.html] For `DATA-03`, the simplest safe built-in-only upgrade is: serialize the full JSON document, write it to a temp file in the same directory with `flush: true`, then replace the live file with `fs.renameSync()`. [CITED: https://nodejs.org/api/fs.html][CITED: https://man7.org/linux/man-pages/man2/rename.2.html]

The current test posture is also a good fit. The project already uses the native Node test runner, real CLI process coverage, and repo-data serialization via `.repo-data-test.lock`. [VERIFIED: package.json][VERIFIED: codebase] Phase 3 should add one dedicated completion-focused test file and extend the npm test script so done-by-ID behavior and safe-write regressions run with the existing Phase 1/2 suites. [VERIFIED: codebase]

**Primary recommendation:** Add one store-level safe-write helper used by both `add` and `done`, keep exact message parsing in `src/cli.js`, and implement done-by-ID business rules in `src/todo-service.js`. [VERIFIED: codebase][CITED: https://nodejs.org/api/fs.html][CITED: https://man7.org/linux/man-pages/man2/rename.2.html]

## Project Constraints (from copilot-instructions.md)

`copilot-instructions.md` is absent in this repository, so there are no additional project-local directives beyond the planning artifacts already read. [VERIFIED: repository inspection]

## Resolved Open Questions

1. **What safe-write level is enough for this phase?** Use a same-directory temp file, `fs.writeFileSync(..., { flush: true })`, then `fs.renameSync()` over `data/todos.json`; that is sufficient for the phase's "normal successful add/done runs leave valid JSON" requirement without expanding into crash-recovery or cross-process locking work. [VERIFIED: ROADMAP.md][CITED: https://nodejs.org/api/fs.html][CITED: https://man7.org/linux/man-pages/man2/rename.2.html]
2. **Where should done-by-ID logic live?** CLI keeps parsing/messages, service owns completion rules, store owns persistence. That matches the existing code seams and minimizes regression risk. [VERIFIED: codebase]
3. **How should numeric parsing behave?** Accept only decimal digit strings, then parse base 10; this admits `01` as `1` and rejects junk forms that JavaScript numeric coercion would mis-handle (`1abc`, `1.5`, `1e2`, `+1`). [VERIFIED: runtime probe][VERIFIED: Phase 3 CONTEXT.md]
4. **Should Phase 3 solve overlapping writers?** No new requirement asks for concurrent mutation safety, and the current suites already serialize repo-local store access with `.repo-data-test.lock`; planners should treat overlapping CLI writers as an explicit non-goal for this phase and avoid hand-rolled locking scope creep. [VERIFIED: REQUIREMENTS.md][VERIFIED: codebase][VERIFIED: STATE.md]

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Parse `todo done <id>` argv contract | CLI router | — | `src/cli.js` already owns missing-arg handling, exact stderr text, usage hints, and exit codes. [VERIFIED: codebase] |
| Validate decimal ID shape and extra args | CLI router | Service | Input-shape validation belongs at the command boundary; service should receive a normalized numeric ID, not raw argv fragments. [VERIFIED: codebase][VERIFIED: Phase 1 CONTEXT.md] |
| Enforce not-found / already-done / success rules | Service | CLI | Business outcomes depend on persisted todo state and already fit the service layer used by `add`/`list`. [VERIFIED: codebase][VERIFIED: Phase 3 CONTEXT.md] |
| Persist updated `done` state and `updatedAt` | Store | Service | Whole-document validation and disk writes already live in `src/todo-store.js`, while the service decides what changed. [VERIFIED: codebase][VERIFIED: Phase 3 CONTEXT.md] |
| Keep `data/todos.json` valid after successful writes | Store | — | The truncation-risking write path is concentrated in `saveTodoStore()`, so the safe-write fix belongs there and automatically protects both `add` and `done`. [VERIFIED: codebase][CITED: https://nodejs.org/api/fs.html] |
| Render completion success and error output | CLI router | — | Message wording is a locked user contract from context and Phase 1 patterns. [VERIFIED: Phase 3 CONTEXT.md][VERIFIED: Phase 1 CONTEXT.md] |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Node.js runtime | `>=22` in `package.json`; environment verified at `v24.16.0` | CLI runtime, built-in modules, native test runner | The project explicitly locks Node built-ins only, and the current repo/test stack already runs on Node's native facilities. [VERIFIED: package.json][VERIFIED: environment probe] |
| `node:fs` sync APIs | Built-in with Node 22+ | Read/write JSON store, `flush`, rename, mkdir | Existing code is synchronous and built on `node:fs`; Node documents `writeFileSync(..., { flush: true })` and `renameSync()` for the safe-write pattern. [VERIFIED: codebase][CITED: https://nodejs.org/api/fs.html] |
| `node:path` | Built-in with Node 22+ | Deterministic `data/todos.json` resolution | Current deterministic storage path is already centralized in `src/storage-path.js`. [VERIFIED: codebase] |
| `node:test` + `node:assert/strict` | Built-in with Node 22+ | Regression coverage for real CLI flows | Both existing suites already use the built-in runner and assertions successfully. [VERIFIED: package.json][VERIFIED: codebase][VERIFIED: environment probe] |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `node:child_process` (`spawnSync`) | Built-in with Node 22+ | Real entrypoint CLI assertions | Use for end-to-end command/output/persistence verification, matching Phase 1/2 test style. [VERIFIED: codebase] |
| `Date#toISOString()` | ECMAScript built-in | Persist UTC timestamps | Reuse for `updatedAt` mutation on success while preserving Phase 2 timestamp format. [VERIFIED: codebase][VERIFIED: Phase 2 CONTEXT.md] |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Same-directory temp write + flush + rename | Direct `fs.writeFileSync(target, json)` | Direct overwrite is shorter, but the default `'w'` flag truncates existing files before write, which is the exact risk Phase 3 is meant to reduce. [CITED: https://nodejs.org/api/fs.html] |
| Same-directory temp write + flush + rename | Add an external atomic-write package | Rejected because the project is locked to built-in modules only. [VERIFIED: PROJECT.md][VERIFIED: REQUIREMENTS.md] |
| Sync built-ins in existing layers | `fs/promises` refactor | Async I/O would widen scope and churn without a Phase 3 requirement; current codebase is already sync throughout. [VERIFIED: codebase] |

**Installation:**
```bash
# none — Phase 3 stays on Node.js built-in modules only
```

**Version verification:** `package.json` requires Node `>=22`, and this environment currently has Node `v24.16.0` and npm `11.16.0`. [VERIFIED: package.json][VERIFIED: environment probe]

## Package Legitimacy Audit

No external packages are introduced or recommended for this phase. [VERIFIED: PROJECT.md][VERIFIED: REQUIREMENTS.md]

## Architecture Patterns

### System Architecture Diagram

```text
argv
  |
  v
bin/todo.js
  |
  v
src/cli.js
  |-- validate command shape
  |-- reject missing/extra/invalid args with exact stderr contract
  |-- on success, delegate normalized ID
  v
src/todo-service.js
  |-- load current document
  |-- find item by stable id
  |-- branch: not found / already done / success
  |-- on success: set done=true, update updatedAt, preserve id/createdAt/title
  v
src/todo-store.js
  |-- validate full document
  |-- safe-write JSON to sibling temp file
  |-- flush temp file
  |-- rename temp file over data/todos.json
  v
data/todos.json
```

The current code already separates CLI, service, and store responsibilities; Phase 3 should extend that seam instead of collapsing layers. [VERIFIED: codebase]

### Recommended Project Structure

```text
bin/
└── todo.js              # Entrypoint, unchanged
src/
├── cli.js               # Command parsing, output contract, exit codes
├── help.js              # Canonical usage text
├── storage-path.js      # Deterministic data/todos.json path
├── storage-bootstrap.js # Bootstrap empty store
├── todo-store.js        # Load/validate/save + safe-write helper
└── todo-service.js      # add/list/done business rules
test/
├── phase1-cli.test.js
├── phase2-persistence.test.js
└── phase3-completion.test.js  # New completion + reliability coverage
```

### Pattern 1: Boundary Validation in the CLI
**What:** Validate arg count, parse ID input, and map each failure mode to the locked stderr/usage contract in `src/cli.js`. [VERIFIED: codebase][VERIFIED: Phase 3 CONTEXT.md]  
**When to use:** For missing ID, extra args, and invalid decimal input before touching storage. [VERIFIED: Phase 1 CONTEXT.md][VERIFIED: Phase 3 CONTEXT.md]  
**Example:**
```javascript
// Source: codebase + Phase 3 context
if (!rest[0]) return showMissingArgument(io, 'done', 'Missing required ID for done.');
if (rest.length > 1) return showMissingArgument(io, 'done', 'Too many arguments for done.');
if (!/^[0-9]+$/.test(rest[0]) || Number.parseInt(rest[0], 10) <= 0) {
  return showMissingArgument(io, 'done', 'Todo ID must be a positive integer.');
}
```

### Pattern 2: Service-Owned Completion Mutation
**What:** `completeTodo(id, options)` should load the document, find the matching item, enforce not-found/already-done rules, mutate only the targeted item, then save once. [VERIFIED: codebase][VERIFIED: Phase 3 CONTEXT.md]  
**When to use:** For all successful `done` state changes and all state-derived failure branches. [VERIFIED: Phase 3 CONTEXT.md]  
**Example:**
```javascript
// Source: codebase pattern from addTodo/listTodos
const { document } = loadTodoStore(options);
const todo = document.items.find((item) => item.id === id);
// branch on missing/already-done/success here
```

### Pattern 3: Store-Level Whole-Document Safe Write
**What:** Serialize the complete validated document, write it to a temp sibling file, flush it, and rename it over the live file. [CITED: https://nodejs.org/api/fs.html][CITED: https://man7.org/linux/man-pages/man2/rename.2.html]  
**When to use:** Every successful mutating save, including existing `add` and new `done`. [VERIFIED: codebase]  
**Example:**
```javascript
// Source: https://nodejs.org/api/fs.html + https://man7.org/linux/man-pages/man2/rename.2.html
const payload = `${JSON.stringify(document, null, 2)}\n`;
fs.writeFileSync(tempPath, payload, { encoding: 'utf8', flush: true });
fs.renameSync(tempPath, todosPath);
```

### Anti-Patterns to Avoid

- **Directly overwriting `data/todos.json`:** The current target-path write uses truncating semantics and is the wrong layer for Phase 3 reliability. [VERIFIED: codebase][CITED: https://nodejs.org/api/fs.html]
- **Parsing raw argv inside the service or store:** That would blur the existing seam and make exact error-contract preservation harder. [VERIFIED: codebase]
- **Treating already-done as success:** Context locks this as a non-zero error with unchanged storage. [VERIFIED: Phase 3 CONTEXT.md]
- **Changing list formatting or ID allocation while adding `done`:** Phase 1/2 verified help, list, stable ID, and timestamp behavior must remain intact. [VERIFIED: Phase 1 VERIFICATION.md][VERIFIED: Phase 2 VERIFICATION.md]

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Valid store replacement | Partial in-place JSON edits or direct target overwrites | Full-document serialize to temp sibling + flush + rename | This keeps successful writes exposing a complete JSON document at the live path. [CITED: https://nodejs.org/api/fs.html][CITED: https://man7.org/linux/man-pages/man2/rename.2.html] |
| Done command error UX | Separate ad-hoc message formatting in service/store | Existing CLI usage helpers and exact stderr branches | The output contract is already locked in context and matches Phase 1 style. [VERIFIED: codebase][VERIFIED: Phase 3 CONTEXT.md] |
| New ID scheme | Recomputed list-position IDs | Existing persisted `id` + `nextId` fields | Stable numeric IDs are already a validated project decision. [VERIFIED: PROJECT.md][VERIFIED: Phase 2 VERIFICATION.md] |
| Concurrency feature creep | Custom interprocess lock manager | Keep current single-writer assumption for v1 and test serialization pattern | Overlapping-write safety is not a listed Phase 3 requirement and would widen scope sharply. [VERIFIED: REQUIREMENTS.md][VERIFIED: codebase][VERIFIED: STATE.md] |

**Key insight:** Phase 3 needs safer persistence mechanics, not a new architecture; the simplest low-risk move is to harden the existing store save path so both `add` and `done` inherit it automatically. [VERIFIED: codebase][CITED: https://nodejs.org/api/fs.html]

## Common Pitfalls

### Pitfall 1: Using permissive JavaScript numeric coercion
**What goes wrong:** Inputs like `1abc`, `1.5`, or `1e2` can be misread as valid IDs if parsing logic leans only on `parseInt()` or `Number()`. [VERIFIED: runtime probe]  
**Why it happens:** JavaScript coercion accepts prefixes, decimals, or exponent forms differently than the CLI contract wants. [VERIFIED: runtime probe]  
**How to avoid:** Gate on a digit-only decimal string first, then parse base 10 and reject values `<= 0`. [VERIFIED: runtime probe][VERIFIED: Phase 3 CONTEXT.md]  
**Warning signs:** A test unexpectedly accepts `todo done 1abc` or `todo done 1.5`. [VERIFIED: runtime probe]

### Pitfall 2: Fixing `done` without hardening `add`
**What goes wrong:** `done` writes become safer, but `add` still uses the older direct overwrite path and can leave Phase 3's reliability requirement only half-covered. [VERIFIED: codebase]  
**Why it happens:** The current mutating path is centralized in `saveTodoStore()`, but a planner might scope safe-write only around the new command. [VERIFIED: codebase]  
**How to avoid:** Put the safe-write helper under `saveTodoStore()` so all successful mutations inherit it. [VERIFIED: codebase]  
**Warning signs:** `done` introduces a bespoke write helper while `add` still calls a direct target `writeFileSync()`. [VERIFIED: codebase]

### Pitfall 3: Mutating storage on rejected completion attempts
**What goes wrong:** Not-found, already-done, invalid-ID, or extra-arg flows accidentally update timestamps or rewrite the file. [VERIFIED: Phase 3 CONTEXT.md]  
**Why it happens:** Save calls happen before all validation branches have returned. [ASSUMED]  
**How to avoid:** Return early for CLI-shape failures, and in the service branch before any document mutation for not-found/already-done. [VERIFIED: codebase][VERIFIED: Phase 3 CONTEXT.md]  
**Warning signs:** File bytes change after an expected non-zero `done` failure. [VERIFIED: Phase 2 VERIFICATION.md]

### Pitfall 4: Regressing Phase 1 help/bootstrap behavior
**What goes wrong:** `done` changes accidentally alter help text, missing-arg handling, or when storage is created. [VERIFIED: Phase 1 VERIFICATION.md]  
**Why it happens:** Command routing changes in `src/cli.js` touch the same branches already verified in Phase 1. [VERIFIED: codebase]  
**How to avoid:** Preserve existing helper functions and keep validation before storage access. [VERIFIED: codebase][VERIFIED: Phase 1 CONTEXT.md]  
**Warning signs:** `todo done` with missing ID creates `data/todos.json`, or `todo help` output changes. [VERIFIED: Phase 1 VERIFICATION.md]

## Code Examples

Verified patterns from official sources:

### Safe whole-document replacement with built-ins
```javascript
// Source: https://nodejs.org/api/fs.html + https://man7.org/linux/man-pages/man2/rename.2.html
const fs = require('node:fs');
const path = require('node:path');

function writeJsonSafely(targetPath, document) {
  const tempPath = path.join(path.dirname(targetPath), `.todos.json.${process.pid}.tmp`);
  const payload = `${JSON.stringify(document, null, 2)}\n`;

  fs.writeFileSync(tempPath, payload, { encoding: 'utf8', flush: true });
  fs.renameSync(tempPath, targetPath);
}
```

### Strict decimal-ID parsing that still accepts leading zeros
```javascript
// Source: runtime probe + Phase 3 context
function parseTodoId(rawId) {
  if (!/^[0-9]+$/.test(rawId)) return null;
  const id = Number.parseInt(rawId, 10);
  return id > 0 ? id : null;
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Direct write to the live JSON file | Write temp file, flush, then rename over live file | Node supports `flush` on `writeFileSync()` as of v20.10.0 / v21.0.0, and this repo already targets Node `>=22`. [CITED: https://nodejs.org/api/fs.html][VERIFIED: package.json] | The project can stay dependency-free while materially improving successful-write validity. [CITED: https://nodejs.org/api/fs.html] |

**Deprecated/outdated:**
- Direct `fs.writeFileSync(todosPath, payload)` to the live target for mutations: outdated for this project once `DATA-03` is in scope because it keeps the truncation window on the canonical file. [VERIFIED: codebase][CITED: https://nodejs.org/api/fs.html]

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Save calls should return before any document mutation on not-found/already-done branches. [ASSUMED] | Common Pitfalls | Low — planner may need a small refactor in branch order, but user-visible contract remains the same. |

## Open Questions

None — the phase-scoping and behavior questions that would block planning were resolved above. [VERIFIED: Phase 3 CONTEXT.md][VERIFIED: STATE.md]

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | CLI runtime, built-in `fs`/`path`/`test` APIs | ✓ | `v24.16.0` | — |
| npm | `npm test` workflow | ✓ | `11.16.0` | Run `node --test ...` directly |

**Missing dependencies with no fallback:**
- None. [VERIFIED: environment probe]

**Missing dependencies with fallback:**
- None. [VERIFIED: environment probe]

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Node native test runner (`node:test`) with `node:assert/strict`. [VERIFIED: package.json][VERIFIED: codebase] |
| Config file | none. [VERIFIED: repository inspection] |
| Quick run command | `node --test test/phase3-completion.test.js` after Wave 0 adds the file. [VERIFIED: codebase] |
| Full suite command | `npm test` after `package.json` includes the Phase 3 test file. [VERIFIED: package.json] |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CMD-03 | `todo done 1` marks the correct saved todo done, preserves ID/title/createdAt, updates `updatedAt`, and later `todo list` shows `[x]`. [VERIFIED: ROADMAP.md][VERIFIED: Phase 3 CONTEXT.md] | integration | `node --test test/phase3-completion.test.js --test-name-pattern "done success"` | ❌ Wave 0 |
| UX-02 | `todo done abc`, `0`, `-3`, `1abc`, `1.5`, missing ID, and extra args all return the exact locked error text and correct usage behavior. [VERIFIED: Phase 3 CONTEXT.md][VERIFIED: runtime probe] | integration | `node --test test/phase3-completion.test.js --test-name-pattern "done validation"` | ❌ Wave 0 |
| UX-02 | `todo done 01` succeeds as ID `1`; `todo done 999` prints `Todo #999 not found.` with no usage hint. [VERIFIED: Phase 3 CONTEXT.md] | integration | `node --test test/phase3-completion.test.js --test-name-pattern "leading zero|not found"` | ❌ Wave 0 |
| CMD-03 | Already-done completion returns non-zero, prints `Todo #<id> is already done.`, and leaves storage bytes unchanged. [VERIFIED: Phase 3 CONTEXT.md] | integration | `node --test test/phase3-completion.test.js --test-name-pattern "already done"` | ❌ Wave 0 |
| DATA-03 | Successful `add` and `done` writes both leave `data/todos.json` parseable and structurally valid across later CLI runs. [VERIFIED: REQUIREMENTS.md][VERIFIED: ROADMAP.md] | integration | `node --test test/phase2-persistence.test.js test/phase3-completion.test.js` | ❌ Partial |

### Sampling Rate

- **Per task commit:** `node --test test/phase3-completion.test.js` once the file exists. [VERIFIED: codebase]
- **Per wave merge:** `npm test`. [VERIFIED: package.json]
- **Phase gate:** Full suite green before `/gsd-verify-work`. [VERIFIED: .planning/config.json]

### Wave 0 Gaps

- [ ] `test/phase3-completion.test.js` — covers success, invalid numeric parsing, missing ID, extra args, nonexistent ID, leading-zero acceptance, already-done rejection, and unchanged storage on rejected completion. [VERIFIED: Phase 3 CONTEXT.md]
- [ ] `package.json` — extend `scripts.test` to include the Phase 3 file so the full suite exercises done behavior. [VERIFIED: package.json]
- [ ] Shared repo-data lock helper reuse — either copy the proven `.repo-data-test.lock` pattern or extract a helper before adding more repo-local persistence tests. [VERIFIED: codebase]
- [ ] Add one assertion that successful `add` still leaves valid JSON after the safe-write refactor, so `DATA-03` covers both mutation commands. [VERIFIED: REQUIREMENTS.md][VERIFIED: codebase]

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | Local single-user CLI; no auth surface exists. [VERIFIED: PROJECT.md] |
| V3 Session Management | no | No session concept exists in this CLI. [VERIFIED: PROJECT.md] |
| V4 Access Control | no | No multi-user or role-based features exist. [VERIFIED: PROJECT.md] |
| V5 Input Validation | yes | Validate argv shape in CLI and validate persisted document/item shape in store. [VERIFIED: codebase][VERIFIED: Phase 3 CONTEXT.md] |
| V6 Cryptography | no | This phase stores local plaintext JSON and introduces no crypto requirement. [VERIFIED: PROJECT.md] |

### Known Threat Patterns for Node built-in local-JSON CLI

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Invalid ID coercion reaches the wrong record | Tampering | Digit-only decimal parsing, positive-integer guard, exact extra-arg rejection. [VERIFIED: runtime probe][VERIFIED: Phase 3 CONTEXT.md] |
| Live file is truncated or partially rewritten during mutation | Tampering / Availability | Whole-document temp write with `flush: true` plus same-directory rename replacement. [CITED: https://nodejs.org/api/fs.html][CITED: https://man7.org/linux/man-pages/man2/rename.2.html] |
| Corrupt JSON shape loads silently | Tampering | Keep current document/item validation on load and save. [VERIFIED: codebase] |
| Path confusion writes outside the repo-local store | Tampering | Preserve centralized deterministic `resolveTodosPath()` behavior and do not accept user-supplied storage paths in Phase 3. [VERIFIED: codebase][VERIFIED: PROJECT.md] |

## Sources

### Primary (HIGH confidence)
- `package.json`, `bin/todo.js`, `src/cli.js`, `src/help.js`, `src/storage-path.js`, `src/storage-bootstrap.js`, `src/todo-store.js`, `src/todo-service.js`, `test/phase1-cli.test.js`, `test/phase2-persistence.test.js` — current architecture, write path, tests, and locked built-in-only stack. [VERIFIED: codebase]
- `.planning/PROJECT.md`, `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`, `.planning/STATE.md`, `.planning/phases/03-reliable-completion-by-stable-id/03-CONTEXT.md`, prior phase context/verification docs — scope, locked behavior, and regression constraints. [VERIFIED: planning artifacts]
- Node.js FS API docs — verified `writeFileSync(..., { flush: true })`, default `'w'` truncation semantics, and `renameSync()`. [CITED: https://nodejs.org/api/fs.html]
- Local execution probes — verified Node/npm versions, baseline tests passing, and JavaScript parsing edge cases. [VERIFIED: environment probe][VERIFIED: runtime probe]

### Secondary (MEDIUM confidence)
- Linux `rename(2)` manual — verified atomic replacement semantics for existing target paths on this Linux environment. [CITED: https://man7.org/linux/man-pages/man2/rename.2.html]

### Tertiary (LOW confidence)
- None.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - built entirely from current codebase, package metadata, and official Node docs. [VERIFIED: codebase][CITED: https://nodejs.org/api/fs.html]
- Architecture: HIGH - existing seams are explicit in source and already validated by prior phase verification. [VERIFIED: codebase][VERIFIED: Phase 1 VERIFICATION.md][VERIFIED: Phase 2 VERIFICATION.md]
- Pitfalls: MEDIUM - major ones are grounded in code/docs, with one branch-order warning noted as assumed implementation detail. [VERIFIED: codebase][CITED: https://nodejs.org/api/fs.html][ASSUMED]

**Research date:** 2026-06-19  
**Valid until:** 2026-07-19 for repo architecture; re-check Node fs docs sooner only if the project drops below Node 22 or expands scope beyond built-in-only local JSON writes. [VERIFIED: package.json][CITED: https://nodejs.org/api/fs.html]
