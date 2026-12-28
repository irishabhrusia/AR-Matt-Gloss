import crypto from 'crypto';
import { connectToDatabase } from '@/lib/mongodb';
import AdminConfig from '@/lib/models/AdminConfig';
import { getStoredAdminConfig, saveStoredAdminConfig } from '@/lib/storage';
 
export const COOKIE_NAME = 'ar_admin_session';

export function getAdminCredentials() {
  return {
    username: process.env.ADMIN_USERNAME || 'Admin',
    password: process.env.ADMIN_PASSWORD,
  };
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordHash(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string' || !storedHash.includes(':')) {
    return false;
  }
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  try {
    const derived = crypto.scryptSync(String(password), salt, 64);
    const keyBuf = Buffer.from(keyHex, 'hex');
    if (derived.length !== keyBuf.length) return false;
    return crypto.timingSafeEqual(derived, keyBuf);
  } catch {
    return false;
  }
}

export async function resolveAdminCredentials() {
  try {
    const db = await connectToDatabase();
    if (db) {
      const doc = await AdminConfig.findOne().sort({ updatedAt: -1 }).lean();
      if (doc && doc.username && doc.passwordHash) {
        return {
          username: doc.username,
          passwordHash: doc.passwordHash,
          isCustom: true,
          source: 'mongodb',
          updatedAt: doc.updatedAt || null,
        };
      }
    }
  } catch (err) {
    console.error('Error loading AdminConfig from MongoDB:', err.message);
  }

  try {
    const stored = getStoredAdminConfig();
    if (stored && stored.username && stored.passwordHash) {
      return {
        username: stored.username,
        passwordHash: stored.passwordHash,
        isCustom: true,
        source: 'local',
        updatedAt: stored.updatedAt || null,
      };
    }
  } catch (err) {
    console.error('Error loading stored AdminConfig:', err.message);
  }

  const fallback = getAdminCredentials();
  return {
    username: fallback.username,
    password: fallback.password,
    isCustom: false,
    source: 'env',
    updatedAt: null,
  };
}

export function verifyAdminPassword(inputPassword, creds) {
  if (typeof inputPassword !== 'string' || !creds) return false;
  if (creds.passwordHash) {
    return verifyPasswordHash(inputPassword, creds.passwordHash);
  }
  return inputPassword === creds.password;
}

export async function updateAdminCredentials({ currentPassword, newUsername, newPassword }) {
  const creds = await resolveAdminCredentials();

  if (!verifyAdminPassword(currentPassword, creds)) {
    const err = new Error('Current password is incorrect.');
    err.statusCode = 401;
    throw err;
  }

  const cleanUsername = String(newUsername || '').trim();
  if (cleanUsername.length < 3) {
    const err = new Error('Username must be at least 3 characters.');
    err.statusCode = 400;
    throw err;
  }
  if (/\s/.test(cleanUsername)) {
    const err = new Error('Username cannot contain spaces.');
    err.statusCode = 400;
    throw err;
  }

  let nextPasswordHash = creds.passwordHash;
  if (typeof newPassword === 'string' && newPassword.length > 0) {
    if (newPassword.length < 6) {
      const err = new Error('New password must be at least 6 characters.');
      err.statusCode = 400;
      throw err;
    }
    nextPasswordHash = hashPassword(newPassword);
  } else if (!nextPasswordHash) {
    // Migrate the env password into a salted hash when updating username alone
    nextPasswordHash = hashPassword(currentPassword);
  }

  const updatedAt = new Date().toISOString();

  try {
    const db = await connectToDatabase();
    if (db) {
      let doc = await AdminConfig.findOne().sort({ updatedAt: -1 });
      if (!doc) {
        doc = await AdminConfig.create({
          username: cleanUsername,
          passwordHash: nextPasswordHash,
        });
      } else {
        doc.username = cleanUsername;
        doc.passwordHash = nextPasswordHash;
        await doc.save();
      }
      // Keep local mirror synced as well (ignore read-only filesystem errors on serverless)
      try {
        saveStoredAdminConfig({
          username: cleanUsername,
          passwordHash: nextPasswordHash,
          updatedAt: doc.updatedAt || updatedAt,
        });
      } catch (mirrorErr) {
        if (mirrorErr?.code !== 'EROFS' && mirrorErr?.code !== 'EACCES') {
          console.error('Error syncing local AdminConfig mirror:', mirrorErr.message);
        }
      }
      return {
        username: cleanUsername,
        isCustom: true,
        source: 'mongodb',
        updatedAt: doc.updatedAt || updatedAt,
      };
    }
  } catch (err) {
    console.error('Error saving AdminConfig to MongoDB:', err.message);
    if (process.env.MONGODB_URI) {
      const dbErr = new Error('Failed to save updated credentials to MongoDB. Please try again.');
      dbErr.statusCode = 503;
      throw dbErr;
    }
  }

  try {
    saveStoredAdminConfig({
      username: cleanUsername,
      passwordHash: nextPasswordHash,
      updatedAt,
    });
  } catch (err) {
    if (err?.code === 'EROFS' || err?.code === 'EACCES') {
      const fsErr = new Error(
        'Cannot save credentials to local file on a read-only filesystem. Please ensure MongoDB is connected.'
      );
      fsErr.statusCode = 503;
      throw fsErr;
    }
    throw err;
  }

  return {
    username: cleanUsername,
    isCustom: true,
    source: 'local',
    updatedAt,
  };
}

const SECRET = process.env.ADMIN_SESSION_SECRET || 'ar-matt-gloss-admin-secret-2026-key-signature';

export function signToken(username) {
  const payload = Buffer.from(
    JSON.stringify({
      u: username,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
    })
  ).toString('base64url');

  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;

  const expectedSig = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  if (sig !== expectedSig) return false;

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data.exp || data.exp < Date.now()) return false;
    return data;
  } catch {
    return false;
  }
}
