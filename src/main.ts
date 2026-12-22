import '@fontsource/cormorant/500.css'; import '@fontsource/cormorant/600.css'; import '@fontsource/cormorant/500-italic.css'; import '@fontsource/nunito-sans/500.css'; import '@fontsource/nunito-sans/700.css'; import '@fontsource/la-belle-aurore/400.css';
import './ui/style.css';
import { net } from './net';
import { audio } from './audio';
import { gate, loader } from './ui/gate';
import { startHud } from './ui/hud';
import { opening } from './ui/film';
import { game, isPhone } from './game/game';
import { act, acts, toast } from './ui/ui';
import './acts/index';
import { arrive } from './acts/index';
/** only a separate graphics card, or a larger Apple chip, starts on the heavy picture. Everyone can change it in Settings. */
const strongCard = () => { try { const g = document.createElement('canvas').getContext('webgl2')!, x = g.getExtension('WEBGL_debug_renderer_info'), n = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); g.getExtension('WEBGL_lose_context')?.loseContext(); return /nvidia|geforce|rtx|gtx|quadro|radeon (rx|pro)|arc a\d|apple m\d+ (pro|max|ultra)/i.test(n); } catch { return false; } };
async function start() {
  if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('/sw.js').catch(() => {});
  try { await net.load(); } catch { await gate(); await net.load(); } net.connect(); const L = loader(); const P = net.mine('prefs'); Object.assign(audio.vol, P.vol ?? {}); addEventListener('pointerdown', () => audio.start(), { once: true });
  const mem = (navigator as any).deviceMemory ?? 8, q = new URLSearchParams(location.search).get('q') ?? localStorage.getItem('suku:quality') ?? (isPhone() ? (mem <= 4 ? 'eco' : 'mobile') : strongCard() ? 'high' : 'mobile');
  try { await document.fonts.ready; await game.boot(document.getElementById('world') as HTMLCanvasElement, q, L.set); } catch (e) { console.error(e); L.fail('This device couldn’t open the world. An up-to-date Chrome, Edge, Safari or Firefox with hardware graphics should.'); return; }
  startHud(); const quick = new URLSearchParams(location.search).has('quick'); if (quick) { game.autoQ = false; game.scaleDyn = +(new URLSearchParams(location.search).get('scale') ?? 1); game.resize(); } game.pipe.fade = 1; game.start(); L.done(); if (!P.opened && !quick) { await opening(); net.setMine('prefs', 'opened', net.now()); } else { if (!net.online && !net.doc('world').time) game.setHour(17); await game.fade(0, 1.4); } arrive(); (window as any).ready = true; if (quick) Object.assign(window, { __net: net, __acts: acts, __act: act }); void toast;
}
start();
