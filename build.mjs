import { build } from 'esbuild'
import { createRequire } from 'node:module'
import { readFileSync, rmSync, writeFileSync } from 'node:fs'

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

rmSync('public/runtime', { recursive: true, force: true })

const nama = (hasil) => Object.fromEntries(
  Object.entries(hasil.metafile.outputs).filter(([, o]) => o.entryPoint).map(([b, o]) => [o.entryPoint, b.replace('public', '')]),
)

// Nama berkas di public/runtime memuat hash, jadi browser boleh menyimpannya selamanya.
const panel = { ...umum, outdir: 'public/runtime', entryNames: '[name]-[hash]', metafile: true }
const [paket, bingkai] = await Promise.all([
  // Mode development: peringatan React (misalnya key yang hilang) memang ingin dilihat pelajar.
  build({
    ...panel,
    entryPoints: {
      react: 'runtime/react.gen.js',
      'react-dom': 'runtime/react-dom.gen.js',
      'react-dom-client': 'runtime/react-dom-client.gen.js',
      'jsx-runtime': 'runtime/jsx-runtime.gen.js',
      'react-native': 'runtime/react-native.js',
      'async-storage': 'runtime/async-storage.js',
    },
    splitting: true,
    define: { 'process.env.NODE_ENV': '"development"', __DEV__: 'true', global: 'globalThis' },
  }),
  build({
    ...panel,
    entryPoints: ['src/frame.js', 'src/pratinjau.css'],
    external: ['react', 'react-dom/client'],
    define: { 'process.env.NODE_ENV': '"production"', process: '{"env":{}}' },
  }),
])

const p = nama(paket)
const situs = await build({
  ...panel,
  entryPoints: ['src/app.js', 'src/style.css'],
  loader: { '.md': 'text' },
  define: {
    BERKAS: JSON.stringify({
      ...nama(bingkai),
      imports: {
        react: p['runtime/react.gen.js'],
        'react-dom': p['runtime/react-dom.gen.js'],
        'react-dom/client': p['runtime/react-dom-client.gen.js'],
        'react/jsx-runtime': p['runtime/jsx-runtime.gen.js'],
        'react-native': p['runtime/react-native.js'],
        '@react-native-async-storage/async-storage': p['runtime/async-storage.js'],
      },
    }),
  },
})

const s = nama(situs)
writeFileSync(
  'public/index.html',
  readFileSync('src/index.html', 'utf8').replace('%app%', s['src/app.js']).replace('%style%', s['src/style.css']),
)
