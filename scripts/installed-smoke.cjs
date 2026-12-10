'use strict';

const assert = require('node:assert/strict');
const { execFile } = require('node:child_process');
const { once } = require('node:events');
const http = require('node:http');
const { promisify } = require('node:util');

const pkg = 'elven-opentelemetry-instrumentation-js';
const run = promisify(execFile);

async function check(mode) {
  const frames = new Map();
  const collector = http.createServer((req, res) => {
    const chunks = [];
    let bytes = 0;
    req.on('data', (data) => {
      bytes += data.length;
      if (bytes > 256 * 1024) req.destroy();
      else chunks.push(data);
    });
    req.on('end', () => {
      const route = req.url;
      if (req.method !== 'POST' || !['/v1/traces', '/v1/metrics'].includes(route)
          || req.headers['content-type'] !== 'application/x-protobuf' || bytes === 0) {
        res.writeHead(400).end();
        return;
      }
      const bodies = frames.get(route) ?? [];
      bodies.push(Buffer.concat(chunks));
      frames.set(route, bodies);
      res.writeHead(200, { 'content-type': 'application/x-protobuf' }).end();
    });
  });
  const closed = new Promise((resolve) => collector.once('close', resolve));
  collector.listen(0, '127.0.0.1');
  await once(collector, 'listening');
  const spanName = 'elven_installed_smoke_span';
  const metricName = 'elven_installed_smoke_counter';
  const endpoint = `http://127.0.0.1:${collector.address().port}`;
  const sdkImport = mode === 'esm' ? `await import(${JSON.stringify(pkg)})` : `require(${JSON.stringify(pkg)})`;
  const program = `
    (async () => {
      const sdk = ${sdkImport};
      const handle = await sdk.initObservability({
        service: { serviceName: 'elven-installed-smoke', serviceVersion: '1' },
        exporters: { url: ${JSON.stringify(endpoint)} },
        tracing: { enabled: true, sampling: { ratio: 1 } },
        metrics: { enabled: true, exportIntervalMillis: 60000 },
        instrumentations: false,
      });
      try {
        await handle.tracer.withSpan('${spanName}', async () => undefined);
        handle.metrics.increment('${metricName}', 7);
        await handle.forceFlush();
      } finally { await handle.shutdown(); }
    })().catch(error => { console.error(error); process.exitCode = 1; });`;
  try {
    const result = await run(process.execPath, ['--input-type=' + (mode === 'esm' ? 'module' : 'commonjs'), '-e', program], {
      cwd: process.cwd(), timeout: 25000, maxBuffer: 32 * 1024,
      env: {
        PATH: process.env.PATH, OTEL_AUTO_SHUTDOWN: 'false', OTEL_ZERO_CODE: 'false',
        OTEL_EXPORTER_OTLP_PROTOCOL: 'http/protobuf', OTEL_TRACES_EXPORTER: 'otlp',
        OTEL_METRICS_EXPORTER: 'otlp', OTEL_EXPORTER_OTLP_TIMEOUT: '5000',
      },
    });
    assert.equal(result.stderr, '');
    for (const [route, marker] of [['/v1/traces', spanName], ['/v1/metrics', metricName]]) {
      assert(frames.get(route)?.some(frame => frame.includes(marker)), `${mode}: missing ${route} smoke marker`);
    }
    process.stdout.write(JSON.stringify({ node: process.version, mode, ...Object.fromEntries(
      [...frames].map(([route, values]) => [route, values.length]),
    ) }) + '\n');
  } finally {
    collector.close();
    collector.closeAllConnections();
    await closed;
  }
}

(async () => {
  for (const mode of ['cjs', 'esm']) await check(mode);
})().catch(error => { console.error(error.message); process.exitCode = 1; });
