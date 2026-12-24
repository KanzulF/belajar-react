// Menjalankan semua contoh, latihan, dan kunci di browser sungguhan.
// Sebagian saja: node test.mjs minggu4 minggu5
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { marked } from 'marked'
import puppeteer from 'puppeteer-core'
import { ambilBlok, bacaKuis, bacaMateri } from './src/materi.js'
import { server } from './server.mjs'

const baca = (f) => readFileSync(`materi/${f}`, 'utf8')
const berkas = readdirSync('materi').filter((f) => /^minggu\d+\.md$/.test(f)).sort()
const pelajaran = [{ slug: 'beranda', md: baca('beranda.md') }, ...bacaMateri(berkas.map(baca)).flatMap((m) => m.pelajaran)]
const gagal = []
const kerja = []
const pilihan = process.argv.slice(2)
const dites = pilihan.length ? new Set(bacaMateri(pilihan.map((f) => baca(`${f}.md`))).flatMap((m) => m.pelajaran.map((p) => p.slug))) : null

for (const p of pelajaran) {
  if (dites && !dites.has(p.slug)) continue
  for (const t of p.md.matchAll(/\]\(#\/([\w-]+)\)/g))
    if (!pelajaran.some((x) => x.slug === t[1])) gagal.push(`${p.slug}: tautan ke materi yang tidak ada, ${t[1]}`)
  ambilBlok(marked.lexer(p.md)).forEach((b, i) => {
    const nama = `${p.slug}/${i}`
    if (b.jenis === 'kuis') {
      for (const q of bacaKuis(b.kode))
        if (q.opsi.filter((o) => o.benar).length !== 1 || !q.alasan) gagal.push(`${nama}: kuis tidak valid, "${q.tanya}"`)
    } else if (b.jenis === 'contoh') kerja.push({ nama: `${nama} contoh`, harap: b.galat ? 'error' : 'bersih', ...b })
    else {
      if (!b.cek || !b.kunci) gagal.push(`${nama}: latihan tanpa cek atau kunci`)
      kerja.push({ nama: `${nama} soal awal`, harap: 'gagal', ...b })
      kerja.push({ nama: `${nama} kunci`, harap: 'lolos', ...b, kode: b.kunci })
    }
  })
}
if (new Set(pelajaran.map((p) => p.slug)).size !== pelajaran.length) gagal.push('Ada slug kembar')

const jalur = process.env.BROWSER_PATH ?? [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(existsSync)
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const url = `http://127.0.0.1:${server.address().port}/`
const browser = await puppeteer.launch({ executablePath: jalur })
const total = kerja.length

async function pekerja() {
  const konteks = await browser.createBrowserContext()
  const hal = await konteks.newPage()
  hal.on('pageerror', (e) => gagal.push(`Error halaman: ${e.message}`))
  await hal.goto(url)
  for (let k; (k = kerja.shift()); ) {
    const pesan = await hal.evaluate(
      (k) =>
        new Promise((selesai) => {
          localStorage.clear()
          const wadah = document.getElementById('isi')
          const pesan = []
          const batas = setTimeout(() => selesai([...pesan, { jenis: 'error', isi: 'Tidak selesai dalam 15 detik' }]), 15000)
          window.jalankanKode(wadah, k, (p) => {
            pesan.push(p)
            if (p.jenis === 'siap') setTimeout(() => (clearTimeout(batas), selesai(pesan)), 60)
          })
        }),
      { kode: k.kode, rn: k.rn, cek: k.jenis === 'latihan' ? k.cek : undefined },
    )
    const error = pesan.filter((p) => p.jenis === 'error' || p.jenis === 'peringatan').map((p) => p.isi)
    const hasil = pesan.find((p) => p.jenis === 'hasil')?.isi ?? []
    const belum = hasil.filter((h) => !h.lolos).map((h) => h.nama)
    if (k.harap === 'bersih' && error.length) gagal.push(`${k.nama}: ${error.join(' | ')}`)
    if (k.harap === 'error' && !error.length) gagal.push(`${k.nama}: seharusnya menampilkan error`)
    if (k.harap === 'gagal' && (!belum.length || !hasil.length)) gagal.push(`${k.nama}: sudah lolos sebelum dikerjakan`)
    if (k.harap === 'lolos' && (belum.length || !hasil.length || error.length)) gagal.push(`${k.nama}: ${[...belum, ...error].join(' | ') || 'tidak ada hasil'}`)
  }
}
await Promise.all(Array.from({ length: 12 }, pekerja))
await browser.close()
server.close()
console.log(gagal.length ? gagal.join('\n') : `Lolos: ${total} kode dijalankan, ${pelajaran.length} halaman.`)
process.exit(gagal.length ? 1 : 0)
