import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { webcrypto } from 'node:crypto';
import { createUnsubscribeToken, emailFromUnsubscribeToken, unsubscribeHeaders, unsubscribeUrls } from '../../supabase/functions/_shared/unsubscribe';

describe('campaign unsubscribe links', () => {
  beforeAll(() => vi.stubGlobal('crypto', webcrypto));
  afterAll(() => vi.unstubAllGlobals());

  it('signs the normalized email and rejects a changed or wrongly signed token', async () => {
    const secret = 'test-only-signing-secret';
    const token = await createUnsubscribeToken(' Person@Example.com ', secret);
    expect(await emailFromUnsubscribeToken(token, secret)).toBe('person@example.com');
    expect(await emailFromUnsubscribeToken(`${token}x`, secret)).toBeNull();
    expect(await emailFromUnsubscribeToken(token, 'a-different-secret')).toBeNull();
  });

  it('uses a Club Choir footer link and one-click headers for the signed endpoint', async () => {
    const urls = await unsubscribeUrls('person@example.com', 'test-only-signing-secret', 'https://backend.example');
    expect(urls.link).toMatch(/^https:\/\/clubchoir\.ca\/unsubscribe\?token=/);
    expect(urls.header).toMatch(/^https:\/\/backend\.example\/functions\/v1\/unsubscribe\?token=/);
    expect(unsubscribeHeaders(urls.header)).toEqual({
      'List-Unsubscribe': `<${urls.header}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    });
  });
});
