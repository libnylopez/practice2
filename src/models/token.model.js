import { env } from '../config/env.js';

const tokens = []; 

export const Tokens = {
  createResetToken({ tokenHash, userId, ttlMin = env.RESET_TOKEN_TTL_MIN }) {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + ttlMin * 60 * 1000);
    const rec = {
      tokenHash,
      userId,
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      used: false
    };
    tokens.push(rec);
    return { ...rec };
  },

  findByHash(tokenHash) {
    return tokens.find(t => t.tokenHash === tokenHash) || null;
  },

  isValid(rec) {
    if (!rec) return false;
    if (rec.used) return false;
    const now = Date.now();
    const exp = new Date(rec.expiresAt).getTime();
    return now < exp;
  },

  markUsed(tokenHash) {
    const t = this.findByHash(tokenHash);
    if (t) t.used = true;
    return t ? { ...t } : null;
  },

  invalidateAllForUser(userId) {
    for (const t of tokens) {
      if (t.userId === userId && !t.used) t.used = true;
    }
  },

  purgeExpired() {
    const now = Date.now();
    for (let i = tokens.length - 1; i >= 0; i--) {
      if (new Date(tokens[i].expiresAt).getTime() <= now || tokens[i].used) {
       
        tokens.splice(i, 1);
      }
    }
  },

  _all() { 
    return tokens.map(t => ({ ...t, tokenHash: t.tokenHash.slice(0, 8) + '…' }));
  }
};

