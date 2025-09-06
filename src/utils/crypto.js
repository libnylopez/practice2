import crypto from 'crypto';

export function generateResetTokenPlain(bytes = 32) {
  
  const buf = crypto.randomBytes(bytes);
  return buf.toString('base64url');
}

export function sha256Hex(value) {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

export function timingSafeEqual(a, b) {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}
