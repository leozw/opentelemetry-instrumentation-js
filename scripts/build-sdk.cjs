'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createRequire, isBuiltin } = require('node:module');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const types = path.join(dist, 'types');
const sdkEntries = { index: 'index.ts', preload: 'preload.ts' };
const pkg = require('../package.json');
const toolRoot = process.env.ELVEN_BUILD_COMPILERS;
const tools = toolRoot ? createRequire(path.join(toolRoot, 'manifest.cjs')) : require;
const esbuild = tools('esbuild');
const ts = tools('typescript');
const esmBanner = "import { createRequire as elvenCreateRequire } from 'node:module'; const require = elvenCreateRequire(import.meta.url);";

function checkDiagnostics(diagnostics) {
  if (diagnostics.length !== 0) {
    throw new Error(ts.formatDiagnostics(diagnostics, {
      getCanonicalFileName: name => name,
      getCurrentDirectory: () => root,
      getNewLine: () => '\n',
    }));
  }
}

function emitDeclarations(outputs) {
  const config = path.join(root, 'tsconfig.json');
  const read = ts.readConfigFile(config, ts.sys.readFile);
  checkDiagnostics(read.error ? [read.error] : []);
  const parsed = ts.parseJsonConfigFileContent(read.config, ts.sys, root, {
    rootDir: root,
    outDir: types,
    declaration: true,
    declarationMap: false,
    emitDeclarationOnly: true,
    noEmitOnError: true,
    ...(toolRoot ? { types: ['node'], typeRoots: [path.join(toolRoot, 'node_modules/@types')] } : {}),
  }, config);
  checkDiagnostics(parsed.errors);
  const program = ts.createProgram({ options: parsed.options, rootNames: parsed.fileNames });
  const emitted = program.emit(undefined, (file, body) => {
    assert(file.startsWith(types + path.sep) && file.endsWith('.d.ts'), file);
    assert(!outputs.has(file), file);
    outputs.set(file, body);
  });
  checkDiagnostics(emitted.diagnostics);
  assert.equal(emitted.emitSkipped, false);
  for (const entry of Object.keys(sdkEntries)) {
    assert(outputs.has(path.join(types, entry + '.d.ts')), entry);
    for (const ext of ['.d.ts', '.d.mts']) {
      outputs.set(path.join(dist, entry + ext), `export * from './types/${entry}.js';\n`);
    }
  }
}

async function bundle(format, outputs) {
  const extension = format === 'esm' ? '.mjs' : '.js';
  const result = await esbuild.build({
    absWorkingDir: root,
    entryPoints: sdkEntries,
    bundle: true,
    platform: 'node',
    packages: 'external',
    format,
    target: 'node18',
    tsconfig: path.join(root, 'tsconfig.json'),
    outdir: dist,
    outExtension: { '.js': extension },
    splitting: format === 'esm',
    sourcemap: 'external',
    define: { TSUP_FORMAT: JSON.stringify(format) },
    plugins: [{
      name: 'preserve-sdk-builtin-spelling',
      setup(api) {
        api.onResolve({ filter: /^node:/ }, args => {
          const bare = args.path.slice(5);
          assert(isBuiltin(bare), args.path);
          return { path: bare, external: true };
        });
      },
    }],
    ...(format === 'esm' ? { banner: { js: esmBanner } } : {}),
    write: false,
    metafile: true,
    logLevel: 'error',
  });
  for (const input of Object.keys(result.metafile.inputs)) {
    assert(!input.split('/').includes('node_modules'), input);
  }
  const emitted = new Set(result.outputFiles.map(item => item.path));
  for (const file of result.outputFiles) {
    assert(path.dirname(file.path) === dist && !outputs.has(file.path), file.path);
    if (file.path.endsWith('.map')) {
      outputs.set(file.path, file.contents);
    } else {
      assert(file.path.endsWith(extension) && emitted.has(file.path + '.map'));
      outputs.set(file.path, file.text + '//# sourceMappingURL=' + path.basename(file.path) + '.map\n');
    }
  }
  return { inputs: Object.keys(result.metafile.inputs), outputs: Object.keys(result.metafile.outputs) };
}

async function main() {
  assert.equal(esbuild.version, pkg.devDependencies.esbuild);
  assert.equal(ts.version, '5.9.3');
  assert(!fs.lstatSync(dist, { throwIfNoEntry: false }), 'use a fresh build directory');
  const outputs = new Map();
  emitDeclarations(outputs);
  const modes = {};
  try {
    modes.cjs = await bundle('cjs', outputs);
    modes.esm = await bundle('esm', outputs);
  } finally {
    await esbuild.stop();
  }
  for (const [file, body] of outputs) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, body, { flag: 'wx' });
  }
  process.stdout.write(JSON.stringify({ esbuild: esbuild.version, typescript: ts.version,
    target: 'node18', outputFiles: outputs.size, modes }) + '\n');
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
