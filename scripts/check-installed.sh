#!/usr/bin/env bash
set -euo pipefail

sdk=$(cd "$(dirname "$0")/.." && pwd)
out=$1
consumer=$2
archive=$(node -p 'require(process.argv[1])[0].filename' "$out/pack.json")
mkdir -- "$consumer"
cp "$out/$archive" "$consumer/$archive"
cd "$consumer"
printf '%s\n' '{"name":"sdk-artifact-consumer","version":"0.0.0","private":true}' > package.json
npm install "./$archive" --omit=dev --ignore-scripts --engine-strict --strict-peer-deps --no-fund --no-audit
node "$sdk/scripts/verify-consumer-lock.cjs" "$consumer/package-lock.json" "$out/$archive"
npm audit --omit=dev --audit-level=low --json > production-audit.json
node -e 'console.log(JSON.stringify(require("./production-audit.json").metadata.vulnerabilities))'
for ext in .cts .mts; do
  printf '%s\n' \
    'import {initObservability} from "elven-opentelemetry-instrumentation-js";' \
    'const result: Promise<Awaited<ReturnType<typeof initObservability>>> = initObservability({ service: { serviceName: "smoke", serviceVersion: "1" } });' \
    'void result;' > "probe$ext"
done
node "$sdk/node_modules/typescript/bin/tsc" --noEmit --strict --module NodeNext --skipLibCheck false probe.cts probe.mts
node "$sdk/scripts/installed-smoke.cjs"
