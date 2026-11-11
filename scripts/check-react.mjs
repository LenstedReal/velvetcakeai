// react and react-dom must be the exact same version, otherwise the app
// crashes on start with React error #527 (blank page).
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const v = (name) => require(`${name}/package.json`).version;
const react = v('react');
let dom = v('react-dom');
if (react !== dom) {
  console.log(`react ${react} != react-dom ${dom} → installing react-dom@${react}`);
  execSync(`npm install --save-exact react@${react} react-dom@${react}`, { stdio: 'inherit' });
  dom = react;
}
console.log(`React OK: react ${react}, react-dom ${dom}`);
