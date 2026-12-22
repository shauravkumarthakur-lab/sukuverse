// Start for free hosts: bring the kept world back, make the two accounts if missing, then open the doors.
import { spawnSync } from 'node:child_process'; import { restore, on } from './keep.mjs';
if (!on) { console.error('\n  SUKU_KEEP_URL and SUKU_KEEP_KEY are missing. Without them this host would forget everything, so I stopped.\n'); process.exit(1); }
try { await restore(); } catch (e) { console.error(`\n  I could not reach the kept world, so I stopped to protect it.\n  ${e.message}\n  If the Supabase project is paused, open it in Supabase and press Resume.\n`); process.exit(1); }
const r = spawnSync(process.execPath, ['--disable-warning=ExperimentalWarning', 'server/setup.mjs'], { stdio: ['ignore', 'inherit', 'inherit'], env: { ...process.env, SUKU_SHARING: '1' } }); if (r.status) process.exit(1);
await import('./index.mjs');
