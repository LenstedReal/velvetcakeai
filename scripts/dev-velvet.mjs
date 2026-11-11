#!/usr/bin/env node
// Local dev: FastAPI on :8000 + Next.js on :3000 (Next proxies /api to FastAPI).
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';

const kids = [];
const run = (cmd, args) => {
  const child = spawn(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' });
  kids.push(child);
  child.on('exit', (code) => { if (code) { kids.forEach((k) => k.kill()); process.exit(code); } });
};
const python = existsSync('.venv/bin/python') ? '.venv/bin/python' : 'python3';
run(python, ['-m', 'uvicorn', 'server:app', '--host', '127.0.0.1', '--port', '8000', '--app-dir', 'backend']);
run('npx', ['next', 'dev', '-p', process.env.PORT || '3000']);
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { kids.forEach((k) => k.kill()); process.exit(0); });
