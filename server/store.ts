import fs from 'node:fs';
import path from 'node:path';
import { createSeedDatabase, type DatabaseSchema } from './seed.ts';
import type { AdminUser, UserRole } from '../src/types/einsof.ts';
import { generateId, hashPassword } from './security.ts';
import { PostgresStore } from './store-postgres.ts';

// Persistence: PostgreSQL when DATABASE_URL is set, otherwise a local JSON file.
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'einsof-db.json');

let cache: DatabaseSchema | null = null;
let postgres: PostgresStore | null = null;

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function writeFileStore(state: DatabaseSchema): boolean {
  try {
    ensureDir();
    const tmpFile = `${DATA_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), 'utf8');
    fs.renameSync(tmpFile, DATA_FILE);
    return true;
  } catch (err) {
    console.error('Failed to persist the store:', err);
    return false;
  }
}

function loadFileStore(): DatabaseSchema {
  ensureDir();
  if (fs.existsSync(DATA_FILE)) {
    try {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      return JSON.parse(raw) as DatabaseSchema;
    } catch (err) {
      console.error('Failed to parse persisted store, re-seeding:', err);
    }
  }
  const seeded = createSeedDatabase();
  writeFileStore(seeded);
  return seeded;
}

/** Loads the whole state into memory. Must be awaited before the server listens. */
export async function initStore(): Promise<void> {
  if (cache) return;
  if (process.env.DATABASE_URL) {
    const store = new PostgresStore(process.env.DATABASE_URL);
    cache = await store.open();
    postgres = store;
    console.log('Store PostgreSQL prêt (schéma vérifié, données chargées).');
  } else {
    cache = loadFileStore();
    console.log(`Store fichier prêt (${DATA_FILE}). Définir DATABASE_URL pour PostgreSQL.`);
  }
}

export function getDb(): DatabaseSchema {
  if (!cache) {
    throw new Error('Store non initialisé : appeler initStore() avant toute requête.');
  }
  return cache;
}

/** Persists the current state. Never rejects: resolves false when the write failed. */
export function saveDb(): Promise<boolean> {
  if (!cache) return Promise.resolve(false);
  const state = cache;
  return postgres ? postgres.save(state) : Promise.resolve(writeFileStore(state));
}

/** Waits for pending writes and releases the connections. */
export async function closeStore(): Promise<void> {
  if (postgres) await postgres.close();
}

/** Reads a fresh snapshot from PostgreSQL (diagnostics); null for the file store. */
export async function readStoreSnapshot(): Promise<DatabaseSchema | null> {
  return postgres ? postgres.load() : null;
}

export function recordAudit(
  actorEmail: string,
  actorRole: UserRole,
  action: string,
  target: string
): void {
  const db = getDb();
  db.auditLogs.unshift({
    id: generateId('log'),
    actorEmail,
    actorRole,
    action,
    target,
    timestamp: new Date().toISOString(),
  });
  if (db.auditLogs.length > 150) {
    db.auditLogs = db.auditLogs.slice(0, 150);
  }
}

export function sanitizeUser(user: DatabaseSchema['users'][number]): AdminUser {
  const { passwordHash: _h, passwordSalt: _s, ...pub } = user;
  return pub;
}

export function hasEnvAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length >= 8);
}

export function getEnvAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || 'admin@einsofdigit.gn').trim().toLowerCase();
}

export function needsInitialAdminSetup(): boolean {
  if (hasEnvAdminConfigured()) return false;
  const db = getDb();
  return !db.users.some((u) => u.role === 'admin');
}

export async function bootstrapFirstAdmin(
  email: string,
  name: string,
  password: string
): Promise<AdminUser> {
  const db = getDb();
  if (!needsInitialAdminSetup()) {
    throw new Error('L’administrateur principal est déjà configuré.');
  }
  const { hash, salt } = hashPassword(password);
  const now = new Date().toISOString();
  const created = {
    id: generateId('usr'),
    email: email.trim().toLowerCase(),
    name: name.trim() || 'Administrateur EINSOF DIGIT',
    role: 'admin' as const,
    twoFactorEnabled: false,
    passwordHash: hash,
    passwordSalt: salt,
    createdAt: now,
    lastLoginAt: now,
  };
  db.users.push(created);
  recordAudit(created.email, 'admin', 'BOOTSTRAP_ADMIN', 'Compte administrateur initial créé');
  await saveDb();
  return sanitizeUser(created);
}
