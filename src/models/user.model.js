import crypto from 'crypto';
import { verifyPassword } from '../utils/hash.js';

const users = []; 

function newId() {
  return crypto.randomUUID();
}

export const Users = {
  create({ email, username, passwordHash }) {
    const now = new Date();
    const user = {
      id: newId(),
      email: email.toLowerCase(),
      username,
      passwordHash,
      passwordChangedAt: now.toISOString(),
      createdAt: now.toISOString()
    };
    users.push(user);
    return { ...user };
  },

  findByEmail(email) {
    if (!email) return null;
    return users.find(u => u.email === String(email).toLowerCase()) || null;
  },

  findByUsername(username) {
    if (!username) return null;
    return users.find(u => u.username === String(username)) || null;
  },

  findById(id) {
    return users.find(u => u.id === id) || null;
  },

  existsEmail(email) {
    return Boolean(this.findByEmail(email));
  },

  existsUsername(username) {
    return Boolean(this.findByUsername(username));
  },

  async checkCredentials(emailOrUsername, password) {
    const user = this.findByEmail(emailOrUsername) || this.findByUsername(emailOrUsername);
    if (!user) return null;
    const ok = await verifyPassword(password, user.passwordHash);
    return ok ? { ...user } : null;
  },

  async updatePassword(userId, newHash) {
    const u = this.findById(userId);
    if (!u) return null;
    u.passwordHash = newHash;
    u.passwordChangedAt = new Date().toISOString();
    return { ...u };
  },

  _all() { 
    return users.map(u => ({ ...u, passwordHash: '***' }));
  }
};
