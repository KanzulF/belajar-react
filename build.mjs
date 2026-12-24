import { build } from 'esbuild'
import { createRequire } from 'node:module'
import { rmSync, writeFileSync } from 'node:fs'

const require = createRequire(import.meta.url)
const umum = { bundle: true, format: 'esm', minify: true, target: 'es2022', logLevel: 'warning' }

// Paket CJS tidak punya named export di ESM, jadi daftarnya ditulis dari isi paketnya.
process.env.NODE_ENV = 'development'
for (const [berkas, paket] of [
  ['react', 'react'],
  ['react-dom', 'react-dom'],
  ['react-dom-client', 'react-dom/client'],
  ['jsx-runtime', 'react/jsx-runtime'],
]) {
  const nama = Object.keys(require(paket)).filter((n) => n !== 'default')
  writeFileSync(
    `runtime/${berkas}.gen.js`,
    `import * as M from '${paket}'\nconst m = M.default ?? M\nexport default m\nexport const { ${nama.join(', ')} } = m\n`,
  )
}

for (const d of ['public/assets', 'public/runtime']) rmSync(d, { recursive: true, force: true })

await Promise.all([
  // Mode development: peringatan React (misalnya key yang hilang) memang ingin dilihat pelajar.
  build({
    ...umum,
    entryPoints: {
      react: 'runtime/react.gen.js',
      'react-dom': 'runtime/react-dom.gen.js',
      'react-dom-client': 'runtime/react-dom-client.gen.js',
      'jsx-runtime': 'runtime/jsx-runtime.gen.js',
      'react-native': 'runtime/react-native.js',
      'async-storage': 'runtime/async-storage.js',
    },
    outdir: 'public/runtime',
    splitting: true,
    define: { 'process.env.NODE_ENV': '"development"', __DEV__: 'true', global: 'globalThis' },
  }),
  build({
    ...umum,
    entryPoints: ['src/app.js', 'src/style.css', 'src/pratinjau.css'],
    outdir: 'public/assets',
    loader: { '.md': 'text' },
  }),
  build({
    ...umum,
    entryPoints: ['src/frame.js'],
    outdir: 'public/assets',
    external: ['react', 'react-dom/client'],
    define: { 'process.env.NODE_ENV': '"production"', process: '{"env":{}}' },
  }),
])
