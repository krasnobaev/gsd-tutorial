# Phase 2: Persistent Add/List Workflow - Research

**Researched:** 2026-06-19  
**Domain:** Local Node.js CLI persistence and add/list workflow [VERIFIED: codebase]  
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

Source: `.planning/phases/02-persistent-add-list-workflow/02-CONTEXT.md` [VERIFIED: codebase]

### Locked Decisions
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

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope.
</user_constraints>

## Summary

Phase 2 should keep Phase 1’s router/bootstrap contract intact and add exactly one new mutation path: load the existing `{ nextId, items }` document, append a new item, increment `nextId`, save, and reuse the same store for `todo list` output [VERIFIED: codebase]. The cleanest split is `src/cli.js` for routing and user-facing messages, a new service module for add/list rules, and a new store module for full-document load/save while continuing to reuse `src/storage-path.js` and `src/storage-bootstrap.js` for deterministic path resolution and bootstrap [VERIFIED: codebase].

For Phase 2’s item shape, use `{ id, title, done, createdAt, updatedAt }` inside `items`, keep `nextId` at the root, and set `createdAt` and `updatedAt` from the same `new Date().toISOString()` value at creation time [VERIFIED: codebase] [CITED: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toISOString]. Keep list output simple and stable: preserve insertion order by appending only, render one line per item, and show both ID and done state without exposing timestamps or storage internals [VERIFIED: codebase].

**Primary recommendation:** Add `src/todo-service.js` and `src/todo-store.js`, persist `{ id, title, done, createdAt, updatedAt }` items under the existing `{ nextId, items }` root, and render list lines in ascending ID/insertion order as `1. [ ] title` / `2. [x] title` [VERIFIED: codebase].

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Command validation and exit codes | CLI router [VERIFIED: codebase] | Help module [VERIFIED: codebase] | `src/cli.js` already owns help, unknown-command, and missing-argument behavior, so Phase 2 should preserve that boundary [VERIFIED: codebase]. |
| Title normalization and ID allocation | Todo service [VERIFIED: codebase] | Todo store [VERIFIED: codebase] | Trim/reject rules and `nextId` consumption are business rules, not terminal formatting concerns [VERIFIED: codebase]. |
| Persistent document load/save | Todo store [VERIFIED: codebase] | Bootstrap helper [VERIFIED: codebase] | `src/storage-bootstrap.js` already ensures the file exists and loads the root object, so a store layer should own ongoing reads/writes [VERIFIED: codebase]. |
| List ordering and display model | Todo service [VERIFIED: codebase] | Formatter or CLI printer [ASSUMED] | Ordering should be decided before rendering so output stays simple and deterministic [VERIFIED: codebase]. |
| Final terminal text for add/list | CLI router [VERIFIED: codebase] | Formatter helper [ASSUMED] | Phase 1 already centralizes user-facing strings in the command layer and `help.js` [VERIFIED: codebase]. |

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CMD-01 | User can add a to-do item by running `todo add "<text>"`. [VERIFIED: codebase] | Service should trim ends, reject empty-after-trim, preserve internal spacing, allow duplicates, assign `id = nextId`, set `done = false`, set `createdAt/updatedAt`, save, and print the new ID [VERIFIED: codebase]. |
| CMD-02 | User can list saved to-do items with visible stable numeric IDs and done status by running `todo list`. [VERIFIED: codebase] | Service should return stored items in ascending ID/insertion order and print one stable line per item such as `1. [ ] buy milk` [VERIFIED: codebase]. |
| DATA-01 | User's to-do items persist across CLI runs in a deterministic project-local `data/todos.json` file. [VERIFIED: codebase] | Store should keep using `resolveTodosPath()`/bootstrap, write the whole `{ nextId, items }` document back to `data/todos.json`, and tests should verify reloading across separate CLI invocations [VERIFIED: codebase]. |
</phase_requirements>

## Project Constraints (from copilot-instructions.md)

- Project type is a personal local Node.js command-line todo tool [VERIFIED: codebase].
- The implementation must use Node.js built-ins only; do not add external packages [VERIFIED: codebase].
- Storage must stay deterministic and project-local at `data/todos.json` [VERIFIED: codebase].
- Stable numeric IDs are a core project constraint and support later `todo done` behavior [VERIFIED: codebase].
- v1 scope is limited to `todo add`, `todo list`, `todo done`, persistence reliability, and clear usage/errors; do not expand scope in Phase 2 [VERIFIED: codebase].

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Node.js runtime | `>=22` in `package.json`; env has `v24.16.0` [VERIFIED: codebase] [VERIFIED: environment] | Runtime for the CLI and all built-ins [CITED: https://nodejs.org/api/] | Matches the repo engine constraint and supports the built-in modules already used by Phase 1 [VERIFIED: codebase]. |
| CommonJS modules | `"type": "commonjs"` [VERIFIED: codebase] | Module system for CLI, helpers, and tests [CITED: https://nodejs.org/api/modules.html] | Already established across the repo, so Phase 2 should extend the same pattern [VERIFIED: codebase]. |
| `node:fs` + `node:path` sync APIs | Node built-in [CITED: https://nodejs.org/api/fs.html] [CITED: https://nodejs.org/api/path.html] | Deterministic local file access and path resolution [VERIFIED: codebase] | Phase 1 already uses synchronous file bootstrap successfully, which is appropriate for a short-lived local CLI [VERIFIED: codebase]. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `node:test` | Node built-in [CITED: https://nodejs.org/api/test.html] | Native automated tests without dependencies [VERIFIED: codebase] | Use for phase-level unit/integration/CLI smoke coverage [VERIFIED: codebase]. |
| `node:assert/strict` | Node built-in [CITED: https://nodejs.org/api/assert.html] | Exact output and JSON assertions [VERIFIED: codebase] | Use in all persistence assertions to keep tests terse and deterministic [VERIFIED: codebase]. |
| `node:child_process.spawnSync()` | Node built-in [CITED: https://nodejs.org/api/child_process.html#child_processspawnsynccommand-args-options] | Real entrypoint smoke tests across separate CLI runs [VERIFIED: codebase] | Use when the test must prove persistence survives process restarts [VERIFIED: codebase]. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Built-in CLI/test stack [VERIFIED: codebase] | Third-party command or test frameworks [ASSUMED] | Not allowed by project constraints and unnecessary for this phase’s narrow scope [VERIFIED: codebase]. |
| Dedicated formatter module [ASSUMED] | Print directly from `src/cli.js` [VERIFIED: codebase] | Direct printing is acceptable if kept tiny, but a formatter helper reduces churn if list output changes in Phase 3 [ASSUMED]. |

**Installation:**
```bash
# No install step for Phase 2.
# Use Node.js built-ins only.
```

## Package Legitimacy Audit

No external packages are recommended or required for this phase because the project explicitly targets Node built-ins only [VERIFIED: codebase].

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| None | — | — | — | — | N/A | No install permitted in Phase 2 [VERIFIED: codebase] |

**Packages removed due to [SLOP] verdict:** none  
**Packages flagged as suspicious [SUS]:** none

## Architecture Patterns

### System Architecture Diagram

```text
argv
  ↓
src/cli.js
  ├─ validate command shape / preserve Phase 1 errors
  ├─ add → todo-service.addTodo(title)
  └─ list → todo-service.listTodos()
           ↓
      todo-store.load()
           ↓
   data/todos.json  ({ nextId, items })
           ↑
      todo-store.save(updatedDoc)
           ↑
todo-service allocates id/timestamps and returns display model
           ↓
src/cli.js prints confirmation or list lines
```

The primary flow should remain bootstrap/load → service rule application → save if mutated → print user-facing output [VERIFIED: codebase].

### Recommended Project Structure
```text
src/
├── cli.js                # existing router and user-facing command behavior
├── help.js               # existing canonical help/usage strings
├── storage-path.js       # existing deterministic data/todos.json path
├── storage-bootstrap.js  # existing bootstrap + root-shape validation
├── todo-store.js         # new full-document load/save wrapper
└── todo-service.js       # new add/list business rules
test/
├── phase1-cli.test.js    # existing coverage to preserve
└── phase2-persistence.test.js  # new add/list persistence coverage
```

### Pattern 1: Thin CLI, Focused Service, Store-Owned Persistence
**What:** Keep `src/cli.js` responsible for command routing and visible messages, move add/list rules into a service, and confine JSON mutation/writes to one store module [VERIFIED: codebase].  
**When to use:** Always for Phase 2 mutations and reads [VERIFIED: codebase].  
**Example:**
```javascript
// Source: codebase + Node fs docs
const { ensureTodoStore } = require('./storage-bootstrap');

function addTodo(title, options = {}) {
  const store = ensureTodoStore(options);
  const now = new Date().toISOString(); // Source: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toISOString
  const todo = {
    id: store.data.nextId,
    title,
    done: false,
    createdAt: now,
    updatedAt: now
  };
  store.data.items.push(todo);
  store.data.nextId += 1;
  return { store, todo };
}
```

### Pattern 2: Append-Only ID Allocation
**What:** Read `nextId`, assign it to the new item, increment it once, and never derive IDs from array position [VERIFIED: codebase].  
**When to use:** On every successful add [VERIFIED: codebase].  
**Example:**
```javascript
// Source: phase decisions + existing { nextId, items } bootstrap shape
const id = document.nextId;
document.nextId += 1;
document.items.push({ id, title, done: false, createdAt: now, updatedAt: now });
```

### Anti-Patterns to Avoid
- **Expanding Phase 2 into Phase 3 reliability work:** Do not redesign safe-write/concurrency policy here; Phase 2 only needs correct add/list persistence across normal runs [VERIFIED: codebase].
- **Deriving display IDs from list index:** This breaks the locked “IDs always increase” rule as soon as future ordering changes appear [VERIFIED: codebase].
- **Joining all trailing args for `add` without a decision:** Phase 1 usage explicitly documents `todo add "<text>"`, so silently broadening parsing changes the contract and can destroy internal-spacing intent [VERIFIED: codebase].
- **Writing list formatting logic into the store:** The store should persist raw fields, not presentation strings [VERIFIED: codebase].

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| UTC timestamp formatting | Custom ISO formatter [CITED: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toISOString] | `new Date().toISOString()` [CITED: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toISOString] | The built-in API already returns a simplified ISO 8601 string whose timezone is always UTC [CITED: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toISOString]. |
| Stable ID allocation | `Math.max(...ids)+1` rescans or array-index IDs [VERIFIED: codebase] | Persisted root `nextId` [VERIFIED: codebase] | `nextId` already exists in the bootstrap shape and directly supports the locked “IDs always increase” rule [VERIFIED: codebase]. |
| Test harness for process restarts | Custom shell scripts [ASSUMED] | `node:test` + `spawnSync()` [CITED: https://nodejs.org/api/test.html] [CITED: https://nodejs.org/api/child_process.html#child_processspawnsynccommand-args-options] | Native tools already cover exact stdout/stderr, exit code, and cross-run persistence checks without new deps [VERIFIED: codebase]. |

**Key insight:** The only “custom” logic Phase 2 really needs is todo-domain policy; timestamps, process spawning, assertions, filesystem access, and ID persistence primitives already exist in the standard stack [VERIFIED: codebase].

## Common Pitfalls

### Pitfall 1: Trimming Too Aggressively
**What goes wrong:** Internal spaces are collapsed or the title is fully normalized instead of only trimming the ends [VERIFIED: codebase].  
**Why it happens:** Developers reach for broad whitespace normalization instead of the locked trim-only rule [VERIFIED: codebase].  
**How to avoid:** Apply `trim()` once for validation, persist the trimmed string as-is, and do not collapse interior whitespace [VERIFIED: codebase].  
**Warning signs:** A test that adds `"  buy   milk  "` produces `"buy milk"` instead of `"buy   milk"` [VERIFIED: codebase].

### Pitfall 2: Recomputing IDs from the Current Array
**What goes wrong:** Deleted/reordered items later cause reused or unstable IDs [VERIFIED: codebase].  
**Why it happens:** The implementation treats the array as identity instead of display order [VERIFIED: codebase].  
**How to avoid:** Always allocate from root `nextId`, then increment it exactly once after a successful add [VERIFIED: codebase].  
**Warning signs:** The second add after a manual reorder or future delete can produce an old ID [VERIFIED: codebase].

### Pitfall 3: Letting `list` Mutate State
**What goes wrong:** Listing rewrites timestamps, order, or formatting artifacts back into storage [ASSUMED].  
**Why it happens:** Mutation and presentation are coupled in one function [ASSUMED].  
**How to avoid:** Treat `list` as read-only: load, map to display strings, print, return [ASSUMED].  
**Warning signs:** `updatedAt` changes after `todo list` or file contents differ after a read-only command [ASSUMED].

### Pitfall 4: Testing Only In-Process Behavior
**What goes wrong:** Direct `run()` tests pass, but persistence across real CLI runs is unproven [VERIFIED: codebase].  
**Why it happens:** In-process seams are faster to write than real entrypoint tests [VERIFIED: codebase].  
**How to avoid:** Keep direct seam tests for fast assertions and add `spawnSync()` smoke tests that run `add`, then `list`, in separate processes [VERIFIED: codebase] [CITED: https://nodejs.org/api/child_process.html#child_processspawnsynccommand-args-options].  
**Warning signs:** No test ever observes the same `data/todos.json` after two distinct CLI invocations [VERIFIED: codebase].

## Code Examples

Verified patterns from official sources:

### Generate one UTC timestamp for both creation fields
```javascript
// Source: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toISOString
const now = new Date().toISOString();
const todo = {
  id: nextId,
  title,
  done: false,
  createdAt: now,
  updatedAt: now
};
```

### Native CLI persistence smoke test
```javascript
// Source: https://nodejs.org/api/test.html
// Source: https://nodejs.org/api/child_process.html#child_processspawnsynccommand-args-options
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');

test('add then list persists across runs', () => {
  const add = spawnSync(process.execPath, [binPath, 'add', 'buy milk'], { cwd: repoRoot, encoding: 'utf8' });
  const list = spawnSync(process.execPath, [binPath, 'list'], { cwd: repoRoot, encoding: 'utf8' });

  assert.equal(add.status, 0);
  assert.match(add.stdout, /1/);
  assert.match(list.stdout, /1\\. \\[ \\] buy milk/);
});
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Manual or ad hoc CLI checks [ASSUMED] | Native `node:test` plus real-process smoke tests [CITED: https://nodejs.org/api/test.html] [CITED: https://nodejs.org/api/child_process.html#child_processspawnsynccommand-args-options] | Compatible with the repo’s Node `>=22` baseline [VERIFIED: codebase] | No external test dependency is needed for reliable CLI persistence checks [VERIFIED: codebase]. |
| Array position as implied identity [ASSUMED] | Explicit persisted `id` plus root `nextId` [VERIFIED: codebase] | Already established by Phase 1 bootstrap shape [VERIFIED: codebase] | Future reordering and done-by-ID remain safe [VERIFIED: codebase]. |

**Deprecated/outdated:**
- Treating `todo list` output order as identity is outdated for this project because Phase 2 locks stable numeric IDs independent of display position [VERIFIED: codebase].

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | A tiny formatter helper may reduce churn versus printing directly from `src/cli.js` [ASSUMED]. | Standard Stack / Alternatives Considered | Low — planner can keep output in `src/cli.js` if the service/store split already keeps responsibilities clear. |
| A2 | `list` should remain fully read-only and never rewrite the file [ASSUMED]. | Common Pitfalls | Low — if implementation chooses a normalization pass on read, tests must explicitly lock that behavior. |
| A3 | Ad hoc shell-script test harnesses are an alternative some teams would otherwise reach for [ASSUMED]. | Don't Hand-Roll | Low — the recommendation still stands because native Node tools are verified and sufficient. |

## Open Questions

1. **Should Phase 2 validate each stored item shape on load, or only the root `{ nextId, items }` shape?**
   - What we know: Phase 1 validates only root structure today [VERIFIED: codebase].
   - What's unclear: Whether malformed item entries should fail fast now or wait for Phase 3’s stronger reliability work [VERIFIED: codebase].
   - Recommendation: Validate item fields in the new store module now because Phase 2 is the first phase that depends on actual item records [VERIFIED: codebase].

2. **How should control characters in titles be handled?**
   - What we know: Locked decisions cover trimming and duplicate handling, but not tabs/newlines/ANSI control characters [VERIFIED: codebase].
   - What's unclear: Whether the CLI should preserve them literally or reject them for stable terminal output [VERIFIED: codebase].
   - Recommendation: Keep scope narrow for Phase 2; preserve current command contract unless the planner sees a concrete test need, and note this as a follow-up if needed [ASSUMED].

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | CLI runtime and native built-ins [VERIFIED: codebase] | ✓ [VERIFIED: environment] | `v24.16.0` [VERIFIED: environment] | — |
| npm | `package.json` scripts / local test command [VERIFIED: codebase] | ✓ [VERIFIED: environment] | `11.16.0` [VERIFIED: environment] | Run `node --test ...` directly if needed [VERIFIED: codebase]. |

**Missing dependencies with no fallback:**
- None [VERIFIED: environment]

**Missing dependencies with fallback:**
- None [VERIFIED: environment]

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Node built-in `node:test` with `node:assert/strict` [VERIFIED: codebase] [CITED: https://nodejs.org/api/test.html] [CITED: https://nodejs.org/api/assert.html] |
| Config file | none [VERIFIED: codebase] |
| Quick run command | `node --test test/phase2-persistence.test.js` [ASSUMED] |
| Full suite command | `node --test test/phase1-cli.test.js test/phase2-persistence.test.js` [ASSUMED] |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CMD-01 | `todo add` trims ends, rejects empty-after-trim, preserves interior spaces, allows duplicates, prints new ID [VERIFIED: codebase] | unit + CLI smoke [VERIFIED: codebase] | `node --test test/phase2-persistence.test.js` [ASSUMED] | ❌ Wave 0 [VERIFIED: codebase] |
| CMD-02 | `todo list` shows stable IDs and done status for persisted items [VERIFIED: codebase] | CLI smoke [VERIFIED: codebase] | `node --test test/phase2-persistence.test.js` [ASSUMED] | ❌ Wave 0 [VERIFIED: codebase] |
| DATA-01 | Added items survive a later CLI process run and remain in `data/todos.json` [VERIFIED: codebase] | integration + CLI smoke [VERIFIED: codebase] | `node --test test/phase2-persistence.test.js` [ASSUMED] | ❌ Wave 0 [VERIFIED: codebase] |

### Sampling Rate
- **Per task commit:** `node --test test/phase2-persistence.test.js` [ASSUMED]
- **Per wave merge:** `node --test test/phase1-cli.test.js test/phase2-persistence.test.js` [ASSUMED]
- **Phase gate:** Full suite green before `/gsd-verify-work` [VERIFIED: codebase]

### Wave 0 Gaps
- [ ] `test/phase2-persistence.test.js` — add direct `run()` coverage for trim/duplicate/empty-input behavior plus real-process persistence assertions for add→list→list [VERIFIED: codebase].
- [ ] Update `package.json` test script to include the new phase test file so full-suite runs cover both phases [VERIFIED: codebase].
- [ ] Add reusable repo-data cleanup helpers in the phase 2 test file or extract them only if duplication becomes noisy [VERIFIED: codebase].

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no [VERIFIED: codebase] | Single-user local CLI; no auth surface in scope [VERIFIED: codebase]. |
| V3 Session Management | no [VERIFIED: codebase] | No session concept exists in this project [VERIFIED: codebase]. |
| V4 Access Control | no [VERIFIED: codebase] | The CLI writes one deterministic local file only; there are no roles or resource ACL checks in scope [VERIFIED: codebase]. |
| V5 Input Validation | yes [VERIFIED: codebase] | Validate command shape in `src/cli.js`, trim/reject empty add input in the service, and keep fixed-path storage resolution [VERIFIED: codebase]. |
| V6 Cryptography | no [VERIFIED: codebase] | No cryptographic requirement is present for local plain-text todo storage [VERIFIED: codebase]. |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Corrupt or manually edited JSON document [VERIFIED: codebase] | Tampering / DoS | Keep root-shape validation and add item-shape validation in the store before list/add proceeds [VERIFIED: codebase]. |
| Terminal-control characters embedded in a title [ASSUMED] | Spoofing / Tampering | Decide whether to preserve or reject control characters; if preserved, tests should lock the exact output behavior [ASSUMED]. |
| Unexpected storage path drift [VERIFIED: codebase] | Tampering | Continue to resolve `data/todos.json` from the project-local helper instead of `process.cwd()`-dependent ad hoc paths [VERIFIED: codebase]. |

## Sources

### Primary (HIGH confidence)
- `.planning/phases/02-persistent-add-list-workflow/02-CONTEXT.md` — locked Phase 2 scope and decisions [VERIFIED: codebase].
- `.planning/ROADMAP.md` — phase goal, requirements, and success criteria [VERIFIED: codebase].
- `.planning/REQUIREMENTS.md` — `CMD-01`, `CMD-02`, `DATA-01` requirement text [VERIFIED: codebase].
- `src/cli.js`, `src/help.js`, `src/storage-path.js`, `src/storage-bootstrap.js`, `test/phase1-cli.test.js`, `package.json` — existing boundaries and preserved Phase 1 behavior [VERIFIED: codebase].
- https://nodejs.org/api/test.html — Node built-in test runner [CITED: https://nodejs.org/api/test.html].
- https://nodejs.org/api/child_process.html#child_processspawnsynccommand-args-options — synchronous real-process CLI testing [CITED: https://nodejs.org/api/child_process.html#child_processspawnsynccommand-args-options].
- https://nodejs.org/api/fs.html — synchronous filesystem APIs used by the repo [CITED: https://nodejs.org/api/fs.html].
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toISOString — UTC ISO timestamp behavior [CITED: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toISOString].

### Secondary (MEDIUM confidence)
- `.planning/research/SUMMARY.md` and `.planning/research/ARCHITECTURE.md` — prior project guidance on thin CLI/service/store layering [VERIFIED: codebase].

### Tertiary (LOW confidence)
- None.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - The phase is constrained to built-in Node APIs already present in the repo and backed by official docs [VERIFIED: codebase] [CITED: https://nodejs.org/api/].
- Architecture: HIGH - Existing module boundaries plus locked Phase 2 decisions strongly support a service/store split without introducing new dependencies [VERIFIED: codebase].
- Pitfalls: MEDIUM - The main pitfalls are clear from the codebase and phase decisions, but list read-only behavior and control-character handling still carry small assumptions [VERIFIED: codebase] [ASSUMED].

**Research date:** 2026-06-19  
**Valid until:** 2026-07-19 for repo-specific guidance; recheck official docs sooner only if the Node runtime baseline changes [VERIFIED: codebase].
