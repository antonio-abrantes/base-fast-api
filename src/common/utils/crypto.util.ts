import { createCipheriv, createDecipheriv, randomBytes, createHash } from 'crypto';

/**
 * Encrypt a plaintext string using AES-256-GCM.
 * Returns: iv:authTag:encrypted (all hex-encoded)
 */
export function encrypt(text: string, key: Buffer): string {
  const iv = randomBytes(16);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}

/**
 * Decrypt an AES-256-GCM encrypted string.
 * Input format: iv:authTag:encrypted (all hex-encoded)
 */
export function decrypt(encryptedStr: string, key: Buffer): string {
  const [ivHex, authTagHex, encryptedHex] = encryptedStr.split(':');
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));
  return Buffer.concat([
    decipher.update(Buffer.from(encryptedHex, 'hex')),
    decipher.final(),
  ]).toString('utf8');
}

/**
 * Compute SHA-256 hash of a string (hex-encoded).
 */
export function sha256(input: string): string {
  return createHash('sha256').update(input).digest('hex');
}
