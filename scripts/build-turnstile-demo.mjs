#!/usr/bin/env node
// For the tests only (tests/turnstile.spec.ts): the demo built WITH a
// Turnstile site key — Cloudflare's documented always-pass test site key —
// into dist-turnstile/ (git-ignored). The engine shows its simulated check in
// the demo and never contacts Cloudflare; the tests prove both.
//   node scripts/build-turnstile-demo.mjs
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';

const TEST_SITE_KEY = '1x00000000000000000000AA';
const require = createRequire(import.meta.url);
const vite = path.join(path.dirname(require.resolve('vite/package.json')), 'bin', 'vite.js');
execFileSync(process.execPath, [vite, 'build', '--mode', 'demo', '--outDir', 'dist-turnstile', '--logLevel', 'warn'], {
  stdio: 'inherit',
  env: { ...process.env, VITE_TURNSTILE_SITE_KEY: TEST_SITE_KEY },
});
