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

test('add then list persists across runs', async () => {
  await withRepoDataLock(async () => {
    cleanupRepoData();

    try {
      const addResult = runCli(['add', 'buy milk']);
      const listResult = runCli(['list']);
      const store = readStore();

      assert.equal(addResult.status, 0);
      assert.equal(addResult.stderr, '');
      assert.equal(addResult.stdout, 'Added todo #1: buy milk\n');

      assert.equal(listResult.status, 0);
      assert.equal(listResult.stderr, '');
      assert.equal(listResult.stdout, '1. [ ] buy milk\n');

      assert.deepEqual(store, {
        nextId: 2,
        items: [
          {
            id: 1,
            title: 'buy milk',
            done: false,
            createdAt: store.items[0].createdAt,
            updatedAt: store.items[0].updatedAt
          }
        ]
      });
      assertIsoUtcString(store.items[0].createdAt);
      assert.equal(store.items[0].createdAt, store.items[0].updatedAt);
    } finally {
      cleanupRepoData();
    }
  });
});

test('trimmed add preserves internal spacing only', async () => {
  await withRepoDataLock(async () => {
    cleanupRepoData();

    try {
      const addResult = runCli(['add', '  buy   milk  ']);
      const listResult = runCli(['list']);
      const store = readStore();

      assert.equal(addResult.status, 0);
      assert.equal(addResult.stdout, 'Added todo #1: buy   milk\n');
      assert.equal(listResult.stdout, '1. [ ] buy   milk\n');
      assert.equal(store.items[0].title, 'buy   milk');
    } finally {
      cleanupRepoData();
    }
  });
});

test('empty-after-trim add prints usage and leaves storage unchanged', async () => {
  await withRepoDataLock(async () => {
    cleanupRepoData();

    try {
      runCli(['add', 'first item']);
      const before = fs.readFileSync(repoTodosPath, 'utf8');
      const result = runCli(['add', '   ']);
      const after = fs.readFileSync(repoTodosPath, 'utf8');

      assert.equal(result.status, 1);
      assert.equal(result.stdout, '');
      assert.equal(result.stderr, 'Todo text cannot be empty.\nUsage: todo add "<text>"\n');
      assert.equal(after, before);
    } finally {
      cleanupRepoData();
    }
  });
});

test('duplicate titles are allowed and keep monotonic IDs across runs', async () => {
  await withRepoDataLock(async () => {
    cleanupRepoData();

    try {
      const firstAdd = runCli(['add', 'buy milk']);
      const secondAdd = runCli(['add', 'buy milk']);
      const listResult = runCli(['list']);
      const store = readStore();

      assert.equal(firstAdd.status, 0);
      assert.equal(secondAdd.status, 0);
      assert.equal(firstAdd.stdout, 'Added todo #1: buy milk\n');
      assert.equal(secondAdd.stdout, 'Added todo #2: buy milk\n');
      assert.equal(listResult.stdout, '1. [ ] buy milk\n2. [ ] buy milk\n');

      assert.equal(store.nextId, 3);
      assert.deepEqual(
        store.items.map((item) => ({ id: item.id, title: item.title, done: item.done })),
        [
          { id: 1, title: 'buy milk', done: false },
          { id: 2, title: 'buy milk', done: false }
        ]
      );
    } finally {
      cleanupRepoData();
    }
  });
});

test('successful add still leaves valid JSON after safe-write centralization', async () => {
  await withRepoDataLock(async () => {
    cleanupRepoData();

    try {
      const addResult = runCli(['add', 'buy milk']);
      const rawStore = fs.readFileSync(repoTodosPath, 'utf8');
      const parsedStore = JSON.parse(rawStore);
      const listResult = runCli(['list']);

      assert.equal(addResult.status, 0);
      assert.equal(parsedStore.nextId, 2);
      assert.equal(parsedStore.items[0].title, 'buy milk');
      assert.equal(listResult.status, 0);
      assert.equal(listResult.stdout, '1. [ ] buy milk\n');
    } finally {
      cleanupRepoData();
    }
  });
});
