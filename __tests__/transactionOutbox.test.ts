/**
 * The queue that keeps new transactions until the server has them.
 * Uses the real CustomFetch, React Query and stores; only native modules and fetch are faked.
 */
const mockDisk: Record<string, string> = {};
const mockKeychain: Record<string, string> = {};
jest.mock('react-native-get-random-values', () => {});
jest.mock('react-native-mmkv', () => ({
  createMMKV: () => ({
    getString: (k: string) => mockDisk[k],
    set: (k: string, v: string) => { mockDisk[k] = v; },
    remove: (k: string) => delete mockDisk[k],
  }),
  deleteMMKV: jest.fn(),
}));
jest.mock('../src/ExpenseTracker/utilities/SecureStorage', () => ({
  __esModule: true,
  default: {
    getItem: async (k: string) => mockKeychain[k] ?? null,
    setItem: async (k: string, v: string) => { mockKeychain[k] = v; },
    removeItem: async (k: string) => { delete mockKeychain[k]; },
  },
}));
jest.mock('@react-native-community/netinfo', () => ({
  __esModule: true,
  default: { addEventListener: () => () => {} },
}));

const res = (status: number, body: any = {}) => ({
  status, ok: status < 300, json: async () => (status < 300 ? body : { statusCode: status, ...body }),
});
const tx = (title: string) => ({
  title, amount: 5, type: 'expense', accountId: 'a', categoryId: 'c', transactionTime: '2026-01-01T00:00:00.000Z',
}) as any;

// The server's answer to POST /transaction. Each test sets it.
let answer: (body: any) => any;
const posts: any[] = [];
const saved = () => JSON.parse(mockDisk.PENDING_TRANSACTIONS ?? '[]');

// Loads the app modules from scratch, like launching the app. Storage is kept between launches.
const launch = async (userId = 'u1') => {
  jest.resetModules();
  const outbox = require('../src/ExpenseTracker/networking/transactionOutbox');
  const { useExpenseStore } = require('../src/ExpenseTracker/context/useTransactionStore');
  const { TokenManager } = require('../src/ExpenseTracker/networking/config/TokenManager');
  const { onlineManager } = require('@tanstack/react-query');
  const login = async (id: string) => {
    await TokenManager.setTokens('access', 'refresh');
    useExpenseStore.setState({ user: { id } });
  };
  await login(userId);
  return { ...outbox, useExpenseStore, onlineManager, login };
};

beforeEach(() => {
  delete mockDisk.PENDING_TRANSACTIONS;
  posts.length = 0;
  answer = () => res(201);
  jest.spyOn(console, 'log').mockImplementation(() => {});
  let seed = 0;
  (globalThis as any).crypto = {
    getRandomValues: (a: Uint8Array) => a.map((_, i) => { a[i] = (seed = (seed * 31 + 17 + i + Math.random() * 256) & 255); return a[i]; }) && a,
  };
  (globalThis as any).fetch = jest.fn(async (url: string, options: any) => {
    if (url.includes('refresh-token')) { return res(401); }
    const body = JSON.parse(options.body);
    posts.push(body);
    return answer(body);
  });
});

test('online: sent with a UUID id and not left in the queue', async () => {
  const app = await launch();
  expect(await app.submitTransaction(tx('Coffee'))).toBe('sent');
  expect(posts[0]).toMatchObject({ title: 'Coffee', amount: 5 });
  expect(posts[0].id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  expect(saved()).toEqual([]);
});

test('offline: saved, survives a restart, then sent once in order', async () => {
  let app = await launch();
  app.onlineManager.setOnline(false);
  expect(await app.submitTransaction(tx('One'))).toBe('queued');
  expect(await app.submitTransaction(tx('Two'))).toBe('queued');
  expect(posts).toHaveLength(0);
  const ids = saved().map((item: any) => item.id);

  app = await launch();
  await Promise.all([app.syncOutbox(), app.syncOutbox()]);
  expect(posts.map(p => p.title)).toEqual(['One', 'Two']);
  expect(posts.map(p => p.id)).toEqual(ids);
  expect(saved()).toEqual([]);
});

test('lost response: retried with the same id, and 409 counts as added', async () => {
  const app = await launch();
  answer = () => { throw new TypeError('Network request failed'); };
  expect(await app.submitTransaction(tx('Lunch'))).toBe('queued');
  answer = () => res(409, { message: 'Already exists' });
  await app.syncOutbox();
  expect(posts).toHaveLength(2);
  expect(posts[1].id).toBe(posts[0].id);
  expect(saved()).toEqual([]);
});

test('saved before it is sent, and a sync meanwhile does not send it twice', async () => {
  const app = await launch();
  let savedDuringRequest: any[] = [];
  answer = async () => { savedDuringRequest = saved(); await app.syncOutbox(); return res(201); };
  await app.submitTransaction(tx('Taxi'));
  expect(savedDuringRequest).toHaveLength(1);
  expect(posts).toHaveLength(1);
});

test('refused by the server: form gets the error; a queued one is kept, marked and not resent', async () => {
  const app = await launch();
  answer = () => res(400, { message: ['Category not found'] });
  await expect(app.submitTransaction(tx('Bad'))).rejects.toMatchObject({ statusCode: 400 });
  expect(saved()).toEqual([]);

  app.onlineManager.setOnline(false);
  await app.submitTransaction(tx('Bad later'));
  app.onlineManager.setOnline(true);
  await app.syncOutbox();
  await app.syncOutbox();
  expect(posts).toHaveLength(2);
  expect(saved()[0].error).toBe('Category not found');
  await app.discardPendingTransaction(saved()[0].id);
  expect(saved()).toEqual([]);
});

test('server error keeps it queued without blocking the others', async () => {
  const app = await launch();
  app.onlineManager.setOnline(false);
  await app.submitTransaction(tx('Fails'));
  await app.submitTransaction(tx('Works'));
  app.onlineManager.setOnline(true);
  answer = body => res(body.title === 'Fails' ? 500 : 201);
  await app.syncOutbox();
  expect(saved().map((item: any) => item.data.title)).toEqual(['Fails']);
});

test('expired session: kept through logout, hidden from other users, sent when the owner returns', async () => {
  const app = await launch('u1');
  app.onlineManager.setOnline(false);
  await app.submitTransaction(tx('Rent'));
  app.onlineManager.setOnline(true);

  answer = () => res(401);
  await app.syncOutbox();
  await new Promise<void>(resolve => setTimeout(() => resolve(), 20)); // logout runs in the background
  expect(app.useExpenseStore.getState().user).toBeNull();
  expect(saved()).toHaveLength(1);

  answer = () => res(201);
  posts.length = 0;
  await app.login('u2');
  await app.syncOutbox();
  expect(posts).toHaveLength(0);

  await app.login('u1');
  await app.syncOutbox();
  expect(posts.map(p => p.title)).toEqual(['Rent']);
  expect(saved()).toEqual([]);
});

test('clear all: deletes only this user\'s transactions, and keeps one being sent', async () => {
  let app = await launch('u1');
  app.onlineManager.setOnline(false);
  await app.submitTransaction(tx('A'));
  await app.submitTransaction(tx('B'));
  await app.login('u2');
  await app.submitTransaction(tx('C'));
  await app.login('u1');

  let finish: (value: any) => void = () => {};
  answer = () => new Promise(resolve => { finish = resolve; });
  app.onlineManager.setOnline(true);
  const sync = app.syncOutbox();
  expect(app.useOutboxStore.getState().isSyncing).toBe(true);
  await new Promise<void>(resolve => setTimeout(() => resolve(), 20));
  expect(posts.map(p => p.title)).toEqual(['A']);

  await app.clearPendingTransactions();
  expect(saved().map((item: any) => item.data.title)).toEqual(['A', 'C']);

  finish(res(201));
  await sync;
  expect(app.useOutboxStore.getState().isSyncing).toBe(false);
  expect(posts.map(p => p.title)).toEqual(['A']); // B was cleared, so it is never sent
  expect(saved().map((item: any) => item.data.title)).toEqual(['C']);
});
