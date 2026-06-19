# Feature Landscape

**Domain:** Personal local CLI to-do manager
**Researched:** 2026-06-19

## Table Stakes

Features users expect from this *specific* product shape. Missing = the core `add → list → done` loop feels broken.

| Feature | Why Expected | Complexity | Depends On | Notes |
|---------|--------------|------------|------------|-------|
| Add a task from the command line | This is the entry point for the entire tool. | Low | Command parsing, JSON load/save | `todo add "Buy milk"` should create one pending item with a new stable numeric ID. |
| List saved tasks with stable IDs and status | Users need to see what exists before they can act on it. | Low | Persistence schema | Output should be predictable and readable; IDs must be visible because `done` depends on them. |
| Mark a task done by stable numeric ID | Completion is the second half of the core loop. | Low | Stable ID generation, item lookup, JSON save | Must target stored IDs, not current list position. |
| Reliable `todos.json` persistence | The project promise is “local and reliable,” not “demo only.” | Medium | File bootstrapping, JSON validation, safe writes | Create the file on first run, recover cleanly from missing file, and avoid silently corrupting data. |
| Clear usage and error messages | Even a tiny CLI feels incomplete without understandable failures. | Low | Command router | Handle unknown commands, missing text for `add`, and invalid/nonexistent IDs for `done`. |

## Differentiators

Useful qualities that fit the narrow v1 and make the tool better without turning it into Taskwarrior.

| Feature | Value Proposition | Complexity | Depends On | Notes |
|---------|-------------------|------------|------------|-------|
| Stable IDs that never renumber | Makes `todo done 3` trustworthy across sessions and future list-order changes. | Medium | Schema that stores IDs separately from array index | This is the best small differentiator for a personal CLI because it improves reliability without adding feature surface. |
| Human-readable JSON storage | Lets a personal user inspect, back up, or repair data with a normal editor. | Low | Simple schema discipline | Prefer a boring schema such as `{ \"nextId\": 4, \"items\": [...] }`. |
| Zero-dependency implementation | Keeps install, auditability, and long-term maintenance simple. | Medium | Node built-in modules only | This is a product constraint, but it also becomes a differentiator versus heavier CLI tools. |

## Anti-Features

Features to explicitly NOT build in v1 because mature todo CLIs show they rapidly expand scope.

| Anti-Feature | Why Avoid | What to Do Instead |
|--------------|-----------|-------------------|
| Projects, contexts, priorities, tags | These are useful in `todo.txt`, but they turn a simple personal list into a metadata system. | Keep v1 task text free-form plain text only. |
| Due dates, recurring tasks, start/stop states | This is where simple todo tools start becoming a planner. | Ship only pending/done status in v1. |
| Edit, delete, archive, undo | Each adds more state transitions, edge cases, and testing burden. | Keep the first release focused on add/list/done exactly as scoped in `PROJECT.md`. |
| Sync, cloud backup, multi-user support | Directly violates the local single-user constraint and multiplies complexity. | Stay local-only with one `todos.json` file. |
| Interactive TUI, fuzzy prompts, watch mode | These add UI surface area without improving the core value proposition. | Use simple subcommands and plain terminal output. |
| Plugin/config ecosystem | Overkill for a personal dependency-free CLI. | Hard-code sensible defaults for v1. |

## Feature Dependencies

```text
Persistence schema (`nextId` + `items`) → stable ID generation
Stable ID generation → `todo done <id>`
Persistence layer → `add`, `done`, and every future mutating command
Command parsing → usage/errors → usable CLI ergonomics
```

## MVP Recommendation

Prioritize:
1. Add a task from the command line
2. List saved tasks with visible stable IDs
3. Mark a task done by stable numeric ID

Also include in the same first slice: reliable file bootstrapping and clear error messages. They are not “nice to have”; they are required for the core loop to feel finished.

Defer:
- Projects / tags / priorities: useful, but not necessary for a single-user local v1.
- Edit / delete / archive: tempting, but they widen the state model immediately.
- Due dates / recurring tasks: valuable only after the basic workflow proves useful.

## Sources

- `/home/sypwex/sbox/gsd-tutorial/.planning/PROJECT.md`
- https://raw.githubusercontent.com/todotxt/todo.txt/master/README.md
- https://taskwarrior.org/docs/commands/
- https://raw.githubusercontent.com/GothenburgBitFactory/taskwarrior/develop/README.md
