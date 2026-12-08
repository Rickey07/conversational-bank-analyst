/**
 * @file Encryption helpers for the predefined-question key sent by the client.
 */

import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

/**
 * AES-256-GCM, wire-compatible with the browser's Web Crypto implementation:
 * payload = base64( iv[12] | ciphertext | authTag[16] ), key = SHA-256(secret).
 */
const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;
const TAG_LENGTH = 16;

/** Derives a 256-bit key from the shared secret. */
const deriveKey = (secret: string): Buffer => createHash('sha256').update(secret, 'utf8').digest();

/** Encrypts text (used by tests and for parity with the client). */
export const encryptText = (plainText: string, secret: string): string => {
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, deriveKey(secret), iv);
  const cipherText = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipherText, cipher.getAuthTag()]).toString('base64');
};

/** Throws if the payload is malformed or was tampered with (GCM auth tag mismatch). */
export const decryptText = (payload: string, secret: string): string => {
  const buffer = Buffer.from(payload, 'base64');
  if (buffer.length <= IV_LENGTH + TAG_LENGTH) throw new Error('Encrypted payload is too short');

  const iv = buffer.subarray(0, IV_LENGTH);
  const authTag = buffer.subarray(buffer.length - TAG_LENGTH);
  const cipherText = buffer.subarray(IV_LENGTH, buffer.length - TAG_LENGTH);

  const decipher = createDecipheriv(ALGORITHM, deriveKey(secret), iv);
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(cipherText), decipher.final()]).toString('utf8');
};
