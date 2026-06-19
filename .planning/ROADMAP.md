# Roadmap: Todo CLI

## Overview

This roadmap delivers a small, trustworthy local todo CLI in three phases: first establish a predictable command surface and automatic project-local storage bootstrap, then ship persistent add/list behavior with stable numeric IDs, and finally complete the loop with reliable `done` behavior and clear mutation errors. Each phase ends at observable CLI behavior that a single local user can verify from the terminal.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Command Surface & Storage Bootstrap** - The CLI responds predictably and initializes project-local storage automatically.
- [x] **Phase 2: Persistent Add/List Workflow** - Users can save and review todos with stable numeric IDs.
- [x] **Phase 3: Reliable Completion by Stable ID** - Users can finish tasks safely and get clear errors for invalid completion requests.

## Phase Details

### Phase 1: Command Surface & Storage Bootstrap
**Goal**: Users can run the todo CLI with a predictable command contract and automatic local storage bootstrap.
**Mode:** mvp
**Depends on**: Nothing (first phase)
**Requirements**: DATA-02, UX-01
**Success Criteria** (what must be TRUE):
  1. User receives clear usage guidance when they run an unknown command.
  2. User receives clear usage guidance when they omit required arguments for a supported command.
  3. User can run the CLI before any data file exists and have valid empty storage initialized automatically.
**Plans**: 2 plans
Plans:
- [x] 01-01-PLAN.md — Lock the help and validation contract with executable CLI smoke tests and routing.
- [x] 01-02-PLAN.md — Add deterministic storage bootstrap and empty-state `todo list` behavior.

### Phase 2: Persistent Add/List Workflow
**Goal**: Users can add and review personal todos from the terminal with stable numeric IDs in deterministic project-local storage.
**Mode:** mvp
**Depends on**: Phase 1
**Requirements**: CMD-01, CMD-02, DATA-01
**Success Criteria** (what must be TRUE):
  1. User can add a to-do item by running `todo add "<text>"`.
  2. User can run `todo list` and see saved items with visible stable numeric IDs and done status.
  3. User can stop and rerun the CLI and still see the same saved items in project-local `data/todos.json`.
  4. Existing items keep the same numeric IDs as new items are added later.
**Plans**: 2 plans
Plans:
- [x] 02-01-PLAN.md — Ship the first persisted `add` → later `list` MVP slice with stable IDs and timestamps.
- [x] 02-02-PLAN.md — Finish trim/reject/duplicate input rules and monotonic ID regression coverage.

### Phase 3: Reliable Completion by Stable ID
**Goal**: Users can complete saved todos by stable numeric ID without losing valid local data.
**Mode:** mvp
**Depends on**: Phase 2
**Requirements**: CMD-03, DATA-03, UX-02
**Success Criteria** (what must be TRUE):
  1. User can mark a saved to-do item done by running `todo done <id>`.
  2. A later `todo list` shows the correct item as done while preserving its original numeric ID.
  3. User receives a clear error when `todo done` is given a non-numeric or nonexistent ID.
  4. After normal `add` and `done` runs, saved data remains valid and loadable on later CLI runs.
**Plans**: 2 plans
Plans:
- [x] 03-01-PLAN.md — Ship the first end-to-end `todo done <id>` success slice and central safe-write persistence.
- [x] 03-02-PLAN.md — Finish exact `done` validation, rejection, and unchanged-storage regression coverage.

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Command Surface & Storage Bootstrap | 2/2 | Complete | 2026-06-19 |
| 2. Persistent Add/List Workflow | 2/2 | Complete | 2026-06-19 |
| 3. Reliable Completion by Stable ID | 2/2 | Complete | 2026-06-19 |
