/**
 * @file Tests that server decryption is compatible with the browser's Web Crypto encryption.
 */

import { webcrypto } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { decryptText, encryptText } from '../src/lib/crypto.js';

const SECRET = 'a-shared-secret-for-tests';

/** Mirrors client/src/lib/crypto.ts using the Web Crypto API. */
const encryptLikeBrowser = async (plainText: string, secret: string): Promise<string> => {
  const encoder = new TextEncoder();
  const keyBytes = await webcrypto.subtle.digest('SHA-256', encoder.encode(secret));
  const key = await webcrypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, ['encrypt']);
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const cipherText = new Uint8Array(await webcrypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoder.encode(plainText)));
  return Buffer.concat([iv, cipherText]).toString('base64');
};

describe('question key crypto', () => {
  it('decrypts what the browser encrypts', async () => {
    expect(decryptText(await encryptLikeBrowser('risk_by_product', SECRET), SECRET)).toBe('risk_by_product');
  });

  it('round-trips server-side', () => {
    expect(decryptText(encryptText('about_app', SECRET), SECRET)).toBe('about_app');
  });

  it('rejects tampered payloads', () => {
    const bytes = Buffer.from(encryptText('about_app', SECRET), 'base64');
    bytes[14] = (bytes[14] ?? 0) ^ 0xff;
    expect(() => decryptText(bytes.toString('base64'), SECRET)).toThrow();
  });

  it('rejects payloads encrypted with another secret', () => {
    expect(() => decryptText(encryptText('about_app', 'some-other-secret-value'), SECRET)).toThrow();
  });
});
