import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
export const DATA = resolve(process.env.SUKU_DATA || './data'); mkdirSync(join(DATA, 'media'), { recursive: true, mode: 0o700 });
export const db = new DatabaseSync(join(DATA, 'universe.db')); try { chmodSync(join(DATA, 'universe.db'), 0o600); } catch {}
db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=4000;');
const MIGRATIONS = [`
CREATE TABLE users(id TEXT PRIMARY KEY CHECK(id IN('sukriti','saurav')), name TEXT NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL, recovery TEXT NOT NULL, created INTEGER NOT NULL);
CREATE TABLE sessions(token TEXT PRIMARY KEY, user TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
CREATE TABLE docs(key TEXT NOT NULL, id TEXT NOT NULL, json TEXT NOT NULL, by TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY(key,id));
CREATE TABLE items(id TEXT PRIMARY KEY, kind TEXT NOT NULL, author TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, json TEXT NOT NULL, private INTEGER NOT NULL DEFAULT 0, reveal INTEGER, created INTEGER NOT NULL, updated INTEGER NOT NULL);
CREATE INDEX items_kind ON items(kind,created);
CREATE TABLE media(id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, mime TEXT NOT NULL, size INTEGER NOT NULL, created INTEGER NOT NULL);
CREATE TABLE ledger(n INTEGER PRIMARY KEY, delta INTEGER NOT NULL, note TEXT NOT NULL, by TEXT, at INTEGER NOT NULL);`];
db.exec('CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT)'); let ver = +(db.prepare("SELECT v FROM meta WHERE k='schema'").get()?.v ?? 0);
for (; ver < MIGRATIONS.length; ver++) { db.exec('BEGIN'); try { db.exec(MIGRATIONS[ver]); db.prepare("INSERT OR REPLACE INTO meta VALUES('schema',?)").run(String(ver + 1)); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; } }
const kf = join(DATA, 'secret.key'); if (!existsSync(kf)) writeFileSync(kf, randomBytes(32), { mode: 0o600 }); export const SECRET = readFileSync(kf);
export const sha = (s) => createHash('sha256').update(s).digest('hex');
const hp = (p, salt) => scryptSync(p.normalize('NFKC'), Buffer.from(salt, 'hex'), 64, { N: 32768, r: 8, p: 1, maxmem: 80e6 });
export const code = () => randomBytes(10).toString('hex').match(/.{4}/g).join('-');
export function setUser(id, name, pass) { const salt = randomBytes(16).toString('hex'), rec = code(); db.prepare('INSERT INTO users VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET salt=excluded.salt, hash=excluded.hash, recovery=excluded.recovery').run(id, name, salt, hp(pass, salt).toString('hex'), sha(rec), Date.now()); db.prepare('DELETE FROM sessions WHERE user=?').run(id); return rec; }
export const user = (id) => db.prepare('SELECT * FROM users WHERE id=?').get(id);
export function checkPass(id, pass) { const u = user(id); const h = hp(String(pass), u?.salt ?? '00'.repeat(16)); return !!u && timingSafeEqual(h, Buffer.from(u.hash, 'hex')); }
