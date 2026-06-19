# Architecture Patterns

**Domain:** Personal local Node.js CLI to-do manager
**Researched:** 2026-06-19

## Recommended Architecture

Keep the app as a **small layered CLI**:

```text
bin/todo.js
  ↓
src/cli.js              # parse argv, route command, map errors to exit codes
  ↓
src/todo-service.js     # business rules: add/list/done, stable IDs
  ↓
src/todo-store.js       # load/save todos.json, hide file system details
  ↓
data/todos.json         # local persistence

src/formatters.js       # text output only, called by cli/service
```

This is better than a single giant script because it keeps parsing, business rules, persistence, and terminal output separate without introducing framework overhead. For a dependency-free CLI, that is the right complexity level.

### Suggested File Layout

```text
bin/
  todo.js
src/
  cli.js
  todo-service.js
  todo-store.js
  formatters.js
data/
  todos.json
```

If the project stays tiny, `formatters.js` can later be folded into `cli.js`, but start with the boundary because it makes output changes safer.

### Component Boundaries

| Component | Responsibility | Communicates With |
|-----------|---------------|-------------------|
| `bin/todo.js` | Node entrypoint with shebang; invokes CLI main function | `src/cli.js` |
| `src/cli.js` | Reads `process.argv` or `util.parseArgs`, validates command shape, prints user-facing errors, sets exit code | `todo-service.js`, `formatters.js` |
| `src/todo-service.js` | Core rules: trim title, reject empty add, find item by stable numeric ID, mark done idempotently, decide sort/display model | `todo-store.js` |
| `src/todo-store.js` | Reads and writes `todos.json`, creates default structure when file is missing, shields rest of app from file format details | filesystem built-ins only |
| `src/formatters.js` | Renders list output and success/error messages consistently | `cli.js` |
| `data/todos.json` | Durable local state | `todo-store.js` |

## Data Model

Use a file shape that preserves stable IDs cleanly:

```json
{
  "nextId": 3,
  "items": [
    { "id": 1, "title": "Buy milk", "done": true, "createdAt": "2026-06-19T00:00:00.000Z", "completedAt": "2026-06-19T00:05:00.000Z" },
    { "id": 2, "title": "Write blog post", "done": false, "createdAt": "2026-06-19T00:10:00.000Z", "completedAt": null }
  ]
}
```

Why this shape:

- `nextId` avoids rescanning for max ID on every write.
- `items` as an array keeps `list` output simple.
- `done` plus `completedAt` is enough for v1 and keeps future filtering possible.
- Stable numeric IDs survive reordering or filtered views.

## Data Flow

### `todo add "text"`

1. `cli.js` parses command and raw text.
2. `todo-service.js` validates and normalizes text.
3. `todo-store.js` loads JSON.
4. `todo-service.js` creates `{ id: nextId, ... }` and increments `nextId`.
5. `todo-store.js` persists updated document.
6. `formatters.js` prints confirmation.

### `todo list`

1. `cli.js` routes to list.
2. `todo-store.js` loads JSON.
3. `todo-service.js` returns items in display order.
4. `formatters.js` prints a human-friendly numbered list using stable IDs.

### `todo done 1`

1. `cli.js` parses ID and rejects non-numeric input early.
2. `todo-store.js` loads JSON.
3. `todo-service.js` finds item by `id`.
4. Service marks it done only if not already done.
5. `todo-store.js` saves.
6. `formatters.js` prints success or not-found message.

## Patterns to Follow

### Pattern 1: Thin CLI, Fat Service
**What:** Keep argument parsing and terminal messaging in the CLI layer; put all to-do rules in the service layer.  
**When:** Always.  
**Example:**

```javascript
// cli.js
export function run(argv) {
  const command = argv[2];
  if (command === 'add') return addCommand(argv.slice(3));
  if (command === 'list') return listCommand();
  if (command === 'done') return doneCommand(argv[3]);
  throw new Error('Unknown command');
}
```

This keeps future commands like `todo pending` or `todo stats` easy to add.

### Pattern 2: Store Owns File I/O
**What:** Only the store module touches `fs` and `path`.  
**When:** Always.  
**Example:**

```javascript
// todo-store.js
export function loadTodos(filePath) {
  if (!existsSync(filePath)) return { nextId: 1, items: [] };
  return JSON.parse(readFileSync(filePath, 'utf8'));
}
```

This prevents file-path logic from leaking across the app.

### Pattern 3: Safe Write Through Temp File + Rename
**What:** Write JSON to a temporary sibling file, then rename over the main file.  
**When:** On every save.  
**Example:**

```javascript
const tempPath = `${filePath}.tmp`;
writeFileSync(tempPath, JSON.stringify(data, null, 2));
renameSync(tempPath, filePath);
```

For a local CLI this is the best lightweight durability improvement without introducing a database.

### Pattern 4: Synchronous I/O for Simplicity
**What:** Use sync filesystem calls in the command path.  
**When:** For this small single-user CLI.  
**Example:**

```javascript
const raw = readFileSync(filePath, 'utf8');
```

Because the process is short-lived and only handles one local command at a time, sync I/O is simpler and more reliable than building an async abstraction.

## Anti-Patterns to Avoid

### Anti-Pattern 1: One Giant Script
**What:** Parse args, mutate JSON, and print output all in one file.  
**Why bad:** Fast to start, but hard to test and easy to break when adding commands.  
**Instead:** Keep the 4-module split above.

### Anti-Pattern 2: Using Array Index as Item Identity
**What:** Treat displayed position as the to-do ID.  
**Why bad:** IDs break as soon as list order changes or filtering is added.  
**Instead:** Persist explicit numeric `id` values and a `nextId` counter.

### Anti-Pattern 3: Writing `todos.json` In-Place Only
**What:** Overwrite the main file directly every save.  
**Why bad:** Interrupted writes can leave corrupted JSON.  
**Instead:** Write temp file then rename.

### Anti-Pattern 4: Over-Architecting for Scale
**What:** Adding a command framework, repository pattern hierarchy, or database abstraction now.  
**Why bad:** It adds ceremony without solving a real v1 problem.  
**Instead:** Optimize for clarity and local reliability.

## Scalability Considerations

| Concern | At 100 users | At 10K users | At 1M users |
|---------|--------------|--------------|-------------|
| Realistic scope for this product | Single local user only | Out of intended scope | Out of intended scope |
| Todo count | In-memory array is fine | Still likely fine for personal use | Wrong product shape |
| File writes | Sync writes are fine | Would need stronger locking/concurrency model | Would need database/service architecture |
| Command parsing | Hand-rolled parser is fine | Still fine | Would likely adopt CLI framework if product scope changed |

For this project, the meaningful scaling axis is **number of tasks**, not number of users. Even hundreds or low thousands of items are still fine in a single JSON file for a personal CLI.

## Suggested Build Order

1. **Define file path and JSON shape**
   - Choose where `todos.json` lives.
   - Implement default empty state with `nextId` and `items`.

2. **Build `todo-store.js`**
   - `loadTodos()`
   - `saveTodos()`
   - safe temp-file write + rename

3. **Build `todo-service.js`**
   - `addTodo(title)`
   - `listTodos()`
   - `markDone(id)`
   - validation and not-found behavior

4. **Build `cli.js`**
   - command parsing
   - usage/help text
   - exit codes and error handling

5. **Build `bin/todo.js`**
   - executable entrypoint wiring `process.argv` into `run()`

6. **Add formatter polish**
   - readable list output
   - clear success and error messages

This order keeps persistence and business logic stable before wiring terminal UX around them.

## Sources

- Node.js `process` API: https://nodejs.org/api/process.html
- Node.js `util.parseArgs`: https://nodejs.org/api/util.html
- Node.js `fs` API: https://nodejs.org/api/fs.html
- Node.js `path` API: https://nodejs.org/api/path.html
