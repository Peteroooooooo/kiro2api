import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import axios from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Config } from '../../src/model/config.js';
import { AccountPool } from '../../src/pool/account-pool.js';
import { AccountStore, emptyStats } from '../../src/pool/account-store.js';
import { parseImport } from '../../src/pool/import-credentials.js';
import { BUILDER_ID_PROFILE_ARN } from '../../src/pool/profiles.js';

const config = { region: 'us-east-1', apiKey: 'test' } as Config;
const credentials = {
  accessToken: 'access',
  expiresAt: '2099-01-01T00:00:00.000Z',
  refreshToken: 'refresh',
  clientId: 'client',
  clientSecret: 'secret',
};
const arn = 'arn:aws:codewhisperer:eu-central-1:123456789012:profile/test';
const usage = { usageBreakdownList: [{ currentUsage: 3, usageLimit: 100 }] };
const post = vi.fn(async (_url: string, _body: unknown) => ({
  status: 200,
  data: { ...usage, models: [{ modelId: 'auto' }] },
  headers: {},
}));
let store: AccountStore;
let dir: string;

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kiro-profile-'));
  store = new AccountStore(path.join(dir, 'accounts.json'));
  vi.spyOn(axios, 'create').mockReturnValue({ post } as unknown as ReturnType<typeof axios.create>);
  vi.spyOn(axios, 'post').mockResolvedValue({ status: 200, data: { profiles: [] } });
});

afterEach(() => {
  vi.restoreAllMocks();
  post.mockClear();
  fs.rmSync(dir, { recursive: true, force: true });
});

describe('pool profile resolution', () => {
  it('fills a missing profile before checking a new import and preserves the token', async () => {
    const pool = new AccountPool(config, store);
    const [account] = parseImport(JSON.stringify(credentials)).accounts;
    const result = await pool.addAccount(account);
    expect(result.verified).toBe(true);
    expect(post).toHaveBeenCalledTimes(2);
    for (const [, body] of post.mock.calls) {
      expect(body).toMatchObject({ profileArn: BUILDER_ID_PROFILE_ARN });
    }
    store.load();
    expect(store.get(result.id)?.credentials).toMatchObject({
      ...credentials,
      profileArn: BUILDER_ID_PROFILE_ARN,
      apiRegion: 'us-east-1',
    });
  });

  it('repairs an old import without a start URL once across concurrent calls', async () => {
    store.add({
      id: 'old',
      source: 'import',
      name: 'old',
      enabled: true,
      createdAt: new Date().toISOString(),
      credentials,
      stats: emptyStats(),
    });
    vi.mocked(axios.post).mockResolvedValue({ status: 200, data: { profiles: [{ arn }] } });
    const pool = new AccountPool(config, store);
    await Promise.all([pool.warmup(), pool.refreshAccount('old'), pool.acquireContext()]);
    expect(axios.post).toHaveBeenCalledTimes(1);
    expect((await pool.acquireContext()).credentials).toMatchObject({
      profileArn: arn,
      apiRegion: 'eu-central-1',
    });
    store.load();
    await new AccountPool(config, store).warmup();
    expect(axios.post).toHaveBeenCalledTimes(1);
    expect(post.mock.calls.every(([url]) => url.includes('eu-central-1'))).toBe(true);
  });

  it('discards an unverified candidate and tries discovery again on manual refresh', async () => {
    const pool = new AccountPool(config, store);
    post.mockRejectedValueOnce(new Error('quota unavailable'));
    const result = await pool.addAccount({ source: 'import', credentials });
    expect(result.verified).toBe(false);
    store.load();
    expect(store.get(result.id)?.credentials.profileArn).toBeUndefined();
    vi.mocked(axios.post).mockResolvedValue({ status: 200, data: { profiles: [{ arn }] } });
    await pool.refreshAccount(result.id);
    expect(store.get(result.id)?.credentials.profileArn).toBe(arn);
  });

  it('keeps an explicit profile and region even if quota verification fails', async () => {
    const pool = new AccountPool(config, store);
    post.mockRejectedValueOnce(new Error('private response'));
    const result = await pool.addAccount({
      source: 'import',
      credentials: { ...credentials, profileArn: arn, apiRegion: 'eu-central-1' },
    });
    expect(axios.post).not.toHaveBeenCalled();
    expect(result.verified).toBe(false);
    expect(result.error).not.toContain('private response');
    expect(store.get(result.id)?.credentials.profileArn).toBe(arn);
    expect(pool.list()[0].quotaCheckFailed).toBe(true);
    await pool.refreshAccount(result.id);
    expect(pool.list()[0].quotaCheckFailed).toBeFalsy();
  });

  it('does not assign a Builder ID profile to an organisation when lookup fails', async () => {
    const pool = new AccountPool(config, store);
    const result = await pool.addAccount({
      source: 'import',
      startUrl: 'https://org.awsapps.com/start',
      credentials,
    });
    expect(result.verified).toBe(false);
    expect(store.get(result.id)?.credentials.profileArn).toBeUndefined();
    expect(post).not.toHaveBeenCalled();
  });
});
