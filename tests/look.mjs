// node tests/look.mjs out.png who "q" "js" "js" ... : one screenshot per step
import { server, browser, visitor, sleep } from './drive.mjs'; import { execFileSync } from 'node:child_process';
const [out, port, who, q, ...js] = process.argv.slice(2); const s = await server(+port), b = await browser(); const base = process.env.BASE ?? `http://localhost:${port}`; try { const v = await visitor(b, base, who, { q, view: process.env.VIEW ? { width: +process.env.VIEW.split('x')[0], height: +process.env.VIEW.split('x')[1] } : undefined, ctx: process.env.TOUCH ? { hasTouch: true, isMobile: true } : {} }); const f = []; let i = 0; for (const j of js) { await v.page.evaluate(j); await sleep(+(process.env.WAIT ?? 2500)); const n = `${out}.${i++}.png`; await v.page.screenshot({ path: n, timeout: 90000 }); f.push(n); } console.log(v.errs.length ? v.errs.slice(0, 6).join('\n') : 'no errors', await v.ev(() => 'fps ' + window.__g.fps.toFixed(2) + ' calls ' + window.__g.r.info.render.calls + ' tris ' + window.__g.r.info.render.triangles)); execFileSync('python3', ['-c', `
import sys
from PIL import Image
f=sys.argv[2:];im=[Image.open(x).convert('RGB') for x in f];c=2 if len(im)>1 else 1;w,h=im[0].size;r=(len(im)+c-1)//c;S=Image.new('RGB',(w*c,h*r))
for i,x in enumerate(im): S.paste(x,((i%c)*w,(i//c)*h))
S.save(sys.argv[1])`, out, ...f]); execFileSync('rm', f); } finally { await b.close(); s.stop(); }
