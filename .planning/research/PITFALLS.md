# Domain Pitfalls

**Domain:** Personal local Node.js CLI to-do manager with JSON-file persistence
**Researched:** 2026-06-19
**Confidence:** HIGH for filesystem/CLI behavior, MEDIUM for roadmap-phase mapping

## Suggested Future Phases Referenced Below

- **Phase 1 — CLI skeleton and command validation**
- **Phase 2 — Data model and stable IDs**
- **Phase 3 — Persistence reliability and recovery**
- **Phase 4 — UX polish and cross-platform hardening**

## Critical Pitfalls

### Pitfall 1: Non-atomic writes that corrupt `todos.json`
**What goes wrong:** Writing directly to `todos.json` can leave it truncated, partially written, or empty if the process crashes, is interrupted, or exits at the wrong time. Node's `fs.writeFile()` also performs multiple internal write calls, so a write is not a single indivisible operation.

**Why it happens:** Small CLIs often start with a simple read → modify → `writeFile()` flow and treat it as "safe enough." The file is tiny, but corruption risk is still real.

**Consequences:** The whole to-do list becomes unreadable; next run throws JSON parse errors; users lose trust immediately.

**Warning signs:**
- `todos.json` is suddenly empty, truncated, or contains half-written JSON
- Intermittent `SyntaxError` when parsing after a command was interrupted
- A command prints success, but reopening the file shows incomplete content

**Prevention strategy:**
- Write to a temp file in the same directory first
- Flush the temp file before replacing the real file
- Rename the temp file over `todos.json`
- Optionally keep a `.bak` copy of the last known-good file for recovery
- Never treat `fs.writeFile()` as crash-safe by itself

**Future phase to address it:** **Phase 3 — Persistence reliability and recovery**

### Pitfall 2: Lost updates from overlapping CLI invocations
**What goes wrong:** Two commands run close together (`todo add` in two terminals, or a fast sequence from a script) both read the same old file, both modify it, and the later write silently overwrites the earlier one.

**Why it happens:** "Single local user" does not mean "single process." Local CLIs still get concurrent invocations.

**Consequences:** Missing tasks, duplicated IDs, or completed items reappearing.

**Warning signs:**
- A just-added task disappears after another command runs
- `nextId` goes backward or duplicates appear
- Bugs only show up when commands are run quickly or from multiple shells

**Prevention strategy:**
- Treat persistence as a critical section, not a casual file write
- Use a simple lock-file or exclusive-open strategy around writes
- Re-read the latest file state immediately before commit if needed
- Do not use `fs.access()` as a pre-check before open/write; open directly and handle errors

**Future phase to address it:** **Phase 3 — Persistence reliability and recovery**

### Pitfall 3: Using array position as the task ID
**What goes wrong:** `todo done 1` is implemented against array index instead of a stored `id`, so sorting, filtering, or future deletion changes what "1" refers to.

**Why it happens:** Index-based implementations are faster to prototype than explicit IDs.

**Consequences:** Users mark the wrong task done; IDs are not stable; any future delete/edit feature becomes risky.

**Warning signs:**
- The displayed number changes when list order changes
- Completing one item affects a different item after sorting or filtering
- Tests rely on "first item" rather than persistent identifiers

**Prevention strategy:**
- Store an explicit numeric `id` on every item
- Store a persistent `nextId` counter in the JSON root
- Never renumber existing items, even if some are done or removed later
- Keep display order separate from ID assignment

**Future phase to address it:** **Phase 2 — Data model and stable IDs**

### Pitfall 4: Ambiguous data-file location from `process.cwd()` assumptions
**What goes wrong:** The CLI reads/writes `./todos.json` relative to whatever directory the user happened to be in, so the same command appears to have different databases in different folders.

**Why it happens:** `process.cwd()` is easy to use, but it represents the current shell directory, not a stable app data location.

**Consequences:** Users think tasks vanished; stray `todos.json` files appear across directories; debugging becomes confusing.

**Warning signs:**
- `todo list` shows different results from different directories
- Multiple `todos.json` files appear on disk
- "Missing tasks" reports are fixed by `cd`-ing back to another folder

**Prevention strategy:**
- Decide the storage location policy explicitly in v1
- Resolve the data path to one deterministic absolute location
- Keep path construction centralized in one module/function
- Print the resolved data path in debug/help output when errors occur

**Future phase to address it:** **Phase 1 — CLI skeleton and command validation**

## Moderate Pitfalls

### Pitfall 5: Crashing on first run, missing file, or invalid JSON
**What goes wrong:** The CLI assumes `todos.json` already exists and is always valid. First run hits `ENOENT`; manual edits or prior corruption make `JSON.parse()` throw.

**Why it happens:** The happy path is implemented first and recovery paths are skipped.

**Consequences:** A tiny personal tool feels brittle; one bad file leaves the user blocked.

**Warning signs:**
- First run crashes instead of creating an empty store
- Manual edits to `todos.json` permanently break the CLI
- Support logic ends at `JSON.parse(raw)` with no fallback path

**Prevention strategy:**
- On missing file, initialize a valid empty store automatically
- Validate the parsed structure, not just JSON syntax
- On parse failure, preserve the bad file, create a recovery path, and show a human-readable error
- Keep the on-disk format simple and documented

**Future phase to address it:** **Phase 3 — Persistence reliability and recovery**

### Pitfall 6: Exiting the process before output or writes finish
**What goes wrong:** The CLI prints a message or kicks off async persistence, then calls `process.exit(1)` or otherwise terminates too early.

**Why it happens:** CLI code often uses `process.exit()` as a shortcut for control flow.

**Consequences:** Truncated output, missing error messages, or writes that never fully finish.

**Warning signs:**
- Usage/help text is sometimes cut off
- A command reports success but the file was not updated
- Tests pass with sync code but fail after async persistence is added

**Prevention strategy:**
- `await` all file operations before ending the command
- Prefer setting `process.exitCode` over calling `process.exit()` directly
- Keep command handlers structured so "return" ends the flow naturally

**Future phase to address it:** **Phase 1 — CLI skeleton and command validation**

### Pitfall 7: Unversioned, ad hoc JSON schema
**What goes wrong:** The file starts as "just an array," then later needs metadata like `nextId`, versioning, timestamps, or archived/completed state. Migrating becomes awkward and error-prone.

**Why it happens:** Small local tools are often under-designed because the data looks simple on day one.

**Consequences:** Painful rewrites, backward-compat bugs, and hand-written migration hacks.

**Warning signs:**
- Root JSON shape keeps changing during implementation
- New features need "special case if field missing" checks everywhere
- There is no single schema contract for disk format

**Prevention strategy:**
- Start with a root object, not a bare array
- Include at least `version`, `nextId`, and `items`
- Validate and migrate the file at load time in one place

**Future phase to address it:** **Phase 2 — Data model and stable IDs**

## Minor Pitfalls

### Pitfall 8: Weak CLI input validation
**What goes wrong:** Commands accept empty task text, non-numeric IDs, negative IDs, or unknown subcommands and then fail deep in persistence logic.

**Why it happens:** Input parsing is treated as trivial.

**Consequences:** Confusing errors, accidental bad data, and harder debugging.

**Warning signs:**
- `todo add ""` creates unusable tasks
- `todo done abc` throws a stack trace instead of a usage error
- The tool exits with the same code for success and failure

**Prevention strategy:**
- Validate arguments before loading or writing data
- Reject empty or whitespace-only task text
- Parse IDs strictly and error clearly on invalid input
- Standardize exit codes and help text

**Future phase to address it:** **Phase 1 — CLI skeleton and command validation**

### Pitfall 9: Mixing presentation order with storage order
**What goes wrong:** The list view sorts items for display, then write-back logic accidentally persists that presentation order as if it were canonical business state.

**Why it happens:** The same in-memory array is reused for both display and storage updates.

**Consequences:** Hard-to-explain reorderings and increased risk of index-based bugs creeping back in.

**Warning signs:**
- `todo list` changes file ordering unexpectedly
- A display-only sort causes later commands to act differently
- Refactors start mutating shared arrays in place

**Prevention strategy:**
- Treat display transforms as view logic only
- Clone before sorting for output
- Keep persistence updates based on item IDs, not array position

**Future phase to address it:** **Phase 2 — Data model and stable IDs**

## Phase-Specific Warnings

| Phase Topic | Likely Pitfall | Mitigation |
|-------------|---------------|------------|
| CLI command parsing | Invalid args bubble into storage code | Validate subcommands and arguments before any file I/O |
| Data model | Array index used as stable ID | Store `id` per item and `nextId` at root |
| Data path selection | Multiple accidental `todos.json` files | Pick one deterministic absolute data path |
| Persistence write path | Partial/truncated file on interruption | Temp-file write + flush + rename |
| Persistence concurrency | Lost updates across quick invocations | Lock or exclusive-open around writes |
| Recovery | Corrupt JSON bricks the tool | Backup/quarantine invalid file and recreate a valid store |

## Sources

- Project context: `/home/sypwex/sbox/gsd-tutorial/.planning/PROJECT.md`
- Node.js FS API: https://nodejs.org/api/fs.html
- Node.js Process API: https://nodejs.org/api/process.html
- Node.js Path API: https://nodejs.org/api/path.html
- MDN `JSON.parse()`: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse
