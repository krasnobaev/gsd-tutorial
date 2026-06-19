const fs = require('node:fs');
const { ensureTodoStore } = require('./storage-bootstrap');
const { resolveTodosPath } = require('./storage-path');

function assertValidItem(item) {
  if (
    typeof item !== 'object' ||
    item === null ||
    !Number.isInteger(item.id) ||
    typeof item.title !== 'string' ||
    typeof item.done !== 'boolean' ||
    typeof item.createdAt !== 'string' ||
    typeof item.updatedAt !== 'string'
  ) {
    throw new Error('Invalid todo item in data/todos.json');
  }
}

function assertValidDocument(document) {
  if (
    typeof document !== 'object' ||
    document === null ||
    !Number.isInteger(document.nextId) ||
    !Array.isArray(document.items)
  ) {
    throw new Error('Invalid todo store format in data/todos.json');
  }

  for (const item of document.items) {
    assertValidItem(item);
  }
}

function loadTodoStore(options = {}) {
  const store = ensureTodoStore(options);
  assertValidDocument(store.data);
  return {
    path: store.path,
    document: store.data
  };
}

function saveTodoStore(document, options = {}) {
  assertValidDocument(document);
  const todosPath = resolveTodosPath(options.baseDir);
  const tempPath = `${todosPath}.${process.pid}.${Date.now()}.tmp`;
  const payload = `${JSON.stringify(document, null, 2)}\n`;

  try {
    fs.writeFileSync(tempPath, payload, { encoding: 'utf8', flush: true });
    fs.renameSync(tempPath, todosPath);
  } catch (error) {
    fs.rmSync(tempPath, { force: true });
    throw error;
  }
}

module.exports = {
  loadTodoStore,
  saveTodoStore
};
