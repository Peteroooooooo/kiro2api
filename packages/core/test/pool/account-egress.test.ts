import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { AxiosInstance } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DIRECT_EGRESS,
  EGRESS_DOWN_MS,
  egressHttp,
  egressUsable,
  registerEgress,
  removeEgressOutlet,
  resetEgress,
  setEgressOutlet,
  setEgressReady,
  socksAgent,
} from '../../src/kiro/egress.js';
import type { KiroCredentials } from '../../src/kiro/model/credentials.js';
import { RetryExecutor } from '../../src/kiro/retry-executor.js';
import { SingleTokenManager } from '../../src/kiro/token-manager.js';
import type { Config } from '../../src/model/config.js';
import { AccountPool } from '../../src/pool/account-pool.js';
import { AccountStore, emptyStats, type StoredAccount } from '../../src/pool/account-store.js';
import { makeRequest } from '../helpers/retry-executor-stubs.js';

const config = {
  host: '127.0.0.1',
  port: 8080,
  region: 'us-east-1',
  apiKey: 'test',
  countTokensAuthType: 'x-api-key',
  extractThinking: true,
  autoCaptureProfile: false,
  loginLicense: 'pro',
  loginTimeoutMs: 300_000,
} as Config;

function credentials(id: string): KiroCredentials {
  return {
    accessToken: `token-${id}`,
    refreshToken: `refresh-${id}`,
    expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
    clientId: 'cid',
    clientSecret: 'secret',
    profileArn: 'arn-test',
    region: 'us-east-1',
  };
}

function account(id: string, over: Partial<StoredAccount> = {}): StoredAccount {
  return {
    id,
    name: id,
    enabled: true,
    // Fixed, increasing creation times so the balance order is deterministic.
    createdAt: new Date(
      Date.UTC(2026, 0, 1) + Number.parseInt(id.slice(1) || '0', 10) * 1000,
    ).toISOString(),
    source: 'import',
    credentials: credentials(id),
    stats: emptyStats(),
    ...over,
  };
}

let dir: string;
let file: string;

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kiro2api-egress-'));
  file = path.join(dir, 'accounts.json');
  vi.spyOn(SingleTokenManager.prototype, 'getUsageLimits').mockRejectedValue(
    new Error('no upstream in tests'),
  );
  vi.spyOn(SingleTokenManager.prototype, 'listAvailableModels').mockRejectedValue(
    new Error('no upstream in tests'),
  );
  setEgressOutlet('sgnew', socksAgent('socks5h://127.0.0.1:1081', 10));
  setEgressOutlet('sg', socksAgent('socks5h://127.0.0.1:1082', 10));
});

afterEach(() => {
  vi.restoreAllMocks();
  resetEgress();
  fs.rmSync(dir, { recursive: true, force: true });
});

function makePool(accounts: StoredAccount[]): { pool: AccountPool; store: AccountStore } {
  fs.writeFileSync(file, JSON.stringify({ version: 1, accounts }));
  const store = new AccountStore(file);
  store.load();
  return { pool: new AccountPool(config, store), store };
}

describe('egress agents', () => {
  it('direct uses the default agent; a proxied egress gets its SOCKS agent and no env proxy', () => {
    expect(egressHttp(undefined)).toEqual({});
    expect(egressHttp(DIRECT_EGRESS)).toEqual({});
    const http = egressHttp('sgnew');
    expect(http.httpsAgent).toBeDefined();
    expect(http.proxy).toBe(false);
    expect(egressHttp('sgnew').httpsAgent).toBe(http.httpsAgent);
    expect(() => egressHttp('gone')).toThrow(/not configured/);
  });

  it('an egress whose xray is not up yet is known but not usable', () => {
    registerEgress('late');
    expect(egressUsable('late')).toBe(false);
    expect(() => egressHttp('late')).toThrow(/not started/);
    setEgressOutlet('late', socksAgent('socks5h://127.0.0.1:1090', 10));
    expect(egressUsable('late')).toBe(true);
    setEgressReady('late', false);
    expect(egressUsable('late')).toBe(false);
  });
});

describe('AccountPool egress split', () => {
  it('balances 19 enabled accounts 7 / 6 / 6 and leaves disabled ones alone', () => {
    const accounts = Array.from({ length: 19 }, (_, i) => account(`a${i + 1}`));
    accounts.push(account('a99', { enabled: false }));
    const { pool, store } = makePool(accounts);

    const r = pool.balanceEgress();
    expect(r.counts).toEqual({ direct: 7, sgnew: 6, sg: 6 });
    expect(r.moved).toBe(12);
    expect(store.get('a99')?.egress).toBeUndefined();

    const overview = Object.fromEntries(pool.egressOverview().map((e) => [e.id, e.enabled]));
    expect(overview).toEqual({ direct: 7, sgnew: 6, sg: 6 });

    // Persisted, and a second run moves nothing.
    const saved = JSON.parse(fs.readFileSync(file, 'utf8')) as { accounts: StoredAccount[] };
    expect(saved.accounts.filter((a) => a.egress === 'sg')).toHaveLength(6);
    expect(pool.balanceEgress().moved).toBe(0);
  });

  it('moves as few accounts as possible from an uneven split', () => {
    const accounts = [
      ...Array.from({ length: 4 }, (_, i) => account(`a${i + 1}`, { egress: 'sgnew' })),
      account('a5', { egress: 'direct' }),
      account('a6', { egress: 'sg' }),
    ];
    const { pool } = makePool(accounts);
    const r = pool.balanceEgress();
    expect(r.counts).toEqual({ direct: 2, sgnew: 2, sg: 2 });
    expect(r.moved).toBe(2);
  });

  it('gives a new account the least used egress and validates admin changes', async () => {
    const { pool } = makePool([
      account('a1', { egress: 'direct' }),
      account('a2', { egress: 'sgnew' }),
    ]);
    vi.spyOn(SingleTokenManager.prototype, 'acquireContext').mockResolvedValue({
      credentials: credentials('new'),
      token: 'token-new',
    });
    const { id } = await pool.addAccount({ source: 'import', credentials: credentials('new') });
    expect(pool.list().find((a) => a.id === id)?.egress).toBe('sg');

    expect(pool.update('a1', { egress: 'sg' })).toBe(true);
    expect(pool.list().find((a) => a.id === 'a1')?.egress).toBe('sg');
    expect(() => pool.update('a1', { egress: 'nope' })).toThrow(/unknown egress/);
  });

  it('removing an egress spreads its enabled accounts over the rest', () => {
    const { pool, store } = makePool([
      account('a1', { egress: 'direct' }),
      account('a2', { egress: 'sgnew' }),
      account('a3', { egress: 'sg' }),
      account('a4', { egress: 'sg' }),
      account('a5', { egress: 'sg' }),
      account('a6', { egress: 'sg', enabled: false }),
    ]);
    removeEgressOutlet('sg');
    expect(pool.releaseEgress('sg')).toBe(3);
    const counts = Object.fromEntries(pool.egressOverview().map((e) => [e.id, e.enabled]));
    expect(counts).toEqual({ direct: 3, sgnew: 2 });
    // The disabled one gets an egress when it is enabled again.
    expect(store.get('a6')?.egress).toBeUndefined();
  });

  it('an account whose egress was removed from the configuration is not picked', async () => {
    const { pool } = makePool([account('a1', { egress: 'old' }), account('a2')]);
    for (let i = 0; i < 3; i++) {
      expect((await pool.acquireContext({ affinityKey: `c${i}` })).accountId).toBe('a2');
    }
  });
});

describe('RetryExecutor through an egress', () => {
  it('sends with the egress agent; a failed egress moves the request to a direct account', async () => {
    const { pool } = makePool([
      account('a1', { egress: 'sgnew' }),
      account('a2', { egress: 'sgnew' }),
      account('a3', { egress: 'direct' }),
    ]);
    const sgnewAgent = egressHttp('sgnew').httpsAgent;
    const post = vi
      .fn()
      .mockRejectedValueOnce(Object.assign(new Error('socks connect ECONNREFUSED'), {}))
      .mockResolvedValue({ status: 200, data: 'ok', headers: {}, statusText: 'OK', config: {} });
    const executor = new RetryExecutor(pool, { post } as unknown as AxiosInstance);

    const res = await executor.execute(makeRequest());
    expect(res.status).toBe(200);
    expect(post).toHaveBeenCalledTimes(2);
    expect(post.mock.calls[0]?.[2]?.httpsAgent).toBe(sgnewAgent);
    // Second attempt skipped a2 (same egress, now down) and went direct: no SOCKS agent.
    expect(post.mock.calls[1]?.[2]?.httpsAgent).toBeUndefined();

    expect(egressUsable('sgnew')).toBe(false);
    expect(egressUsable('sgnew', Date.now() + EGRESS_DOWN_MS + 1)).toBe(true);
    const views = Object.fromEntries(pool.list().map((a) => [a.id, a]));
    expect(views.a1?.egressDownUntil).toBeDefined();
    expect(views.a2?.egressDownUntil).toBeDefined();
    expect(views.a3?.egressDownUntil).toBeUndefined();
    expect(views.a1?.stats.lastError).toMatch(/egress sgnew/);
    expect(views.a3?.stats.requests).toBe(1);
  });

  it('a client cancel does not count against the egress', async () => {
    const { pool } = makePool([account('a1', { egress: 'sgnew' }), account('a2')]);
    const { CanceledError } = await import('axios');
    const post = vi.fn().mockRejectedValue(new CanceledError('canceled'));
    const executor = new RetryExecutor(pool, { post } as unknown as AxiosInstance);
    await expect(executor.execute(makeRequest())).rejects.toBeDefined();
    expect(post).toHaveBeenCalledTimes(1);
    expect(egressUsable('sgnew')).toBe(true);
  });
});
