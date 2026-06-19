const { loadTodoStore, saveTodoStore } = require('./todo-store');

function createValidationError(message) {
  const error = new Error(message);
  error.code = 'INVALID_TODO_TITLE';
  return error;
}

function addTodo(rawTitle, options = {}) {
  const title = rawTitle.trim();

  if (!title) {
    throw createValidationError('Todo text cannot be empty.');
  }

  const { document } = loadTodoStore(options);
  const timestamp = new Date().toISOString();
  const todo = {
    id: document.nextId,
    title,
    done: false,
    createdAt: timestamp,
    updatedAt: timestamp
  };

  document.items.push(todo);
  document.nextId += 1;
  saveTodoStore(document, options);

  return todo;
}

function listTodos(options = {}) {
  const { document } = loadTodoStore(options);
  return [...document.items].sort((left, right) => left.id - right.id);
}

module.exports = {
  addTodo,
  listTodos
};
