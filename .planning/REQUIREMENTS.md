# Requirements: Todo CLI

**Defined:** 2026-06-18
**Core Value:** Managing personal to-dos from the terminal should be fast, simple, and reliable.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Commands

- [x] **CMD-01**: User can add a to-do item by running `todo add "<text>"`.
- [x] **CMD-02**: User can list saved to-do items with visible stable numeric IDs and done status by running `todo list`.
- [x] **CMD-03**: User can mark a saved to-do item as done by stable numeric ID by running `todo done <id>`.

### Persistence

- [x] **DATA-01**: User's to-do items persist across CLI runs in a deterministic project-local `data/todos.json` file.
- [x] **DATA-02**: User can run the CLI before any data file exists and have the tool initialize valid empty storage automatically.
- [x] **DATA-03**: User's saved data remains valid if the CLI exits normally during add or done operations.

### Usability

- [x] **UX-01**: User receives clear usage guidance when they run an unknown command or omit required arguments.
- [x] **UX-02**: User receives a clear error when they provide a non-numeric or nonexistent ID to `todo done`.

## v2 Requirements

### Task Management

- **TASK-01**: User can edit an existing to-do item.
- **TASK-02**: User can delete or archive an existing to-do item.
- **TASK-03**: User can organize to-do items with tags, priorities, or projects.

### Scheduling

- **SCHED-01**: User can assign due dates to to-do items.
- **SCHED-02**: User can create recurring to-do items.

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Cloud sync or multi-user support | This project is intentionally single-user and local-only. |
| Interactive TUI or prompt-driven workflow | A simple subcommand CLI is sufficient for v1. |
| External package dependencies | The project explicitly targets Node built-ins only. |
| Edit/delete/archive in v1 | The first release is focused on proving the core add/list/done loop. |
| Tags, priorities, projects, due dates, recurrence in v1 | These widen scope beyond the small personal MVP. |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| CMD-01 | Phase 2 | Complete |
| CMD-02 | Phase 2 | Complete |
| CMD-03 | Phase 3 | Complete |
| DATA-01 | Phase 2 | Complete |
| DATA-02 | Phase 1 | Complete |
| DATA-03 | Phase 3 | Complete |
| UX-01 | Phase 1 | Complete |
| UX-02 | Phase 3 | Complete |

**Coverage:**
- v1 requirements: 8 total
- Mapped to phases: 8
- Unmapped: 0 ✓

---
*Requirements defined: 2026-06-18*
*Last updated: 2026-06-19 after Phase 3 verification*
