const { renderHelp, renderCommandUsage } = require('./help');
const { ensureTodoStore } = require('./storage-bootstrap');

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

function showNotImplemented(io, command) {
  write(io.stderr, `${command} is not implemented yet.\n`);
  write(io.stderr, 'Use `todo list` or `todo help` for now.\n');
  return 1;
}

function showEmptyList(io) {
  write(io.stdout, 'No todos yet. Use `todo add "<text>"` to add your first item.\n');
  return 0;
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

    return showNotImplemented(io, 'add');
  }

  if (command === 'done') {
    if (!rest[0]) {
      return showMissingArgument(io, 'done', 'Missing required ID for done.');
    }

    return showNotImplemented(io, 'done');
  }

  if (command === 'list') {
    const store = ensureTodoStore(options);

    if (store.data.items.length === 0) {
      return showEmptyList(io);
    }

    return 0;
  }

  return showUnknownCommand(io, command);
}

module.exports = {
  run
};
