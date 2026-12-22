// photographs of both people together: node tests/pairs.mjs outdir port pair,pair,...
import { server, browser, visitor, sleep } from './drive.mjs';
const [dir, port, list] = process.argv.slice(2), base = `http://localhost:${port}`, s = await server(+port), b = await browser();
try { const view = { width: 800, height: 450 }; const B = await visitor(b, base, 'saurav', { q: 'quick&scale=0.18&q=eco', view }); await B.ev(() => { window.__g.render = () => {}; }); const A = await visitor(b, base, 'sukriti', { q: 'quick&scale=0.8&q=high', view });
  for (let i = 0; i < 40 && !(await A.ev(() => window.__g.peerIn)); i++) await sleep(200);
  for (const k of list.split(',')) { await A.ev((k) => { document.querySelector('.hint')?.remove(); const g = window.__g, n = window.__net; if (g.pair) g.endPair(); g.leave(true); g.setHour(17.6, true); g.weatherNow = () => 'petals'; g.place('sukriti', 'hill'); const m = g.me; g.startPair(k, 'sukriti', { x: m.pos.x, y: m.pos.y, z: m.pos.z, yaw: m.yaw }, n.now() - 2500, false, true); g.cy = m.yaw + 1.9; g.cp = 0.08; g.cd = 2.7; }, k); await sleep(6000); await A.page.screenshot({ path: `${dir}/${k}.png`, timeout: 60000 }); }
  console.log(A.errs.concat(B.errs).slice(0, 4).join('\n') || 'no errors'); } finally { await b.close(); s.stop(); }
