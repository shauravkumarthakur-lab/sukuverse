// Optional: keeps the world in a private Supabase bucket, for free hosts whose own files are wiped.
// On only when SUKU_KEEP_URL and SUKU_KEEP_KEY are set. Everything here errs towards never losing a memory.
import { existsSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'; import { join, resolve } from 'node:path'; import { randomUUID } from 'node:crypto';
const URL_ = (process.env.SUKU_KEEP_URL || '').trim().replace(/\/+$/, ''), KEY = (process.env.SUKU_KEEP_KEY || '').trim(), BUCKET = process.env.SUKU_KEEP_BUCKET || 'sukuverse', EVERY = +(process.env.SUKU_KEEP_EVERY || 8000);
export const on = !!(URL_ && KEY); if (!on && (URL_ || KEY)) throw new Error('Set both SUKU_KEEP_URL and SUKU_KEEP_KEY, or neither.');
const DATA = resolve(process.env.SUKU_DATA || './data'), me = randomUUID(), wait = (ms) => new Promise((r) => setTimeout(r, ms));
let bearer = false; // newer keys travel in "apikey"; older ones also need "Authorization"
async function call(method, path, body, extra = {}) { let last; for (let i = 0; i < 4; i++) { if (i) await wait(500 * 2 ** i); try {
  const go = () => fetch(`${URL_}/storage/v1/object/${BUCKET}/${path}${method === 'GET' ? '?t=' + randomUUID() : ''}`, { method, body, headers: { apikey: KEY, ...(bearer ? { Authorization: 'Bearer ' + KEY } : {}), ...extra }, signal: AbortSignal.timeout(60000) });
  let r = await go(); if (!r.ok && [400, 401, 403].includes(r.status) && !bearer) { const t = await r.clone().text(); if (!/not.?found/i.test(t)) { bearer = true; r = await go(); if (!r.ok) bearer = false; } }
  if (r.ok) return Buffer.from(await r.arrayBuffer()); const t = (await r.text()).slice(0, 200); if (r.status === 404 || (r.status === 400 && /"404"|not_found/i.test(t))) { if (/bucket/i.test(t)) throw Object.assign(new Error('the "' + BUCKET + '" bucket does not exist'), { final: true }); return null; }
  last = new Error(`${method} answered ${r.status} ${t}`); if (r.status < 500 && r.status !== 429) break; } catch (e) { last = e; if (e.final) break; } } throw last; }
const get = (p) => call('GET', p), put = async (p, body, type = 'application/octet-stream') => { if ((await call('POST', p, body, { 'Content-Type': type, 'x-upsert': 'true', 'cache-control': 'max-age=0' })) === null) throw new Error('could not save ' + p); }, drop = (p) => call('DELETE', p).catch(() => null);
const state = async () => JSON.parse((await get('state.json'))?.toString() || 'null'), setState = (o) => put('state.json', JSON.stringify({ ...o, at: Date.now() }), 'application/json');

/** before anything opens the database: fetch the kept world, after any other copy has let go of it */
export async function restore() { if (!on) return; const s = await state();
  await setState({ holder: me, open: true, saved: !!s?.saved }); if (s?.open) { for (let i = 0; i < 24; i++) { await wait(1000 * Math.min(1, EVERY / 1000)); if ((await get('released'))?.toString() === s.holder) break; } }
  const w = await get('world.db'), k = await get('secret.key'); if (!w) { if (s?.saved || k) throw new Error('A world was kept here before, but its file is missing. Nothing was changed. Look in the "days" folder of the bucket.'); console.log('  A new world: nothing is kept yet.'); return; }
  if (w.subarray(0, 15).toString() !== 'SQLite format 3') throw new Error('The kept world could not be read. Nothing was changed.'); mkdirSync(join(DATA, 'media'), { recursive: true, mode: 0o700 }); for (const x of ['universe.db-wal', 'universe.db-shm']) rmSync(join(DATA, x), { force: true }); writeFileSync(join(DATA, 'universe.db'), w, { mode: 0o600 }); if (k) writeFileSync(join(DATA, 'secret.key'), k, { mode: 0o600 }); console.log('  The kept world is back.'); }

let db, seen = -1, busy = null, day = '', gone = false, timer; const changes = () => db.prepare('SELECT total_changes() AS n').get().n;
async function write() { const n = changes(); if (n === seen) return; const tmp = join(DATA, `keep-${me}.tmp`); rmSync(tmp, { force: true }); db.exec(`VACUUM INTO '${tmp.replaceAll("'", "''")}'`); const b = readFileSync(tmp); rmSync(tmp, { force: true }); if (seen === -1) await put('secret.key', readFileSync(join(DATA, 'secret.key'))); await put('world.db', b);
  const d = new Date().toISOString().slice(0, 10); if (d !== day) { await put(`days/${d}.db`, b); await setState({ holder: me, open: true, saved: true }); await drop(`days/${new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10)}.db`); day = d; } seen = n; }
export const save = () => (busy ??= write().finally(() => (busy = null)));
/** another copy of the world has started: hand over the last changes and stop, so two copies never overwrite each other */
async function tick(lost) { if (gone) return; try { if ((await state())?.holder !== me) { gone = true; clearInterval(timer); await busy; await write(); await put('released', me); console.log('  Another copy took over. This one is closing.'); return lost(); } await save(); } catch (e) { console.error('  Could not keep the world just now, trying again: ' + e.message); } }
export async function begin(database, lost) { if (!on) return; db = database; await save(); let running = false; timer = setInterval(async () => { if (running) return; running = true; await tick(lost); running = false; }, EVERY); timer.unref(); }
export async function finish() { if (!on || gone || !db) return; gone = true; clearInterval(timer); try { await busy; } catch {} try { await write(); if ((await state())?.holder === me) await setState({ holder: me, open: false, saved: true }); await put('released', me); } catch (e) { console.error('  The last save failed: ' + e.message); } }
export const media = { put: async (id, file, mime) => { if (on) await put('media/' + id, readFileSync(file), mime); }, get: async (id, file) => { if (!on || existsSync(file)) return; const b = await get('media/' + id); if (b) writeFileSync(file, b, { mode: 0o600 }); }, drop: async (id) => { if (on) await drop('media/' + id); } };
