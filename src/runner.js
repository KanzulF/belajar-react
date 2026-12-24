const peta = JSON.stringify({
  imports: {
    react: '/runtime/react.js',
    'react-dom': '/runtime/react-dom.js',
    'react-dom/client': '/runtime/react-dom-client.js',
    'react/jsx-runtime': '/runtime/jsx-runtime.js',
    'react-native': '/runtime/react-native.js',
    '@react-native-async-storage/async-storage': '/runtime/async-storage.js',
  },
})

// Iframe sengaja satu origin supaya latihan localStorage bekerja. Aman karena kode yang
// dijalankan hanya ketikan pengguna sendiri; jangan tambahkan fitur memuat kode dari URL.
export function jalankan(wadah, { kode, cek, rn }, saatPesan) {
  const bingkai = document.createElement('iframe')
  bingkai.title = 'Hasil kode'
  if (rn) bingkai.className = 'hp'
  const dengar = (e) => {
    if (!bingkai.isConnected) return window.removeEventListener('message', dengar)
    if (e.source === bingkai.contentWindow && e.data?.belajar) saatPesan(e.data)
  }
  window.addEventListener('message', dengar)
  const data = JSON.stringify({ kode, cek }).replace(/</g, '\\u003c')
  bingkai.srcdoc = `<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<link rel="stylesheet" href="/assets/pratinjau.css"><script type="importmap">${peta}</script>
<body class="${rn ? 'rn' : ''}"><div id="root"></div><script type="application/json" id="data">${data}</script>
<script type="module" src="/assets/frame.js"></script></body></html>`
  wadah.replaceChildren(bingkai)
}
