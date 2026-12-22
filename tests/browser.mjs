// Runs every browser test, two at a time: npm run test:browser
import { spawn } from 'node:child_process';
const jobs = [['first.mjs'], ['smoke.mjs'], ['smoke.mjs', 'phone'], ...['meet', 'play', 'make', 'away', 'love'].map((p) => ['two.mjs', p])]; let bad = 0; const next = async () => { for (let j; (j = jobs.shift()); ) await new Promise((ok) => { let o = ''; const p = spawn('node', ['tests/' + j[0], ...j.slice(1)]); p.stdout.on('data', (d) => (o += d)); p.stderr.on('data', (d) => (o += d)); p.on('exit', (c) => { if (c) bad++; console.log(o.trim() + '\n'); ok(); }); }); };
await Promise.all([next(), next()]); console.log(bad ? `${bad} part(s) failed` : 'Everything passed.'); process.exit(bad ? 1 : 0);
