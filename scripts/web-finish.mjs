// After `expo export -p web --output-dir www/app`:
// 1. Vercel does not publish folders named node_modules, so the exported icon
//    fonts under app/assets/node_modules are moved to app/assets/nm.
// 2. The download page (site/) is copied to the root of the published folder.
import { cpSync, existsSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const out = 'www';
const app = join(out, 'app');
const from = join(app, 'assets', 'node_modules');
if (existsSync(from)) renameSync(from, join(app, 'assets', 'nm'));
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
let n = 0;
for (const f of walk(app)) {
  if (!/\.(js|html|json|css)$/.test(f)) continue;
  const s = readFileSync(f, 'utf8');
  if (s.includes('/assets/node_modules/')) { writeFileSync(f, s.split('/assets/node_modules/').join('/assets/nm/')); n++; }
}
cpSync('site', out, { recursive: true });
console.log(`web-finish: rewrote ${n} file(s), copied the download page`);
