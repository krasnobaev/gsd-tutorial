# Technology Stack

**Project:** Todo CLI
**Researched:** 2026-06-19

## Recommended Stack

This project should be a **plain Node.js 22 LTS CommonJS CLI** with **zero external packages**, **direct execution**, **synchronous built-in file I/O**, and **`node:test`-based tests**. Do not add a framework, transpiler, bundler, database, or CLI helper library. The product is too small to justify them, and the explicit project constraint forbids third-party dependencies.

### Runtime Expectations

| Recommendation | Value | Why | Confidence |
|---|---|---|---|
| Node runtime floor | **Node.js 22 LTS (`>=22`)** | In 2025, Node 22 is the safe standard target: it is LTS from 2024-10-29 through most of 2025, while Node 24 does not become LTS until 2025-10-28. That makes 22 the boring, correct baseline for a greenfield CLI. | **HIGH** |
| Module system | **CommonJS** with `"type": "commonjs"` | For a tiny dependency-free CLI, CommonJS is the least ceremony: `require()`, `__dirname`, and shebang entrypoints stay simple. Node docs also recommend explicitly setting the package `"type"` field even for CommonJS packages. | **HIGH** |
| Package entrypoint | **`"bin": { "todo": "./bin/todo.js" }`** plus `#!/usr/bin/env node` | This is the standard npm CLI packaging pattern. It works for local execution now and keeps the project publishable or globally installable later without redesign. | **HIGH** |
| Engine declaration | **`"engines": { "node": ">=22" }`** | Prevents accidental use on older Node versions and documents the intended runtime contract. | **HIGH** |
| Build model | **No build step** | There is nothing here that benefits from transpilation or bundling. Run source directly with Node. | **HIGH** |

### Built-in Modules to Use

| Module | Use It For | Recommendation | Why | Confidence |
|---|---|---|---|---|
| `node:process` | CLI args, cwd, exit codes | Use `process.argv`, `process.cwd()`, and `process.exitCode` | These are the native primitives for command execution context. | **HIGH** |
| `node:util` | Argument parsing | Prefer `parseArgs()` for flags; fall back to simple positional parsing for `add/list/done` | `util.parseArgs()` is stable as of Node 20 and is the built-in modern parser. It is enough if help flags or future options appear. | **HIGH** |
| `node:fs` | Persistence | Prefer **sync** APIs: `readFileSync`, `writeFileSync`, `renameSync`, `mkdirSync`, `existsSync` | This CLI is short-lived, single-user, and local. Sync I/O keeps control flow simple and makes failure handling obvious. | **MEDIUM** |
| `node:path` | File resolution | Use `path.resolve()` and `path.join()` | Required for cross-platform paths and to avoid stringly-typed path bugs. | **HIGH** |
| `node:assert/strict` | Assertions in tests | Use for all test assertions | Built-in, strict, and already aligned with `node:test`. | **HIGH** |
| `node:test` | Test runner | Use as the only test framework | Stable since Node 20; removes any need for Jest, Vitest, or Mocha. | **HIGH** |

### Persistence Choices

| Concern | Recommendation | Why | Confidence |
|---|---|---|---|
| Storage format | **Human-readable JSON** | Matches the project constraint, is transparent, and is trivial to inspect or repair manually. | **HIGH** |
| File location | **Use a deterministic project-local `data/todos.json` path** | This matches the project decision to keep one stable data file for this repository and avoids accidental per-directory databases. | **HIGH** |
| ID strategy | **Persist `nextId` and explicit numeric `id` on each item** | Stable numeric IDs must not depend on array index. A stored counter is the simplest correct solution. | **HIGH** |
| Write strategy | **Write temp sibling file, then rename over `todos.json`** | Safer than overwriting the main file in place and still fully doable with built-ins only. | **HIGH** |
| Concurrency model | **Assume one local process/user at a time** | This matches the product scope. Do not build locking or multi-writer coordination into v1. | **HIGH** |

Suggested persisted shape:

```json
{
  "nextId": 3,
  "items": [
    { "id": 1, "title": "Buy milk", "done": false },
    { "id": 2, "title": "Pay rent", "done": true }
  ]
}
```

### File Layout Pattern

| Path | Purpose | Recommendation | Confidence |
|---|---|---|---|
| `bin/todo.js` | Executable entrypoint | Shebang file that forwards to the CLI module | **HIGH** |
| `src/cli.js` | Command routing | Parse command shape and map errors to output/exit codes | **MEDIUM** |
| `src/todo-service.js` | Business rules | Add/list/done logic, ID allocation, validation | **MEDIUM** |
| `src/todo-store.js` | Persistence | Only module allowed to touch filesystem APIs | **MEDIUM** |
| `src/formatters.js` | Terminal output | Keep list rendering and messages separate from rules | **MEDIUM** |
| `data/todos.json` | Durable local state | Keep as the single source of truth in a deterministic project-local path | **HIGH** |
| `test/*.test.js` | Automated tests | Cover parser, service, and persistence edge cases with `node:test` | **HIGH** |

Recommended shape:

```text
bin/
  todo.js
src/
  cli.js
  todo-service.js
  todo-store.js
  formatters.js
test/
  cli.test.js
  todo-service.test.js
  todo-store.test.js
data/
  todos.json
package.json
```

### Testing and Build Choices

| Area | Recommendation | Why | Confidence |
|---|---|---|---|
| Test runner | **`node --test`** | Native, stable, dependency-free, and exactly right for this constraint set. | **HIGH** |
| Assertions | **`node:assert/strict`** | No matcher library needed for this project size. | **HIGH** |
| Test style | **Mostly unit tests + a few CLI smoke tests** | The core risk is correctness of parsing, ID handling, and JSON persistence, not browser/UI integration. | **MEDIUM** |
| Build | **None** | No TypeScript, transpilation, or bundling. | **HIGH** |
| Syntax validation | Optional **`node --check`** in scripts or CI | Useful lightweight guard when no linter/transpiler exists. | **MEDIUM** |

Minimal `package.json` direction:

```json
{
  "name": "todo-cli",
  "private": true,
  "type": "commonjs",
  "bin": {
    "todo": "./bin/todo.js"
  },
  "engines": {
    "node": ">=22"
  },
  "scripts": {
    "test": "node --test"
  }
}
```

## What NOT to Use

| Do Not Use | Why Not | Confidence |
|---|---|---|
| `commander`, `yargs`, `meow`, `oclif` | Violates the no-dependencies constraint and solves a problem too small to justify a framework. | **HIGH** |
| `chalk`, `kleur`, `ora`, `inquirer` | Nice-to-have terminal UX is out of scope for v1 and adds dependency surface immediately. | **HIGH** |
| TypeScript, Babel, `tsx`, bundlers | Adds a build pipeline where none is needed. | **HIGH** |
| Jest, Vitest, Mocha | Native `node:test` already covers the testing need. | **HIGH** |
| SQLite, LowDB, NeDB, embedded DBs | The project explicitly wants local `todos.json`; a database is unnecessary complexity. | **HIGH** |
| Array index as the task ID | Breaks stable numeric IDs as soon as order changes. | **HIGH** |
| In-place overwrite of `todos.json` only | Increases the chance of ending up with corrupted JSON after a partial write. | **HIGH** |
| ESM-first setup for v1 | Valid in general, but not the simplest choice for this exact CLI; CommonJS is lower-friction here. | **MEDIUM** |

## Installation

```bash
# Core
# none

# Dev dependencies
# none

# Run tests
node --test
```

## Sources

- `/home/sypwex/sbox/gsd-tutorial/.planning/PROJECT.md`
- Node.js release schedule: https://raw.githubusercontent.com/nodejs/Release/main/schedule.json
- Node.js packages docs (`"type"` / CommonJS / ESM): https://nodejs.org/api/packages.html
- Node.js process docs (`process.argv`, `process.cwd()`): https://nodejs.org/api/process.html
- Node.js util docs (`util.parseArgs`): https://nodejs.org/api/util.html
- Node.js fs docs: https://nodejs.org/api/fs.html
- Node.js path docs: https://nodejs.org/api/path.html
- Node.js test runner docs: https://nodejs.org/api/test.html
- Node.js assert docs: https://nodejs.org/api/assert.html
- npm `package.json` docs (`bin`): https://docs.npmjs.com/cli/v10/configuring-npm/package-json/
