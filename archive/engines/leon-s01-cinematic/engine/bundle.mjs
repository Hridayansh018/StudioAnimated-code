// Bundle engine/entry.tsx into src/05_sheets_engine.js using esbuild from kratos-recap-animation.
import { createRequire } from 'module';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dir = dirname(fileURLToPath(import.meta.url));
const root = dirname(__dir);
const require = createRequire(import.meta.url);
const esbuild = require(join(dirname(root), 'kratos-recap-animation', 'node_modules', 'esbuild'));

await esbuild.build({
  entryPoints: [join(__dir, 'entry.tsx')],
  bundle: true,
  format: 'iife',
  outfile: join(root, 'src', '05_sheets_engine.js'),
  jsx: 'automatic',
  jsxImportSource: join(__dir, 'shims'),
  alias: {
    react: join(__dir, 'shims', 'react.ts'),
    'react/jsx-runtime': join(__dir, 'shims', 'jsx-runtime.ts'),
    remotion: join(__dir, 'shims', 'remotion.ts'),
  },
  minify: true,
  target: 'es2020',
  logLevel: 'info',
});
console.log('Bundled src/05_sheets_engine.js cleanly.');
