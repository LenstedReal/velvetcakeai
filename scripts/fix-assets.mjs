// Vercel does not deploy folders named node_modules, so exported assets that
// live under dist/assets/node_modules (icon fonts) would be missing online.
// Move them to dist/assets/nm and rewrite the references.
import { existsSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const dist = 'dist';
const from = join(dist, 'assets', 'node_modules');
if (existsSync(from)) renameSync(from, join(dist, 'assets', 'nm'));
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
let n = 0;
for (const f of walk(dist)) {
  if (!/\.(js|html|json|css)$/.test(f)) continue;
  const s = readFileSync(f, 'utf8');
  if (s.includes('/assets/node_modules/')) { writeFileSync(f, s.split('/assets/node_modules/').join('/assets/nm/')); n++; }
}
console.log(`fix-assets: rewrote ${n} file(s)`);
