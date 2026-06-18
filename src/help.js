const HELP_TEXT = `Usage: todo <command>

Commands:
  add  Add a new todo item.
       Example: todo add "buy milk"
  list  List saved todo items.
        Example: todo list
  done  Mark a todo item as done by ID.
        Example: todo done 1
  help  Show help for the todo CLI.
        Example: todo help

Data file: data/todos.json
`;

const COMMAND_USAGE = {
  add: 'Usage: todo add "<text>"\n',
  done: 'Usage: todo done <id>\n'
};

function renderHelp() {
  return HELP_TEXT;
}

function renderCommandUsage(command) {
  return COMMAND_USAGE[command] || '';
}

module.exports = {
  renderHelp,
  renderCommandUsage
};
