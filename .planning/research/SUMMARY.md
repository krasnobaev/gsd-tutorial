# Project Research Summary

**Project:** Todo CLI
**Domain:** Personal local Node.js CLI to-do manager
**Researched:** 2026-06-19
**Confidence:** HIGH

## Executive Summary

This project is a deliberately small, single-user terminal tool: a personal to-do manager built around the `add → list → done` loop, local JSON persistence, and zero external dependencies. The research is consistent that experts would not use a framework here. The right v1 is a plain Node.js 22 LTS CommonJS CLI with native modules only, direct execution, `node:test`, and a thin command layer over a small service and store split.

The recommended approach is to optimize for boring reliability, not feature breadth. Ship stable numeric IDs, human-readable JSON, clear usage/errors, and safe persistence before any polish. Architecture should stay layered: entrypoint and CLI parsing, service for business rules, store for filesystem access, and simple output formatting. That gives enough separation to test the core logic well without over-engineering.

The main risks are data integrity and scope drift. The biggest implementation hazards are corrupting `todos.json`, losing updates from overlapping invocations, and using array index as identity. File-location ambiguity was resolved during initialization by choosing a deterministic project-local `data/todos.json` path. Mitigate the remaining risks by storing `nextId` plus explicit item IDs, validating input before I/O, and using temp-file write + rename for saves.

## Key Findings

### Recommended Stack

The stack recommendation is unusually clear: use plain Node.js 22 LTS, CommonJS, built-in modules only, no build step, and `node:test` for coverage. This matches both project constraints and the product’s scale. Anything heavier would add ceremony without improving the core user outcome.

**Core technologies:**
- **Node.js 22 LTS (`>=22`)**: runtime baseline — current boring LTS target with stable built-ins.
- **CommonJS (`"type": "commonjs"`)**: module system — lowest-friction choice for a tiny dependency-free CLI.
- **`node:process` + `node:util.parseArgs()`**: CLI input handling — enough for subcommands and future flags.
- **`node:fs` + `node:path`**: persistence and path resolution — built-in, portable, and sufficient for local JSON storage.
- **`node:test` + `node:assert/strict`**: testing — native and fully adequate for unit tests plus CLI smoke tests.

**Critical version/runtime requirements:**
- Node engine should be declared as **`>=22`**.
- CLI should expose a standard npm **`bin`** entrypoint with a shebang.
- No third-party packages, no TypeScript, no bundler, no database.

### Expected Features

The feature research reinforces that v1 should stay tightly scoped to the personal CLI loop. The must-haves are not just commands but also the reliability and usability traits that make the commands feel finished.

**Must have (table stakes):**
- Add a task from the command line.
- List saved tasks with visible stable IDs and status.
- Mark a task done by stable numeric ID.
- Reliable local `todos.json` persistence, including first-run bootstrapping.
- Clear usage and error messages for invalid commands and bad input.

**Should have (differentiators):**
- Stable IDs that never renumber.
- Human-readable JSON storage.
- Zero-dependency implementation as a product quality, not just a constraint.

**Defer (v2+):**
- Edit, delete, archive, undo.
- Projects, tags, priorities, due dates, recurring tasks.
- Sync, cloud backup, multi-user support.
- Interactive TUI or prompt-driven workflows.

### Architecture Approach

The recommended architecture is a small layered CLI: `bin/todo.js` as entrypoint, `src/cli.js` for parsing and exit behavior, `src/todo-service.js` for add/list/done rules, `src/todo-store.js` for all file I/O, and `src/formatters.js` for terminal output. The key pattern is “thin CLI, fat service, store owns filesystem.” That keeps the core rules testable and makes reliability work local to one module.

**Major components:**
1. **Entrypoint / CLI** — parse argv, validate command shape, print errors, set exit codes.
2. **Todo service** — enforce task rules: trim titles, allocate IDs, mark done idempotently, choose display model.
3. **Todo store** — load, validate, initialize, and safely save the JSON document.
4. **Formatters** — render list output and success/error messages consistently.

### Critical Pitfalls

1. **Non-atomic writes corrupt `todos.json`** — avoid direct overwrite; use temp-file write, flush, and rename.
2. **Overlapping invocations lose updates** — treat writes as a critical section; plan a simple lock/exclusive-open strategy if mutating commands can overlap.
3. **Array position used as task ID** — persist explicit numeric `id` values and `nextId`; never renumber.
4. **Ambiguous storage location** — decide one deterministic absolute file location instead of accidental per-directory behavior.
5. **Missing-file / invalid-JSON crashes** — auto-bootstrap empty state, validate parsed structure, and surface recovery guidance.

## Implications for Roadmap

Based on the research, suggested phase structure:

### Phase 1: CLI Skeleton and Storage Policy
**Rationale:** The product needs a predictable command surface and a single storage-location decision before deeper implementation work. This phase resolves the biggest UX ambiguity early.
**Delivers:** Executable entrypoint, command routing, usage/help text, input validation, explicit data-path policy.
**Addresses:** Clear usage/errors; foundation for add/list/done.
**Avoids:** Weak input validation, premature `process.exit()`, and ambiguous `process.cwd()`-based data-file behavior.

### Phase 2: Data Model and Stable ID Core
**Rationale:** Every mutating command depends on a correct persisted schema and stable identity model.
**Delivers:** Root JSON schema, `nextId`, item IDs, core service rules for add/list/done, idempotent completion behavior.
**Addresses:** Stable IDs, human-readable JSON, core command semantics.
**Avoids:** Array-index identity bugs, ad hoc schema drift, and storage/display-order coupling.

### Phase 3: Persistence Reliability and Recovery
**Rationale:** Once the core loop exists, the next highest-value work is making local persistence trustworthy.
**Delivers:** Store module, first-run bootstrapping, structure validation, temp-file save strategy, corrupt-file recovery path, concurrency guard for writes.
**Addresses:** Reliable `todos.json` persistence.
**Avoids:** Corrupted files, lost updates, and first-run or parse-failure crashes.

### Phase 4: Output Polish, Tests, and Cross-Platform Hardening
**Rationale:** After behavior is correct and safe, finish the CLI with readable output and automated verification.
**Delivers:** Formatter polish, success/error messaging, unit tests, CLI smoke tests, packaging cleanup.
**Addresses:** Readable list output and maintainability.
**Avoids:** Regressions, confusing terminal UX, and avoidable platform/path bugs.

### Phase Ordering Rationale

- Persistence shape and stable IDs must come before reliable `done` behavior.
- File I/O should be isolated before extensive command growth so correctness stays testable.
- Reliability deserves its own phase because it is the biggest trust factor for a personal local CLI.
- UX polish comes last because the product’s success depends more on correctness and durability than richer terminal presentation.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 1:** storage-location policy needs an explicit product call because the research is inconsistent between `process.cwd()` and deterministic absolute-path guidance.
- **Phase 3:** concurrency/locking approach for overlapping local invocations needs validation; research identifies the risk but does not settle a single implementation pattern.
- **Phase 3:** corrupt-file recovery behavior (`.bak`, quarantine, or recreate-only) needs a concrete UX decision.

Phases with standard patterns (skip research-phase):
- **Phase 2:** schema + stable ID implementation is well-understood and strongly supported by the research.
- **Phase 4:** formatter/test/packaging work uses standard Node CLI patterns with low uncertainty.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Strongly grounded in official Node/npm docs and the explicit no-dependency project constraint. |
| Features | HIGH | Scope is narrow and consistent across project context and competitor comparisons. |
| Architecture | MEDIUM | Core layering is clear, but the research conflicts on whether persistence is `process.cwd()`-relative or a deterministic fixed path. |
| Pitfalls | HIGH | Risks are concrete, domain-specific, and backed by known filesystem/CLI behavior. |

**Overall confidence:** HIGH

### Gaps to Address

- **Storage location policy:** resolved during initialization as deterministic project-local `data/todos.json`; preserve that choice in implementation and docs.
- **Schema contract:** architecture and pitfalls suggest adding `version`; stack examples omit it. Decide now to avoid migration churn later.
- **Concurrency stance:** decide whether v1 explicitly disallows overlapping writes or includes a simple lock/exclusive-open safeguard.
- **Timestamp scope:** architecture includes `createdAt`/`completedAt`, but feature research does not require them; treat them as optional unless they directly help v1 reliability.

## Sources

### Primary (HIGH confidence)
- `/home/sypwex/sbox/gsd-tutorial/.planning/PROJECT.md` — project scope, constraints, and required commands.
- `STACK.md` official-source basis — Node release schedule, Node packages/process/util/fs/path/test/assert docs, npm `package.json` docs.
- `ARCHITECTURE.md` official-source basis — Node process/util/fs/path docs.
- `PITFALLS.md` official-source basis — Node fs/process/path docs and MDN `JSON.parse()`.

### Secondary (MEDIUM confidence)
- `FEATURES.md` competitor/context sources — todo.txt and Taskwarrior docs for table stakes, differentiators, and anti-features.
- All four research files in `/home/sypwex/sbox/gsd-tutorial/.planning/research/` — synthesized for roadmap implications.

---
*Research completed: 2026-06-19*
*Ready for roadmap: yes*
