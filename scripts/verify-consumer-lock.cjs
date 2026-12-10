'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');

const sdk = 'elven-opentelemetry-instrumentation-js';
const floors = {
  '@grpc/grpc-js': [1, 14, 5],
  '@opentelemetry/propagator-jaeger': [2, 9, 0],
  '@opentelemetry/core': [2, 8, 0],
  '@opentelemetry/exporter-prometheus': [0, 217, 0],
  '@opentelemetry/instrumentation-http': [0, 222, 0],
};
const removed = new Set([
  '@opentelemetry/auto-instrumentations-node',
  '@opentelemetry/resource-detector-gcp',
  'gcp-metadata', 'gaxios', 'glob', 'minimatch', 'express',
]);

const [lockPath, archivePath] = process.argv.slice(2);
const { packages } = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
const parent = 'node_modules/' + sdk;
const integrity = 'sha512-' + createHash('sha512').update(fs.readFileSync(archivePath)).digest('base64');
assert.equal(packages[parent]?.integrity, integrity, 'lock must refer to the packed bytes');
assert.deepEqual(Object.keys(packages[''].dependencies), [sdk]);

const found = new Map();
for (const [placement, row] of Object.entries(packages)) {
  if (!placement || placement === parent) continue;
  assert.equal(row.link, undefined, placement);
  assert.equal(row.dev, undefined, placement);
  const name = placement.split('node_modules/').at(-1);
  assert(!row.name || row.name === name, `unexpected alias: ${placement}`);
  assert(!removed.has(name), `unexpected production dependency: ${name}`);
  const url = new URL(row.resolved);
  assert.equal(url.origin, 'https://registry.npmjs.org');
  assert.equal(url.pathname, `/${name}/-/${name.split('/').at(-1)}-${row.version}.tgz`);
  assert.match(row.integrity, /^sha512-[A-Za-z0-9+/]{86}==$/);
  if (!Object.hasOwn(floors, name)) continue;
  assert.match(row.version, /^\d+\.\d+\.\d+$/, placement);
  const minimum = floors[name];
  const delta = row.version.split('.').map((part, index) => Number(part) - minimum[index]);
  assert((delta.find(value => value !== 0) ?? 0) >= 0, `${placement}: ${row.version} is below the admitted floor`);
  const values = found.get(name) ?? [];
  values.push({ placement, version: row.version });
  found.set(name, values);
}
for (const name of Object.keys(floors)) assert(found.has(name), `missing ${name}`);
process.stdout.write(JSON.stringify({
  node: process.version, version: packages[parent].version, integrity,
  publicPlacements: Object.keys(packages).length - 2,
  selected: Object.fromEntries(found),
}) + '\n');
