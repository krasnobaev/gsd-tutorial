const fs = require('node:fs');
const path = require('node:path');
const { resolveTodosPath } = require('./storage-path');

function createEmptyStore() {
  return {
    nextId: 1,
    items: []
  };
}

function ensureTodoStore(options = {}) {
  const todosPath = resolveTodosPath(options.baseDir);
  const dataDir = path.dirname(todosPath);

  fs.mkdirSync(dataDir, { recursive: true });

  if (!fs.existsSync(todosPath)) {
    fs.writeFileSync(todosPath, `${JSON.stringify(createEmptyStore(), null, 2)}\n`, 'utf8');
  }

  const raw = fs.readFileSync(todosPath, 'utf8');
  const parsed = JSON.parse(raw);

  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !Number.isInteger(parsed.nextId) ||
    !Array.isArray(parsed.items)
  ) {
    throw new Error('Invalid todo store format in data/todos.json');
  }

  return {
    path: todosPath,
    data: parsed
  };
}

module.exports = {
  ensureTodoStore,
  createEmptyStore
};
