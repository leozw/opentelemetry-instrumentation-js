#!/usr/bin/env bash
set -euo pipefail

out=$1
mkdir -- "$out" "$out/repeat"
npm run build
# The caller runs this once in a fresh checkout. Move the first build aside
# so the repeat rebuild cannot accidentally reuse any file.
npm pack --ignore-scripts --json --pack-destination "$out" > "$out/pack.json"
mv dist "$out/first-build"
npm run build
npm pack --ignore-scripts --json --pack-destination "$out/repeat" > "$out/repeat/pack.json"
archive=$(node -p 'require(process.argv[1])[0].filename' "$out/pack.json")
cmp "$out/$archive" "$out/repeat/$archive"
node -e 'const { createHash } = require("node:crypto"); const fs = require("node:fs"); const bytes = fs.readFileSync(process.argv[1]); console.log(JSON.stringify({bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex"), sha512: createHash("sha512").update(bytes).digest("hex")}));' "$out/$archive"
