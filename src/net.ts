// The wire between two people. Everything that matters is confirmed by the server; anything unsent waits here until it can be.
export type Who = 'sukriti' | 'saurav'; export type Item = { id: string; kind: string; by: Who; data: any; private: boolean; reveal: number | null; at: number; upd: number };
type Fn = (...a: any[]) => void;
class Net {
  me: Who = 'sukriti'; get other(): Who { return this.me === 'sukriti' ? 'saurav' : 'sukriti'; } name(w: Who) { return w === 'sukriti' ? 'Sukriti' : 'Saurav'; }
  docs: Record<string, Record<string, any>> = {}; items = new Map<string, Item>(); coins = 0; online = false; up = false; game: any = null; offset = 0; rtt = 0; ws: WebSocket | null = null; private on_: Record<string, Fn[]> = {}; private n = 1; private wait = new Map<number, { ok: Fn; no: Fn; m: any }>(); private queue: any[] = []; private tries = 0; private dead = false;
  now() { return Date.now() + this.offset; }
  on(k: string, f: Fn) { (this.on_[k] ??= []).push(f); return () => { this.on_[k] = this.on_[k].filter((x) => x !== f); }; }
  emit(k: string, ...a: any[]) { for (const f of [...(this.on_[k] ?? [])]) try { f(...a); } catch (e) { console.error(e); } }
  async api(path: string, body?: any): Promise<any> { const r = await fetch('/api/' + path, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || 'Something slipped. Try again.'), { status: r.status }); return j; }
  async load() { const t = Date.now(), s = await this.api('me'); this.me = s.me; this.offset = s.now - (t + Date.now()) / 2; this.docs = s.docs; this.items = new Map(s.items.map((i: Item) => [i.id, i])); this.coins = s.coins; this.online = s.online; }
  connect() { this.dead = false; const w = (this.ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws')); w.onopen = async () => { const again = this.tries > 0 || this.up; this.tries = 0; this.up = true; if (again) try { await this.load(); this.emit('resync'); } catch {} const q = this.queue; this.queue = []; for (const m of q) this.raw(m); this.emit('link', true); this.ping(); };
    w.onmessage = (e) => this.got(JSON.parse(e.data)); w.onclose = (e) => { if (this.ws !== w) return; this.up = false; this.online = false; this.emit('link', false); this.emit('peer', false); if (e.code === 4001) { location.reload(); return; } if (!this.dead) setTimeout(() => this.connect(), Math.min(12000, 500 * 2 ** this.tries++) * (0.7 + Math.random() * 0.6)); }; }
  ping() { if (this.up) this.raw({ t: 'ping', c: performance.now() }); clearTimeout(this.pt); this.pt = setTimeout(() => this.ping(), 15000); } private pt: any;
  close() { this.dead = true; this.ws?.close(); }
  raw(m: any) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(m)); else if (m.n) this.queue.push(m); }
  ask(m: any): Promise<any> { m.n = this.n++; return new Promise((ok, no) => { this.wait.set(m.n, { ok, no, m }); this.raw(m); }); }
  private got(m: any) { switch (m.t) {
    case 'hi': this.offset = m.now - Date.now(); this.online = m.online; this.game = m.game?.kind ? m.game : null; if (m.peer) this.emit('s', m.peer); this.emit('peer', m.online); this.emit('game', this.game); break; case 'pong': this.rtt = performance.now() - m.c; this.offset = m.now + this.rtt / 2 - Date.now(); break;
    case 's': this.emit('s', m); break; case 'peer': this.online = m.online; this.emit('peer', m.online); break; case 'ev': this.emit('ev:' + m.k, m.d); break;
    case 'set': this.local(m.key, m.id, m.v); this.emit('doc:' + m.key, m.id, m.v, m.by); break; case 'clear': this.docs[m.key] = {}; this.emit('doc:' + m.key, null, null); break;
    case 'item': { const nw = !this.items.has(m.item.id); this.items.set(m.item.id, m.item); this.emit('item', m.item, nw && m.fresh); this.emit('item:' + m.item.kind, m.item, nw && m.fresh); break; } case 'gone': { const i = this.items.get(m.id); this.items.delete(m.id); this.emit('gone', i); if (i) this.emit('item:' + i.kind, null); break; }
    case 'coins': this.coins = m.v; this.emit('coins'); break; case 'game': this.game = m.kind ? m : null; this.emit('game', this.game); break; case 'reload': location.reload(); break;
    case 'ok': this.wait.get(m.n)?.ok(m); this.wait.delete(m.n); break; case 'err': this.wait.get(m.n)?.no(new Error(m.m)); this.wait.delete(m.n); break; case 'invite': case 'declined': case 'go': this.emit(m.t, m); } }
  private local(key: string, id: string, v: any) { const d = (this.docs[key] ??= {}); if (v === null) delete d[id]; else d[id] = v; }
  doc(key: string) { return (this.docs[key] ??= {}); } mine(key: string) { return this.doc(`${key}:${this.me}`); }
  set(key: string, id: string, v: any) { this.local(key, id, v); this.emit('doc:' + key, id, v, this.me); return this.ask({ t: 'set', key, id, v }).catch((e) => this.emit('oops', e.message)); }
  setMine(key: string, id: string, v: any) { return this.set(`${key}:${this.me}`, id, v); }
  send(k: string, d?: any) { this.raw({ t: 'ev', k, d }); }
  add(kind: string, data: any, o: { private?: boolean; reveal?: number } = {}) { return this.ask({ t: 'add', kind, data, ...o }); } edit(id: string, o: any) { return this.ask({ t: 'edit', id, ...o }); } del(id: string) { return this.ask({ t: 'del', id }); }
  list(kind: string) { return [...this.items.values()].filter((i) => i.kind === kind).sort((a, b) => a.at - b.at); }
  async upload(f: Blob): Promise<{ id: string; mime: string; url: string }> { const r = await fetch('/api/media', { method: 'POST', headers: { 'Content-Type': f.type.split(';')[0] }, body: f }); const j = await r.json(); if (!r.ok) throw new Error(j.error); this.links[j.id] = { url: j.url, mime: j.mime, at: Date.now() }; return j; }
  links: Record<string, { url: string; mime: string; at: number }> = {}; async media(ids: string[]) { const need = ids.filter((i) => i && !(this.links[i]?.at > Date.now() - 5 * 36e5)); if (need.length) { const r = await this.api('media-links', { ids: need }); for (const k in r) this.links[k] = { ...r[k], at: Date.now() }; } return this.links; }
}
export const net = new Net();
