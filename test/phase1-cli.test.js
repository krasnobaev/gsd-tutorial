const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const test = require('node:test');
const { setTimeout: delay } = require('node:timers/promises');

const { run } = require('../src/cli');
const { resolveTodosPath } = require('../src/storage-path');

const repoRoot = path.resolve(__dirname, '..');
const binPath = path.join(repoRoot, 'bin', 'todo.js');
const repoDataDir = path.join(repoRoot, 'data');
const repoTodosPath = path.join(repoDataDir, 'todos.json');
const repoDataLockPath = path.join(repoRoot, '.repo-data-test.lock');

const expectedHelp = `Usage: todo <command>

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

function runCli(args) {
  return spawnSync(process.execPath, [binPath, ...args], {
    cwd: repoRoot,
    encoding: 'utf8'
  });
}

function createBufferIo() {
  let stdout = '';
  let stderr = '';

  return {
    io: {
      stdout: {
        write(chunk) {
          stdout += chunk;
        }
      },
      stderr: {
        write(chunk) {
          stderr += chunk;
        }
      }
    },
    read() {
      return { stdout, stderr };
    }
  };
}

function makeTempBaseDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'todo-cli-phase1-'));
}

function cleanupTempBaseDir(baseDir) {
  fs.rmSync(baseDir, { recursive: true, force: true });
}

function cleanupRepoData() {
  fs.rmSync(repoDataDir, { recursive: true, force: true });
}

async function withRepoDataLock(fn) {
  let lockHandle;

  while (!lockHandle) {
    try {
      lockHandle = fs.openSync(repoDataLockPath, 'wx');
    } catch (error) {
      if (error.code !== 'EEXIST') {
        throw error;
      }

      await delay(10);
    }
  }

  try {
    return await fn();
  } finally {
    fs.closeSync(lockHandle);
    fs.rmSync(repoDataLockPath, { force: true });
  }
}

test('help: bare todo prints the full help screen and exits 0', () => {
  const result = runCli([]);

  assert.equal(result.status, 0);
  assert.equal(result.stdout, expectedHelp);
  assert.equal(result.stderr, '');
});

test('help: todo help and todo --help match the same full help output', () => {
  const helpResult = runCli(['help']);
  const dashHelpResult = runCli(['--help']);

  assert.equal(helpResult.status, 0);
  assert.equal(dashHelpResult.status, 0);
  assert.equal(helpResult.stdout, expectedHelp);
  assert.equal(dashHelpResult.stdout, expectedHelp);
  assert.equal(helpResult.stderr, '');
  assert.equal(dashHelpResult.stderr, '');
});

test('unknown: unknown commands print a one-line error plus full help and exit 1', async () => {
  await withRepoDataLock(async () => {
    cleanupRepoData();
    const result = runCli(['nope']);

    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, `Unknown command: nope\n${expectedHelp}`);
    assert.equal(fs.existsSync(repoTodosPath), false);
  });
});

test('missing: todo add without text prints command-specific usage only and exits 1', async () => {
  await withRepoDataLock(async () => {
    cleanupRepoData();
    const result = runCli(['add']);

    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Missing required text for add.\nUsage: todo add "<text>"\n');
    assert.equal(fs.existsSync(repoTodosPath), false);
  });
});

test('missing: todo done without an ID prints command-specific usage only and exits 1', async () => {
  await withRepoDataLock(async () => {
    cleanupRepoData();
    const result = runCli(['done']);

    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Missing required ID for done.\nUsage: todo done <id>\n');
    assert.equal(fs.existsSync(repoTodosPath), false);
  });
});

test('bootstrap: direct list run can bootstrap a temp workspace without touching repo data', async () => {
  await withRepoDataLock(async () => {
    const baseDir = makeTempBaseDir();
    const buffer = createBufferIo();

    try {
      cleanupRepoData();
      const exitCode = run(['node', 'todo', 'list'], buffer.io, { baseDir });
      const tempTodosPath = resolveTodosPath(baseDir);

      assert.equal(exitCode, 0);
      assert.deepEqual(buffer.read(), {
        stdout: 'No todos yet. Use `todo add "<text>"` to add your first item.\n',
        stderr: ''
      });
      assert.equal(fs.existsSync(tempTodosPath), true);
      assert.deepEqual(
        JSON.parse(fs.readFileSync(tempTodosPath, 'utf8')),
        { nextId: 1, items: [] }
      );
      assert.equal(fs.existsSync(repoTodosPath), false);
    } finally {
      cleanupTempBaseDir(baseDir);
    }
  });
});

test('empty list: real entrypoint list bootstraps repo-local storage silently and exits 0', async () => {
  await withRepoDataLock(async () => {
    cleanupRepoData();

    try {
      const result = runCli(['list']);

      assert.equal(result.status, 0);
      assert.equal(result.stderr, '');
      assert.equal(result.stdout, 'No todos yet. Use `todo add "<text>"` to add your first item.\n');
      assert.equal(fs.existsSync(repoTodosPath), true);
      assert.deepEqual(
        JSON.parse(fs.readFileSync(repoTodosPath, 'utf8')),
        { nextId: 1, items: [] }
      );
    } finally {
      cleanupRepoData();
    }
  });
});

test('no bootstrap: invalid branches do not create storage', () => {
  const baseDir = makeTempBaseDir();
  const buffer = createBufferIo();

  try {
    const exitCode = run(['node', 'todo', 'done'], buffer.io, { baseDir });
    const tempTodosPath = resolveTodosPath(baseDir);

    assert.equal(exitCode, 1);
    assert.equal(buffer.read().stderr, 'Missing required ID for done.\nUsage: todo done <id>\n');
    assert.equal(fs.existsSync(tempTodosPath), false);
  } finally {
    cleanupTempBaseDir(baseDir);
  }
});
