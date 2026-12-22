// Creates (or resets) the only two accounts this universe will ever have.
import { createInterface } from 'node:readline/promises'; import { randomInt } from 'node:crypto'; import { setUser, user } from './db.mjs';
const W = 'lavender river moon petal star lantern willow honey cloud velvet ember meadow silver peach comet harbor maple opal wren clover'.split(' '); const phrase = () => Array.from({ length: 5 }, () => W[randomInt(W.length)]).join('-') + '-' + randomInt(100, 999);
const tty = process.stdin.isTTY, rl = tty ? createInterface({ input: process.stdin, output: process.stdout }) : null; const only = process.argv[2];
console.log('\n  SUKUVERSE  ·  setting up two keys to one little universe\n');
for (const [id, name] of [['sukriti', 'Sukriti'], ['saurav', 'Saurav']]) { if (only && only !== id) continue;
  if (user(id) && !only) { console.log(`  ${name} already has a key. To reset it:  npm run setup ${id}\n`); continue; }
  let p = process.env['SUKU_PASS_' + id.toUpperCase()] || ''; if (!p && rl) { p = (await rl.question(`  Choose a password for ${name} (10+ characters, or press Enter and I will make one): `)).trim(); while (p && p.length < 10) p = (await rl.question('  A little longer please (10+): ')).trim(); } if (p && p.length < 10) { console.error(`  The password given for ${name} is too short. Use at least 10 characters.\n`); process.exit(1); } const made = !p; if (made) p = phrase();
  const rec = setUser(id, name, p); console.log(`  ${name}\n    username       ${id}${made ? `\n    password       ${p}` : ''}\n    recovery code  ${rec}\n`); }
console.log('  Write the recovery codes down somewhere safe. They are shown only once.\n' + (process.env.SUKU_SHARING ? '' : '  Then run:  npm start\n')); rl?.close();
