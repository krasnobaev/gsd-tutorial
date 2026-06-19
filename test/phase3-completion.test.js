const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const test = require('node:test');
const { setTimeout: delay } = require('node:timers/promises');

const repoRoot = path.resolve(__dirname, '..');
const binPath = path.join(repoRoot, 'bin', 'todo.js');
const repoDataDir = path.join(repoRoot, 'data');
const repoTodosPath = path.join(repoDataDir, 'todos.json');
const repoDataLockPath = path.join(repoRoot, '.repo-data-test.lock');

function runCli(args) {
  return spawnSync(process.execPath, [binPath, ...args], {
    cwd: repoRoot,
    encoding: 'utf8'
  });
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

function readStore() {
  return JSON.parse(fs.readFileSync(repoTodosPath, 'utf8'));
}

function assertIsoUtcString(value) {
  assert.match(value, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
}

test('done success: completing an existing todo persists done state and updates timestamps', async () => {
  await withRepoDataLock(async () => {
    cleanupRepoData();

    try {
      const addResult = runCli(['add', 'buy milk']);
      const before = readStore();

      await delay(10);

      const doneResult = runCli(['done', '1']);
      const listResult = runCli(['list']);
      const after = readStore();

      assert.equal(addResult.status, 0);
      assert.equal(doneResult.status, 0);
      assert.equal(doneResult.stdout, 'Completed todo #1: buy milk\n');
      assert.equal(doneResult.stderr, '');
      assert.equal(listResult.status, 0);
      assert.equal(listResult.stdout, '1. [x] buy milk\n');

      assert.equal(after.nextId, 2);
      assert.equal(after.items[0].id, 1);
      assert.equal(after.items[0].title, 'buy milk');
      assert.equal(after.items[0].done, true);
      assert.equal(after.items[0].createdAt, before.items[0].createdAt);
      assert.notEqual(after.items[0].updatedAt, before.items[0].updatedAt);
      assertIsoUtcString(after.items[0].createdAt);
      assertIsoUtcString(after.items[0].updatedAt);
    } finally {
      cleanupRepoData();
    }
  });
});

test('done validation: invalid ids and extra args print exact usage guidance', async () => {
  await withRepoDataLock(async () => {
    cleanupRepoData();

    try {
      const cases = [
        {
          args: ['done', 'abc'],
          stderr: 'Todo ID must be a positive integer.\nUsage: todo done <id>\n'
        },
        {
          args: ['done', '0'],
          stderr: 'Todo ID must be a positive integer.\nUsage: todo done <id>\n'
        },
        {
          args: ['done', '-3'],
          stderr: 'Todo ID must be a positive integer.\nUsage: todo done <id>\n'
        },
        {
          args: ['done', '1abc'],
          stderr: 'Todo ID must be a positive integer.\nUsage: todo done <id>\n'
        },
        {
          args: ['done', '1.5'],
          stderr: 'Todo ID must be a positive integer.\nUsage: todo done <id>\n'
        },
        {
          args: ['done', '1', 'extra'],
          stderr: 'Too many arguments for done.\nUsage: todo done <id>\n'
        }
      ];

      for (const entry of cases) {
        const result = runCli(entry.args);

        assert.equal(result.status, 1);
        assert.equal(result.stdout, '');
        assert.equal(result.stderr, entry.stderr);
      }

      assert.equal(fs.existsSync(repoTodosPath), false);
    } finally {
      cleanupRepoData();
    }
  });
});

test('leading zero: done 01 targets todo 1', async () => {
  await withRepoDataLock(async () => {
    cleanupRepoData();

    try {
      runCli(['add', 'buy milk']);
      await delay(10);

      const doneResult = runCli(['done', '01']);
      const listResult = runCli(['list']);
      const store = readStore();

      assert.equal(doneResult.status, 0);
      assert.equal(doneResult.stdout, 'Completed todo #1: buy milk\n');
      assert.equal(listResult.stdout, '1. [x] buy milk\n');
      assert.equal(store.items[0].id, 1);
      assert.equal(store.items[0].done, true);
    } finally {
      cleanupRepoData();
    }
  });
});

test('not found: numeric missing id prints a targeted error with no usage', async () => {
  await withRepoDataLock(async () => {
    cleanupRepoData();

    try {
      runCli(['add', 'buy milk']);
      const before = fs.readFileSync(repoTodosPath, 'utf8');
      const result = runCli(['done', '999']);
      const after = fs.readFileSync(repoTodosPath, 'utf8');

      assert.equal(result.status, 1);
      assert.equal(result.stdout, '');
      assert.equal(result.stderr, 'Todo #999 not found.\n');
      assert.equal(after, before);
    } finally {
      cleanupRepoData();
    }
  });
});

test('already done: second completion is rejected and leaves storage unchanged', async () => {
  await withRepoDataLock(async () => {
    cleanupRepoData();

    try {
      runCli(['add', 'buy milk']);
      await delay(10);
      runCli(['done', '1']);

      const before = fs.readFileSync(repoTodosPath, 'utf8');
      const result = runCli(['done', '1']);
      const after = fs.readFileSync(repoTodosPath, 'utf8');

      assert.equal(result.status, 1);
      assert.equal(result.stdout, '');
      assert.equal(result.stderr, 'Todo #1 is already done.\n');
      assert.equal(after, before);
    } finally {
      cleanupRepoData();
    }
  });
});
