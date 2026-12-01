#!/usr/bin/env node
// Checks that the website builds with exactly the published engine release it pins:
// package.json names the exact version (no range), package-lock.json resolves it from
// the registry in service-business-engine.lock.json with the lock's integrity (the
// sha512 npm verifies on every install), and the installed package is that version.
// No vendored tarball is needed: npm refuses any bytes whose sha512 differs.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const lock = JSON.parse(fs.readFileSync(path.join(root, 'service-business-engine.lock.json'), 'utf8'));
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const problems = [];
if (lock.source !== 'npm' || !lock.registry) problems.push('service-business-engine.lock.json is not a registry lock (source "npm", registry)');
if (!/^sha512-[A-Za-z0-9+/]{86}==$/.test(lock.integrity ?? '')) problems.push(`the lock's integrity is not a sha512 (${JSON.stringify(lock.integrity)})`);
if (!/^[0-9a-f]{64}$/.test(lock.sha256 ?? '')) problems.push(`the lock's sha256 is not a sha256 (${JSON.stringify(lock.sha256)})`);

const dep = pkg.dependencies?.[lock.package];
if (dep !== lock.version) problems.push(`package.json must depend on "${lock.package}": "${lock.version}" — the exact version, no range (found ${JSON.stringify(dep)})`);

// package-lock.json must resolve this exact release from the registry, or npm installs something else.
const registry = String(lock.registry ?? '').replace(/\/?$/, '/');
const resolved = `${registry}${lock.package}/-/${lock.package.split('/').pop()}-${lock.version}.tgz`;
const npmLock = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8'));
const locked = npmLock.packages?.[`node_modules/${lock.package}`];
if (!locked) problems.push(`package-lock.json has no node_modules/${lock.package} (run npm install)`);
else {
  if (locked.version !== lock.version) problems.push(`package-lock.json locks ${lock.package}@${locked.version}, the lock pins ${lock.version} (run npm install)`);
  if (locked.resolved !== resolved) problems.push(`package-lock.json resolves the engine from ${locked.resolved ?? 'nowhere'}, expected ${resolved}`);
  if (locked.integrity !== lock.integrity) problems.push(`package-lock.json records integrity ${locked.integrity ?? 'missing'}, the lock pins ${lock.integrity}`);
}

const installed = path.join(root, 'node_modules', ...lock.package.split('/'), 'package.json');
if (!fs.existsSync(installed)) problems.push('the engine is not installed (run npm ci)');
else {
  const version = JSON.parse(fs.readFileSync(installed, 'utf8')).version;
  if (version !== lock.version) problems.push(`installed ${lock.package}@${version}, the lock pins ${lock.version} (run npm ci)`);
}
if (problems.length) {
  for (const p of problems) console.error('✗ ' + p);
  process.exit(1);
}
console.log(`✓ ${lock.package}@${lock.version} — ${registry} (integrity ${lock.integrity.slice(0, 19)}…, sha256 ${lock.sha256.slice(0, 12)}…)`);
