/**
 * @file Encrypts predefined-question keys with AES-256-GCM (Web Crypto) before they are sent.
 * Wire format matches server/src/lib/crypto.ts: base64( iv[12] | ciphertext+tag ), key = SHA-256(secret).
 * Note: a secret bundled into browser code is not truly secret; this gives tamper detection, not confidentiality.
 */

const IV_LENGTH = 12;
const encoder = new TextEncoder();

/** Derives the AES key from the shared secret. */
const importKey = async (secret: string): Promise<CryptoKey> => {
  const keyBytes = await crypto.subtle.digest('SHA-256', encoder.encode(secret));
  return crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, ['encrypt']);
};

/** Base64-encodes raw bytes. */
const bytesToBase64 = (bytes: Uint8Array): string => btoa(String.fromCharCode(...bytes));

/** Encrypts text and returns the base64 payload. */
export const encryptText = async (plainText: string, secret: string): Promise<string> => {
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const cipherText = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await importKey(secret), encoder.encode(plainText)),
  );
  const payload = new Uint8Array(iv.length + cipherText.length);
  payload.set(iv);
  payload.set(cipherText, iv.length);
  return bytesToBase64(payload);
};
