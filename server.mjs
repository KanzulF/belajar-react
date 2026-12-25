import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const akar = fileURLToPath(new URL('public', import.meta.url))
const tipe = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.wav': 'audio/wav' }

export const server = createServer(async (req, res) => {
  const jalur = normalize(new URL(req.url, 'http://x').pathname)
  const berkas = join(akar, /^[\\/]$/.test(jalur) ? 'index.html' : jalur)
  try {
    const isi = await readFile(berkas)
    res.writeHead(200, { 'content-type': `${tipe[extname(berkas)] ?? 'application/octet-stream'}; charset=utf-8` }).end(isi)
  } catch {
    res.writeHead(404).end('Tidak ditemukan')
  }
})

if (process.argv[1] === fileURLToPath(import.meta.url))
  server.listen(4173, '127.0.0.1', () => console.log('Buka http://localhost:4173'))
