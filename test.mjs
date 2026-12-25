// Menjalankan semua contoh, latihan, dan kunci di browser sungguhan.
// Sebagian saja: node test.mjs minggu4 minggu5
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { marked } from 'marked'
import puppeteer from 'puppeteer-core'
import { ambilBlok, bacaCentang, bacaKuis, bacaMateri, KUNCI } from './src/materi.js'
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
  const blok = ambilBlok(marked.lexer(p.md), p.slug)
  const kunciSimpanan = [...blok.map((b) => b.id), ...bacaCentang(p.md)]
  if (new Set(kunciSimpanan).size !== kunciSimpanan.length) gagal.push(`${p.slug}: kunci simpanan kembar`)
  blok.forEach((b, i) => {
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
const browser = await puppeteer.launch({
  executablePath: jalur,
  args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'], // hasil tes tidak bergantung pada internet
})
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

// Tombol dan simpanan situs, lewat halaman sungguhan.
const LATIHAN = 'section.editor[aria-label=Latihan]'
const harap = (nama, benar) => benar || gagal.push(`situs: ${nama}`)
async function buka(slug, { konteks, simpanan, setuju = true } = {}) {
  konteks ??= await browser.createBrowserContext()
  const hal = await konteks.newPage()
  hal.setDefaultTimeout(10000)
  hal.on('pageerror', (e) => gagal.push(`situs: ${e.message}`))
  hal.on('dialog', (d) => (setuju ? d.accept() : d.dismiss()))
  if (simpanan) {
    await hal.goto(`${url}ikon.svg`)
    await hal.evaluate((k, s) => localStorage.setItem(k, JSON.stringify(s)), KUNCI, simpanan)
  }
  await hal.goto(`${url}#/${slug}`)
  await hal.waitForSelector(LATIHAN)
  return {
    hal,
    klik: (s) => hal.$eval(s, (e) => e.click()),
    kode: () => hal.$eval(`${LATIHAN} .cm-content`, (e) => e.innerText),
    simpanan: () => hal.evaluate((k) => JSON.parse(localStorage.getItem(k)), KUNCI),
    async cek(tombol = '.cek') {
      await hal.$eval(`${LATIHAN} ${tombol}`, (e) => e.click())
      await hal.waitForSelector(`${LATIHAN} .nilai li`)
      return hal.$$eval(`${LATIHAN} .nilai .gagal`, (e) => e.map((x) => x.textContent))
    },
    async ketik(teks) {
      await hal.focus(`${LATIHAN} .cm-content`)
      await hal.keyboard.down('Control')
      await hal.keyboard.press('Home')
      await hal.keyboard.up('Control')
      await hal.keyboard.type(teks)
    },
  }
}
const ujiSitus = [
  async () => {
    const s = await buka('proyek-rn')
    await s.cek('.muat')
    harap('cek kedua kalinya tetap lolos', (await s.cek()).length === 0)
  },
  async () => {
    const konteks = await browser.createBrowserContext()
    const [a, b] = [await buka('props', { konteks }), await buka('reducer', { konteks })]
    await a.klik('button.selesai')
    await b.klik('button.selesai')
    const { selesai } = await b.simpanan()
    harap('dua tab tidak saling menimpa', selesai.props && selesai.reducer)
  },
  async () => {
    const s = await buka('js-modul-dan-async')
    await s.klik('button.selesai')
    await s.ketik('localStorage.setItem("x", 1); localStorage.clear(); console.log("sisa", localStorage.getItem("x"));')
    await s.klik(`${LATIHAN} .jalan`)
    await s.hal.waitForFunction((l) => document.querySelector(`${l} .konsol`).innerText.includes('sisa null'), {}, LATIHAN)
    harap('localStorage.clear() tidak menghapus kemajuan', (await s.simpanan())?.selesai['js-modul-dan-async'])
  },
  async () => {
    const s = await buka('props', { setuju: false })
    await s.ketik('// jawabanku ')
    await s.klik(`${LATIHAN} .muat`)
    await s.klik(`${LATIHAN} .ulang`)
    await s.hal.reload()
    await s.hal.waitForSelector(LATIHAN)
    harap('jawaban bertahan kalau penggantian dibatalkan', (await s.kode()).includes('jawabanku'))
    await s.klik('.lewati')
    harap('tautan lompat memindahkan fokus tanpa mengubah alamat', await s.hal.evaluate(() => document.activeElement.id === 'isi' && location.hash === '#/props'))
  },
  async () => {
    const s = await buka('js-fungsi-dan-teks')
    await s.ketik('for (let i = 0; i < 1000; i++) console.log(i);')
    await s.klik(`${LATIHAN} .jalan`)
    await s.hal.waitForFunction((l) => document.querySelector(`${l} .konsol`).innerText.includes('Berhenti menampilkan'), {}, LATIHAN)
    harap('console dibatasi', (await s.hal.$$eval(`${LATIHAN} .konsol span`, (e) => e.length)) === 201)
  },
  async () => {
    const s = await buka('tugas-1', { simpanan: { selesai: { props: true }, kode: { 'tugas-1/0': '// kode lama' }, benar: { 'tugas-1/0': true }, centang: { 'tugas-1/0': true } } })
    const isi = await s.simpanan()
    harap('simpanan versi 1 dipindahkan', (await s.kode()).includes('kode lama') && isi.benar['tugas-1/latihan'] && isi.selesai.props && (await s.hal.$eval('article input[type=checkbox]', (e) => e.checked)))
  },
]
await Promise.all([
  ...Array.from({ length: 12 }, pekerja),
  ...(dites ? [] : ujiSitus.map((uji) => uji().catch((e) => gagal.push(`situs: ${e.message}`)))),
])
await browser.close()
server.close()
console.log(gagal.length ? gagal.join('\n') : `Lolos: ${total} kode dijalankan, ${pelajaran.length} halaman${dites ? '' : `, ${ujiSitus.length} alur situs`}.`)
process.exit(gagal.length ? 1 : 0)
