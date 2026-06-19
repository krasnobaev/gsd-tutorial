const { renderHelp, renderCommandUsage } = require('./help');
const { addTodo, listTodos, completeTodo } = require('./todo-service');

function write(stream, text) {
  stream.write(text);
}

function showHelp(io) {
  write(io.stdout, renderHelp());
  return 0;
}

function showUnknownCommand(io, command) {
  write(io.stderr, `Unknown command: ${command}\n`);
  write(io.stderr, renderHelp());
  return 1;
}

function showMissingArgument(io, command, message) {
  write(io.stderr, `${message}\n`);
  write(io.stderr, renderCommandUsage(command));
  return 1;
}

function showEmptyList(io) {
  write(io.stdout, 'No todos yet. Use `todo add "<text>"` to add your first item.\n');
  return 0;
}

function showAddSuccess(io, todo) {
  write(io.stdout, `Added todo #${todo.id}: ${todo.title}\n`);
  return 0;
}

function showDoneSuccess(io, todo) {
  write(io.stdout, `Completed todo #${todo.id}: ${todo.title}\n`);
  return 0;
}

function showTodoList(io, todos) {
  const output = todos
    .map((todo) => `${todo.id}. [${todo.done ? 'x' : ' '}] ${todo.title}`)
    .join('\n');

  write(io.stdout, `${output}\n`);
  return 0;
}

function parseTodoId(rawId) {
  if (!/^[0-9]+$/.test(rawId)) {
    return null;
  }

  const id = Number.parseInt(rawId, 10);
  return id > 0 ? id : null;
}

function run(argv, io = process, options = {}) {
  const args = argv.slice(2);
  const [command, ...rest] = args;

  if (!command) {
    return showHelp(io);
  }

  if (command === 'help' || command === '--help') {
    return showHelp(io);
  }

  if (command === 'add') {
    if (!rest[0]) {
      return showMissingArgument(io, 'add', 'Missing required text for add.');
    }

    try {
      const todo = addTodo(rest[0], options);
      return showAddSuccess(io, todo);
    } catch (error) {
      if (error.code === 'INVALID_TODO_TITLE') {
        return showMissingArgument(io, 'add', error.message);
      }

      throw error;
    }
  }

  if (command === 'done') {
    if (!rest[0]) {
      return showMissingArgument(io, 'done', 'Missing required ID for done.');
    }

    if (rest.length > 1) {
      return showMissingArgument(io, 'done', 'Too many arguments for done.');
    }

    const id = parseTodoId(rest[0]);

    if (!id) {
      return showMissingArgument(io, 'done', 'Todo ID must be a positive integer.');
    }

    try {
      const todo = completeTodo(id, options);
      return showDoneSuccess(io, todo);
    } catch (error) {
      if (error.code === 'TODO_NOT_FOUND' || error.code === 'TODO_ALREADY_DONE') {
        write(io.stderr, `${error.message}\n`);
        return 1;
      }

      throw error;
    }
  }

  if (command === 'list') {
    const todos = listTodos(options);

    if (todos.length === 0) {
      return showEmptyList(io);
    }

    return showTodoList(io, todos);
  }

  return showUnknownCommand(io, command);
}

module.exports = {
  run
};
