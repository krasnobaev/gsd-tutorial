<!-- GSD Configuration — managed by gsd-core installer -->
# Instructions for GSD

- Use the gsd-core skill when the user asks for GSD or uses a `gsd-*` command.
- Treat `/gsd-...` or `gsd-...` as command invocations and load the matching file from `.github/skills/gsd-*`.
- When a command says to spawn a subagent, prefer a matching custom agent from `.github/agents`.
- Do not apply GSD workflows unless the user explicitly asks for them.
- After completing any `gsd-*` command (or any deliverable it triggers: feature, bug fix, tests, docs, etc.), ALWAYS: (1) offer the user the next step by prompting via `ask_user`; repeat this feedback loop until the user explicitly indicates they are done.
<!-- /GSD Configuration -->

## Project Context

- Project: **Todo CLI**
- Type: personal local Node.js command-line tool
- Core value: managing personal to-dos from the terminal should be fast, simple, and reliable
- Constraints:
  - Node.js built-ins only
  - deterministic project-local storage at `data/todos.json`
  - stable numeric IDs for task completion
  - v1 scope is `todo add`, `todo list`, `todo done`, persistence reliability, and clear usage/errors

## Current Roadmap

1. **Phase 1: Command Surface & Storage Bootstrap** — predictable command contract and automatic local storage bootstrap
2. **Phase 2: Persistent Add/List Workflow** — add and review todos with stable numeric IDs
3. **Phase 3: Reliable Completion by Stable ID** — complete todos safely with clear invalid-ID errors
