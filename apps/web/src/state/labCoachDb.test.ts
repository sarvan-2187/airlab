import { expect, it } from 'vitest';
import { COACH_STORE, upgradeStores } from './db';

it('adds only coachSessions on a v2 database and preserves both stores', () => {
  const stores = new Map([['runs',['old pendulum']], ['expRuns',['old vernier']]]);
  const db = {
    objectStoreNames: { contains: (name: string) => stores.has(name) },
    createObjectStore(name: string, options: IDBObjectStoreParameters) {
      expect(name).toBe(COACH_STORE);
      expect(options.keyPath).toBe('id');
      stores.set(name, []);
    },
  } as unknown as IDBDatabase;
  upgradeStores(db);
  upgradeStores(db);
  expect([...stores.values()]).toEqual([['old pendulum'],['old vernier'],[]]);
});
