const path = require('node:path');

const projectRoot = path.resolve(__dirname, '..');

function resolveTodosPath(baseDir = projectRoot) {
  return path.resolve(baseDir, 'data', 'todos.json');
}

module.exports = {
  resolveTodosPath,
  projectRoot
};
