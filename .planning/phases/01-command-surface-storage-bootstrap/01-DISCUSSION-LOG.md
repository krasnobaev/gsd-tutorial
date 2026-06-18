# Phase 1: Command Surface & Storage Bootstrap - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-19
**Phase:** 1-Command Surface & Storage Bootstrap
**Areas discussed:** Help and usage style, Error message style for bad commands, Empty-state todo list output, Bootstrap behavior for missing data

---

## Help and usage style

| Option | Description | Selected |
|--------|-------------|----------|
| Terse command summary plus examples | `Usage:` first, one command per line, one example per command | ✓ |
| Minimal help | Only short usage output | |
| Descriptive help | More prose and explanation | |

**User's choice:** Terse command summary with one example per command; document only v1 commands.
**Notes:** Support both `todo help` and `todo --help`; include `help` as a listed command; show commands in `add`, `list`, `done`, `help` order; print full help on bare `todo`; explicit help exits 0; include a short `Data file: data/todos.json` note.

---

## Error message style for bad commands

| Option | Description | Selected |
|--------|-------------|----------|
| Short and direct | Concise error line with targeted usage guidance | ✓ |
| More descriptive | Longer instructional errors | |
| Minimal | Bare error text with little context | |

**User's choice:** Keep errors short and direct.
**Notes:** Unknown commands print a one-line error plus the full help screen; missing arguments print a short error plus command-specific usage; invalid usage exits non-zero.

---

## Empty-state todo list output

| Option | Description | Selected |
|--------|-------------|----------|
| Friendly empty state | Plain-text empty message with `todo add` hint | ✓ |
| Bare no-items message | Just `No todos.` | |
| Silent | No output when empty | |

**User's choice:** Friendly plain-text empty state with a next-step hint.
**Notes:** Do not mention storage initialization in empty-state output; empty list is a successful result.

---

## Bootstrap behavior for missing data

| Option | Description | Selected |
|--------|-------------|----------|
| Valid-command bootstrap | Create storage only for valid storage-backed commands, including `todo list` | ✓ |
| Mutations only | Create storage only on add/done-style mutations | |
| Always bootstrap | Create storage before any validation | |

**User's choice:** Bootstrap only after validation for valid storage-backed commands.
**Notes:** Create `data/` and `data/todos.json` automatically if missing; keep successful bootstrap silent; invalid commands must not create storage.

---

## the agent's Discretion

None.

## Deferred Ideas

None.
