# Phase 1: Command Surface & Storage Bootstrap - Research

**Researched:** 2026-06-19
**Domain:** Node.js built-in CLI command routing, usage handling, and deterministic local storage bootstrap
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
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

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope.

</user_constraints>

## Summary

Phase 1 should use a tiny built-in-only CLI flow: read the command from `process.argv`, validate it before any filesystem work, print help or command-specific usage as required, and set `process.exitCode` instead of forcing `process.exit()` for user-facing errors when output has just been written. [CITED: https://nodejs.org/api/process.html#processargv] [CITED: https://nodejs.org/api/process.html#processexitcode] [CITED: https://nodejs.org/api/process.html#processexitcode]

For storage bootstrap, resolve `data/todos.json` from the project code location rather than from `process.cwd()`, create `data/` with `fs.mkdirSync(..., { recursive: true })`, and create the JSON file only for valid storage-backed commands. [VERIFIED: .planning/PROJECT.md] [VERIFIED: .planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md] [CITED: https://nodejs.org/api/modules.html#__dirname] [CITED: https://nodejs.org/api/path.html#pathresolvepaths] [CITED: https://nodejs.org/api/fs.html#fsmkdirsyncpath-options] [CITED: https://nodejs.org/api/fs.html#fsexistssyncpath]

**Primary recommendation:** Use direct `process.argv` subcommand dispatch, validate first, then silently bootstrap `data/todos.json` via module-relative path resolution for `list` and later storage-backed commands. [CITED: https://nodejs.org/api/process.html#processargv] [VERIFIED: .planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md]

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Command dispatch (`todo`, `help`, unknown command handling) | CLI process | — | This is pure argv parsing and output behavior inside the executable process. [CITED: https://nodejs.org/api/process.html#processargv] |
| Missing-argument validation | CLI process | — | Required-argument checks must happen before any storage access so invalid usage does not create files. [VERIFIED: .planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md] |
| Storage path resolution | CLI process | Filesystem/storage | The process chooses the fixed path; the filesystem only persists what the process resolved. [VERIFIED: .planning/PROJECT.md] [CITED: https://nodejs.org/api/modules.html#__dirname] |
| Directory/file bootstrap | Filesystem/storage | CLI process | Creating `data/` and `data/todos.json` is an I/O concern triggered only after command validation passes. [VERIFIED: .planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md] [CITED: https://nodejs.org/api/fs.html#fsmkdirsyncpath-options] |
| Empty-state `todo list` rendering | CLI process | Filesystem/storage | Storage provides an empty document; the CLI owns the friendly next-action text. [VERIFIED: .planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md] |

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| DATA-02 | User can run the CLI before any data file exists and have the tool initialize valid empty storage automatically. | Module-relative fixed path, validate-before-bootstrap flow, `mkdirSync({ recursive: true })`, `existsSync()`, and silent default-file creation. [VERIFIED: .planning/REQUIREMENTS.md] [CITED: https://nodejs.org/api/fs.html#fsmkdirsyncpath-options] [CITED: https://nodejs.org/api/fs.html#fsexistssyncpath] |
| UX-01 | User receives clear usage guidance when they run an unknown command or omit required arguments. | Direct argv dispatch, full help on unknown command, command-specific usage on missing args, success exit for explicit help, and non-zero exit for user-caused misuse. [VERIFIED: .planning/REQUIREMENTS.md] [VERIFIED: .planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md] [CITED: https://nodejs.org/api/process.html#processargv] [CITED: https://nodejs.org/api/process.html#processexitcode] |

</phase_requirements>

## Project Constraints (from copilot-instructions.md)

- Use GSD workflows only when explicitly requested. [VERIFIED: .github/copilot-instructions.md]
- Project type is a personal local Node.js command-line tool. [VERIFIED: .github/copilot-instructions.md]
- Use Node.js built-ins only. [VERIFIED: .github/copilot-instructions.md]
- Preserve deterministic project-local storage at `data/todos.json`. [VERIFIED: .github/copilot-instructions.md]
- Preserve stable numeric IDs for task completion. [VERIFIED: .github/copilot-instructions.md]
- Keep v1 scope to `todo add`, `todo list`, `todo done`, persistence reliability, and clear usage/errors. [VERIFIED: .github/copilot-instructions.md]

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Node.js runtime | Current LTS is `v24.17.0`; this environment has `v24.16.0`. [CITED: https://nodejs.org/en/about/previous-releases] [VERIFIED: shell `node --version`] | Execute the CLI and provide all required built-ins. | No external packages are allowed, so the runtime is the full stack for this phase. [VERIFIED: .planning/PROJECT.md] |
| `node:process` (`process.argv`, `process.exitCode`) | Bundled with Node. [CITED: https://nodejs.org/api/process.html#processargv] [CITED: https://nodejs.org/api/process.html#processexitcode] | Read argv and return correct exit status. | Official API directly covers this phase’s command/exit contract. [CITED: https://nodejs.org/api/process.html#processargv] |
| `node:fs` (`existsSync`, `mkdirSync`, `writeFileSync`, `readFileSync`) | Bundled with Node. [CITED: https://nodejs.org/api/fs.html#fsexistssyncpath] [CITED: https://nodejs.org/api/fs.html#fsmkdirsyncpath-options] [CITED: https://nodejs.org/api/fs.html#fswritefilesyncfile-data-options] [CITED: https://nodejs.org/api/fs.html#fsreadfilesyncpath-options] | Bootstrap and read the local JSON file. | Built-in sync I/O is sufficient for a short-lived local CLI. [ASSUMED] |
| `node:path` (`resolve`, `dirname`, `join`) | Bundled with Node. [CITED: https://nodejs.org/api/path.html#pathresolvepaths] [CITED: https://nodejs.org/api/path.html#pathdirnamepath] [CITED: https://nodejs.org/api/path.html#pathjoinpaths] | Build a deterministic absolute path to `data/todos.json`. | Prevents `process.cwd()` drift from changing storage location. [VERIFIED: .planning/PROJECT.md] |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `node:test` | Stable since Node `v20.0.0`. [CITED: https://nodejs.org/api/test.html] | Native unit and smoke tests. | Use for Phase 1 parser/exit/bootstrap tests. |
| `node:child_process` (`spawnSync`) | Bundled with Node. [CITED: https://nodejs.org/api/child_process.html#child_processspawnsynccommand-args-options] | Run the real CLI in smoke tests and inspect stdout/stderr/exit code. | Use for a small number of entrypoint tests. |
| `node:util.parseArgs` | Added in `v18.3.0`/`v16.17.0`; non-experimental since `v20.0.0`. [CITED: https://nodejs.org/api/util.html#utilparseargsconfig] | Structured flag parsing. | Use only if the planner wants a small global-option helper for `--help`; it is not necessary for the subcommand core. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Raw `process.argv` subcommand dispatch | `util.parseArgs()` | `parseArgs()` is stronger for options, but this phase is dominated by fixed subcommands and command-specific missing-argument messaging. [CITED: https://nodejs.org/api/util.html#utilparseargsconfig] [ASSUMED] |
| Module-relative path resolution | `process.cwd()`-relative storage | `cwd` changes by invocation location and conflicts with the locked deterministic project-local storage requirement. [VERIFIED: .planning/PROJECT.md] |
| Sync filesystem calls | Async `fs/promises` bootstrap | Async is unnecessary for a short-lived local CLI and adds more control-flow branches around help/error paths. [ASSUMED] |

**Installation:**
```bash
# No external packages. Node.js built-ins only.
```

**Version verification:** Use the installed runtime directly for this phase. `node --version` returned `v24.16.0` in this environment. [VERIFIED: shell `node --version`]

## Package Legitimacy Audit

Not applicable — this phase installs no external packages. [VERIFIED: .planning/REQUIREMENTS.md] [VERIFIED: .planning/PROJECT.md]

## Architecture Patterns

### System Architecture Diagram

```text
argv
  │
  ▼
bin/todo.js
  │
  ▼
command router / validator
  ├── no command ───────────────► full help ───────────────► exit 0
  ├── help / --help ────────────► full help ───────────────► exit 0
  ├── unknown command ──────────► one-line error + help ───► exit 1
  ├── missing required args ────► short error + command usage ► exit 1
  └── valid storage-backed cmd
          │
          ▼
     resolve fixed path
          │
          ▼
  ensure data/ and todos.json exist
          │
          ▼
   load empty/default document
          │
          └── list + no items ───► friendly empty state + add hint ► exit 0
```

### Recommended Project Structure
```text
bin/
└── todo.js                 # executable entrypoint
src/
├── cli.js                  # argv routing, validation, exitCode decisions
├── help.js                 # full help and command-specific usage text
├── storage-path.js         # deterministic absolute path resolution
└── storage-bootstrap.js    # ensure data/ + todos.json exist, return empty doc
test/
└── phase1-cli.test.js      # parser, exit-code, bootstrap, and empty-state tests
data/
└── todos.json              # created lazily by valid storage-backed commands
```

### Pattern 1: Validate Before Bootstrap
**What:** Route and validate the command shape before touching `data/` or `todos.json`. [VERIFIED: .planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md]
**When to use:** Always in Phase 1. [VERIFIED: .planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md]
**Example:**
```javascript
// Source: https://nodejs.org/api/process.html#processargv
const [, , command, ...args] = process.argv;

if (!command) {
  printHelp();
  process.exitCode = 0;
  return;
}

if (command === 'help' || command === '--help') {
  printHelp();
  process.exitCode = 0;
  return;
}

if (!KNOWN_COMMANDS.has(command)) {
  printUnknownCommand(command);
  process.exitCode = 1;
  return;
}
```

### Pattern 2: Resolve Storage from Module Location, Not `cwd`
**What:** Build the absolute storage path from the code location so the repo always uses one `data/todos.json`. [VERIFIED: .planning/PROJECT.md] [CITED: https://nodejs.org/api/modules.html#__dirname] [CITED: https://nodejs.org/api/path.html#pathresolvepaths]
**When to use:** Always for this project. [VERIFIED: .planning/PROJECT.md]
**Example:**
```javascript
// Source: https://nodejs.org/api/modules.html#__dirname
// Source: https://nodejs.org/api/path.html#pathresolvepaths
// Source: https://nodejs.org/api/path.html#pathdirnamepath
const path = require('node:path');

const TODOS_PATH = path.resolve(__dirname, '..', 'data', 'todos.json');
const TODOS_DIR = path.dirname(TODOS_PATH);
```

### Pattern 3: Silent Bootstrap for Valid Storage-Backed Commands
**What:** Ensure the directory and file exist without printing a bootstrap banner. [VERIFIED: .planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md]
**When to use:** On `list` in Phase 1, and later on `add`/`done`. [VERIFIED: .planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md]
**Example:**
```javascript
// Source: https://nodejs.org/api/fs.html#fsexistssyncpath
// Source: https://nodejs.org/api/fs.html#fsmkdirsyncpath-options
// Source: https://nodejs.org/api/fs.html#fswritefilesyncfile-data-options
const fs = require('node:fs');

if (!fs.existsSync(TODOS_DIR)) {
  fs.mkdirSync(TODOS_DIR, { recursive: true });
}

if (!fs.existsSync(TODOS_PATH)) {
  fs.writeFileSync(
    TODOS_PATH,
    JSON.stringify({ nextId: 1, items: [] }, null, 2),
    'utf8',
  );
}
```

### Anti-Patterns to Avoid
- **Bootstrapping before validation:** This violates D-17 and causes invalid commands to create storage. [VERIFIED: .planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md]
- **Anchoring storage to `process.cwd()`:** This breaks the deterministic project-local storage requirement when the command is run from another directory. [VERIFIED: .planning/PROJECT.md]
- **Calling `process.exit()` immediately after printing help/errors:** Node warns this can terminate before stdout/stderr fully flushes. [CITED: https://nodejs.org/api/process.html#processexitcode]
- **Using `util.parseArgs()` as a full subcommand framework:** It parses options well, but Phase 1 still needs explicit command routing and custom usage branches. [CITED: https://nodejs.org/api/util.html#utilparseargsconfig] [ASSUMED]
- **Mentioning bootstrap internals in the empty state:** The user explicitly rejected that wording. [VERIFIED: .planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md]

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Tiny CLI parsing | A custom generic parser framework | Direct `process.argv` routing, with optional `util.parseArgs()` only for `--help` later | The command set is fixed and small, so explicit branches are clearer and easier to test. [CITED: https://nodejs.org/api/process.html#processargv] [CITED: https://nodejs.org/api/util.html#utilparseargsconfig] [ASSUMED] |
| Deterministic file location | `cwd` heuristics or user-home indirection | `__dirname` + `path.resolve()` to the repo’s `data/todos.json` | The product requirement is explicitly project-local storage. [VERIFIED: .planning/PROJECT.md] [CITED: https://nodejs.org/api/modules.html#__dirname] |
| Directory tree creation | Manual parent-by-parent mkdir logic | `fs.mkdirSync(dir, { recursive: true })` | Node already supports recursive directory creation. [CITED: https://nodejs.org/api/fs.html#fsmkdirsyncpath-options] |
| Phase 1 testing | A third-party test runner | `node:test` + `node:assert/strict` + `spawnSync()` | Native test support is stable and sufficient. [CITED: https://nodejs.org/api/test.html] [CITED: https://nodejs.org/api/child_process.html#child_processspawnsynccommand-args-options] |

**Key insight:** The risky part of this phase is not complexity; it is accidentally adding side effects to the wrong branch. Keep routing explicit and storage bootstrap isolated. [VERIFIED: .planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md]

## Common Pitfalls

### Pitfall 1: Storage creation on invalid commands
**What goes wrong:** `todo nope` or `todo add` without required args creates `data/todos.json`. [VERIFIED: .planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md]
**Why it happens:** Bootstrap is wired near process startup instead of after command validation. [VERIFIED: .planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md]
**How to avoid:** Determine whether the command is both known and storage-backed before any `fs` call. [VERIFIED: .planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md]
**Warning signs:** Unknown-command tests leave a new `data/` directory behind. [ASSUMED]

### Pitfall 2: Path drift from `process.cwd()`
**What goes wrong:** Running the CLI from a different working directory writes to the wrong file or fails to find the project data file. [VERIFIED: .planning/PROJECT.md]
**Why it happens:** The code treats the caller’s working directory as the storage anchor. [ASSUMED]
**How to avoid:** Resolve the file path from the module directory and keep the relative suffix fixed at `data/todos.json`. [VERIFIED: .planning/PROJECT.md] [CITED: https://nodejs.org/api/modules.html#__dirname]
**Warning signs:** Tests pass only when run from the repo root. [ASSUMED]

### Pitfall 3: Truncated help or error output
**What goes wrong:** The CLI prints partial help text or partial errors. [CITED: https://nodejs.org/api/process.html#processexitcode]
**Why it happens:** `process.exit()` is called immediately after writing to stdout/stderr. [CITED: https://nodejs.org/api/process.html#processexitcode]
**How to avoid:** Set `process.exitCode` and return, letting Node exit naturally. [CITED: https://nodejs.org/api/process.html#processexitcode]
**Warning signs:** Intermittent output truncation in smoke tests. [ASSUMED]

### Pitfall 4: `parseArgs()` strictness fighting subcommands
**What goes wrong:** A `parseArgs()` wrapper rejects positionals before the command router can interpret them. [CITED: https://nodejs.org/api/util.html#utilparseargsconfig]
**Why it happens:** `strict` defaults to `true`, and `allowPositionals` defaults to `false` when `strict` is true. [CITED: https://nodejs.org/api/util.html#utilparseargsconfig]
**How to avoid:** Either keep raw `process.argv` as the primary parser or configure `parseArgs()` only for the narrow global-flag case. [CITED: https://nodejs.org/api/util.html#utilparseargsconfig] [ASSUMED]
**Warning signs:** `todo list` fails before command dispatch. [ASSUMED]

### Pitfall 5: Tests polluting the real project data file
**What goes wrong:** Automated tests mutate the repo’s real `data/todos.json`. [VERIFIED: .planning/PROJECT.md]
**Why it happens:** Smoke tests invoke the actual bin script without isolating filesystem state. [ASSUMED]
**How to avoid:** Keep most tests at the function level with injectable paths, and use only a thin smoke layer for the real entrypoint. [ASSUMED]
**Warning signs:** Running tests changes git status under `data/`. [ASSUMED]

## Code Examples

Verified patterns from official sources:

### Command routing with graceful exit handling
```javascript
// Source: https://nodejs.org/api/process.html#processargv
// Source: https://nodejs.org/api/process.html#processexitcode
const [, , command, ...args] = process.argv;

if (!command) {
  printHelp();
  process.exitCode = 0;
  return;
}

if (command === 'help' || command === '--help') {
  printHelp();
  process.exitCode = 0;
  return;
}

if (!KNOWN_COMMANDS.has(command)) {
  console.error(`Unknown command: ${command}`);
  printHelp();
  process.exitCode = 1;
  return;
}
```

### Deterministic bootstrap path and empty-document creation
```javascript
// Source: https://nodejs.org/api/modules.html#__dirname
// Source: https://nodejs.org/api/path.html#pathresolvepaths
// Source: https://nodejs.org/api/path.html#pathdirnamepath
// Source: https://nodejs.org/api/fs.html#fsexistssyncpath
// Source: https://nodejs.org/api/fs.html#fsmkdirsyncpath-options
// Source: https://nodejs.org/api/fs.html#fswritefilesyncfile-data-options
const fs = require('node:fs');
const path = require('node:path');

const TODOS_PATH = path.resolve(__dirname, '..', 'data', 'todos.json');
const TODOS_DIR = path.dirname(TODOS_PATH);

if (!fs.existsSync(TODOS_DIR)) {
  fs.mkdirSync(TODOS_DIR, { recursive: true });
}

if (!fs.existsSync(TODOS_PATH)) {
  fs.writeFileSync(TODOS_PATH, JSON.stringify({ nextId: 1, items: [] }, null, 2), 'utf8');
}
```

### Minimal CLI smoke test
```javascript
// Source: https://nodejs.org/api/test.html
// Source: https://nodejs.org/api/child_process.html#child_processspawnsynccommand-args-options
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');

test('unknown command returns non-zero and shows help', () => {
  const result = spawnSync(process.execPath, ['bin/todo.js', 'wat'], {
    encoding: 'utf8',
  });

  assert.equal(result.status, 1);
  assert.match(result.stderr || result.stdout, /Unknown command/);
  assert.match(result.stdout + result.stderr, /Usage:/);
});
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Third-party CLI parser for even tiny CLIs | Built-in `process.argv`, with `util.parseArgs()` available if needed | `util.parseArgs()` became non-experimental in Node `v20.0.0`. [CITED: https://nodejs.org/api/util.html#utilparseargsconfig] | Small CLIs can stay dependency-free without losing structured option parsing. |
| Immediate `process.exit(1)` after writing errors | Set `process.exitCode` and let Node exit naturally | Current process docs explicitly recommend this for graceful output flushing. [CITED: https://nodejs.org/api/process.html#processexitcode] | Safer help/error output. |
| Deprecated async-style existence probe `fs.exists()` | `fs.existsSync()` for simple sync checks in CLI bootstrap | Current fs docs mark `fs.exists()` deprecated while `fs.existsSync()` is not. [CITED: https://nodejs.org/api/fs.html#fsexistssyncpath] | Cleaner bootstrap checks in a short-lived CLI. |

**Deprecated/outdated:**
- `fs.exists()` for this CLI path check: deprecated; use `fs.existsSync()` in the synchronous bootstrap path. [CITED: https://nodejs.org/api/fs.html#fsexistssyncpath]

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Sync filesystem calls are the best fit for this short-lived local CLI. | Standard Stack | Low — async I/O would still work but would add control-flow complexity. |
| A2 | Raw `process.argv` is the clearest primary parser for this phase, with `parseArgs()` optional only for global flags. | Standard Stack / Don't Hand-Roll | Low — `parseArgs()` could still be chosen if configured carefully. |
| A3 | Tests should expose an injectable path seam and keep only a thin real-entrypoint smoke layer. | Common Pitfalls / Validation Architecture | Medium — without this, tests may pollute real project data. |

## Open Questions (RESOLVED)

1. **Should the implementation standardize on CommonJS for Phase 1?**
   - Resolution: **Yes.** Use CommonJS in Phase 1 so module-relative path resolution can rely on `__dirname` without extra setup, matching the chosen plan artifacts. [RESOLVED: .planning/phases/01-command-surface-storage-bootstrap/01-01-PLAN.md]

2. **Should user-caused command errors all collapse to exit code `1` in v1?**
   - Resolution: **Yes.** Use exit code `1` for all Phase 1 user-misuse branches, while `todo`, explicit help, and empty `todo list` exit `0`. [RESOLVED: .planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md]

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | CLI runtime, built-ins, tests | ✓ | `v24.16.0` | — |
| npm | Package/bin wiring and local script execution if needed | ✓ | `11.16.0` | — |

**Missing dependencies with no fallback:**
- None. [VERIFIED: shell `node --version`; shell `npm --version`]

**Missing dependencies with fallback:**
- None. [VERIFIED: shell `node --version`; shell `npm --version`]

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | `node:test` (stable since Node `v20.0.0`) [CITED: https://nodejs.org/api/test.html] |
| Config file | none — see Wave 0 |
| Quick run command | `node --test` |
| Full suite command | `node --test` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| DATA-02 | Valid storage-backed command bootstraps `data/todos.json` and a missing `data/` directory silently | integration/smoke | `node --test test/phase1-cli.test.js --test-name-pattern "bootstrap"` | ❌ Wave 0 |
| UX-01 | Unknown command prints one-line error plus full help and exits non-zero | smoke | `node --test test/phase1-cli.test.js --test-name-pattern "unknown command"` | ❌ Wave 0 |
| UX-01 | Missing required args print short error plus command-specific usage and exit non-zero | smoke | `node --test test/phase1-cli.test.js --test-name-pattern "missing args"` | ❌ Wave 0 |
| UX-01 | `todo` / `todo help` / `todo --help` print help and exit successfully | smoke | `node --test test/phase1-cli.test.js --test-name-pattern "help"` | ❌ Wave 0 |
| DATA-02 | `todo list` with no items prints empty-state text and exits successfully | integration/smoke | `node --test test/phase1-cli.test.js --test-name-pattern "empty list"` | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `node --test test/phase1-cli.test.js`
- **Per wave merge:** `node --test`
- **Phase gate:** Full suite green before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] `test/phase1-cli.test.js` — cover help, unknown command, missing args, bootstrap, and empty-state behavior
- [ ] A small function-level seam for injecting or overriding the storage path in tests [ASSUMED]
- [ ] A real-entrypoint smoke test that asserts exit code plus stdout/stderr without mutating the committed `data/` path [ASSUMED]

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | Not in scope for a single-user local CLI command surface. [VERIFIED: .planning/PROJECT.md] |
| V3 Session Management | no | Not in scope for this phase or product shape. [VERIFIED: .planning/PROJECT.md] |
| V4 Access Control | no | Not in scope because there is no multi-user or role model. [VERIFIED: .planning/REQUIREMENTS.md] |
| V5 Input Validation | yes | Validate command names and required args before filesystem side effects. [VERIFIED: .planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md] |
| V6 Cryptography | no | No crypto requirement exists in this phase. [VERIFIED: .planning/REQUIREMENTS.md] |

### Known Threat Patterns for Node.js local CLI bootstrap

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Path confusion writes data to the wrong location | Tampering | Hardcode the module-relative `data/todos.json` path; do not derive it from user input or `cwd`. [VERIFIED: .planning/PROJECT.md] [CITED: https://nodejs.org/api/modules.html#__dirname] |
| Invalid command triggers unwanted file creation | Tampering | Validate the command before any `fs` operation. [VERIFIED: .planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md] |
| Shell injection in CLI smoke tests | Elevation of Privilege | Use `spawnSync()` without `shell: true`; Node warns against unsanitized input when shell mode is enabled. [CITED: https://nodejs.org/api/child_process.html#child_processspawnsynccommand-args-options] |
| Malformed or unexpected JSON shape later breaks list bootstrap | Denial of Service | Seed one documented empty document shape and keep bootstrap output deterministic. [VERIFIED: .planning/research/ARCHITECTURE.md] [ASSUMED] |

## Sources

### Primary (HIGH confidence)
- `.planning/phases/01-command-surface-storage-bootstrap/01-CONTEXT.md` — locked Phase 1 behavior and scope
- `.planning/PROJECT.md` — project-local storage and built-ins-only constraints
- `.planning/REQUIREMENTS.md` — Phase 1 requirement IDs and scope boundaries
- `https://nodejs.org/api/process.html` — argv and graceful exit behavior
- `https://nodejs.org/api/fs.html` — sync existence, mkdir, read, and write APIs
- `https://nodejs.org/api/path.html` — `resolve`, `join`, and `dirname`
- `https://nodejs.org/api/modules.html` — `__dirname`

### Secondary (MEDIUM confidence)
- `https://nodejs.org/api/util.html` — `util.parseArgs()` capabilities and defaults
- `https://nodejs.org/api/test.html` — native test runner status and usage
- `https://nodejs.org/api/child_process.html` — `spawnSync()` smoke-test pattern and shell warning
- `https://nodejs.org/en/about/previous-releases` — current LTS status
- `.planning/research/SUMMARY.md` — prior project research synthesis
- `.planning/research/ARCHITECTURE.md` — recommended storage shape and CLI layering

### Tertiary (LOW confidence)
- None.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Built almost entirely on official Node API docs plus locked project constraints.
- Architecture: HIGH - Phase scope and storage behavior are tightly locked in CONTEXT.md and PROJECT.md.
- Pitfalls: HIGH - The main failure modes are direct consequences of Node process/path/fs behavior and the user’s locked side-effect rules.

**Research date:** 2026-06-19
**Valid until:** 2026-07-19
