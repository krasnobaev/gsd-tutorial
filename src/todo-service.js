const { loadTodoStore, saveTodoStore } = require('./todo-store');

function createValidationError(message) {
  const error = new Error(message);
  error.code = 'INVALID_TODO_TITLE';
  return error;
}

function createTodoError(code, message) {
  const error = new Error(message);
  error.code = code;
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

function completeTodo(id, options = {}) {
  const { document } = loadTodoStore(options);
  const todo = document.items.find((item) => item.id === id);

  if (!todo) {
    throw createTodoError('TODO_NOT_FOUND', `Todo #${id} not found.`);
  }

  if (todo.done) {
    throw createTodoError('TODO_ALREADY_DONE', `Todo #${id} is already done.`);
  }

  todo.done = true;
  todo.updatedAt = new Date().toISOString();
  saveTodoStore(document, options);

  return todo;
}

module.exports = {
  addTodo,
  listTodos,
  completeTodo
};
