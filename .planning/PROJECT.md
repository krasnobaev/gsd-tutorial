# Todo CLI

## What This Is

Todo CLI is a small Node.js command-line tool for managing personal to-do items from the terminal. It supports adding tasks, listing them, and marking them done with simple commands like `todo add`, `todo list`, and `todo done`. It is built for a single local user who wants a simpler personal workflow without external services or dependencies.

## Core Value

Managing personal to-dos from the terminal should be fast, simple, and reliable.

## Current State

- **Shipped version:** v1.0 on 2026-06-19
- **Delivered scope:** `todo add`, `todo list`, and `todo done` with deterministic project-local JSON persistence, stable numeric IDs, and exact CLI validation/help behavior
- **Runtime:** Node.js built-ins only

## Next Milestone Goals

- Editing existing todos
- Deleting or archiving todos
- Organization features such as tags, priorities, or projects
- Scheduling features such as due dates and recurrence

## Requirements

### Validated

- ✓ Clear CLI help and validation guidance for bare, unknown, and missing-argument command flows — Phase 1
- ✓ Automatic project-local empty-store bootstrap on `todo list` — Phase 1
- ✓ User can add a to-do item from the command line with stable numeric IDs and persisted timestamps — Phase 2
- ✓ User can list saved to-do items from the command line with visible ID and done status — Phase 2
- ✓ To-do items persist reliably in deterministic project-local `data/todos.json` storage across CLI runs — Phase 2
- ✓ User can mark a saved to-do item as done by stable ID with exact success and error behavior — Phase 3
- ✓ Saved data remains valid and loadable after normal successful `add` and `done` runs — Phase 3
- ✓ The CLI runs using only Node.js built-in modules — validated through all shipped phases

### Active

None — Phase 1 through Phase 3 delivered the full v1 scope.

### Out of Scope

- Edit and delete commands in v1 — keep the first release tightly scoped to the core flow.
- Multi-user sync or cloud storage — this is for local personal use only.
- External package dependencies — the project explicitly targets Node built-ins only.

## Context

This is a greenfield Node.js CLI project for personal use. The tool is motivated by wanting a simpler personal to-do flow directly in the terminal rather than using a heavier app or service. The expected v1 outcome is a reliable local CLI with add, list, and mark-done commands backed by JSON persistence.

## Constraints

- **Tech stack**: Node.js built-ins only — the project should avoid external dependencies.
- **Persistence**: Local `todos.json` file — all task data must be stored on disk in a simple local file.
- **Interface**: Command-line only — the product is intentionally a terminal workflow, not a GUI or web app.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Use a deterministic project-local `data/todos.json` file for storage | Keeps persistence simple, transparent, and consistent across CLI runs in this repository | ✓ Good |
| Use stable numeric item IDs for persisted todos and `todo done` | Allows users to reference tasks consistently even if list ordering changes | ✓ Good |
| Use only Node.js built-in modules | Keeps the tool dependency-free and easy to run locally | ✓ Good |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-06-19 after Phase 3 verification*
