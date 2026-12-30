// Menjalankan semua contoh, latihan, dan kunci di browser sungguhan.
// Sebagian saja: node test.mjs minggu4 minggu5
import { readdirSync, readFileSync } from 'node:fs'
import { marked } from 'marked'
import { chromium, webkit } from 'playwright'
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

await new Promise((r) => server.listen(0, '127.0.0.1', r))
const url = `http://127.0.0.1:${server.address().port}/`
const total = kerja.length

// Hasil tes tidak bergantung pada internet.
async function konteksBaru(browser) {
  const konteks = await browser.newContext()
  await konteks.route((u) => u.protocol === 'https:', (r) => r.abort())
  return konteks
}

async function pekerja(browser, kerja, lambat) {
  const mesin = browser.browserType().name() + (lambat ? ` CPU ${lambat}x` : '')
  const konteks = await konteksBaru(browser)
  const hal = await konteks.newPage()
  if (lambat) await (await konteks.newCDPSession(hal)).send('Emulation.setCPUThrottlingRate', { rate: lambat })
  let kini
  hal.on('pageerror', (e) => kini?.galat || gagal.push(`${mesin}, error halaman: ${e.message}`))
  await hal.goto(url)
  for (let k; (k = kerja.shift()); ) {
    kini = k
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
    k = { ...k, nama: `${mesin} ${k.nama}` }
    const error = pesan.filter((p) => p.jenis === 'error' || p.jenis === 'peringatan').map((p) => p.isi)
    const hasil = pesan.find((p) => p.jenis === 'hasil')?.isi ?? []
    const belum = hasil.filter((h) => !h.lolos).map((h) => h.nama)
    if (k.harap === 'bersih' && error.length) gagal.push(`${k.nama}: ${error.join(' | ')}`)
    if (k.harap === 'error' && !error.length) gagal.push(`${k.nama}: seharusnya menampilkan error`)
    if (k.harap === 'gagal' && (!belum.length || !hasil.length)) gagal.push(`${k.nama}: sudah lolos sebelum dikerjakan`)
    if (k.harap === 'lolos' && (belum.length || !hasil.length || (error.length && !k.galat))) gagal.push(`${k.nama}: ${[...belum, ...error].join(' | ') || 'tidak ada hasil'}`)
  }
}

// Tombol dan simpanan situs, lewat halaman sungguhan.
const LATIHAN = 'section.editor[aria-label=Latihan]'
async function buka(browser, slug, { konteks, simpanan, setuju = true } = {}) {
  konteks ??= await konteksBaru(browser)
  const hal = await konteks.newPage()
  hal.setDefaultTimeout(10000)
  hal.on('pageerror', (e) => gagal.push(`situs: ${e.message}`))
  hal.on('dialog', (d) => (setuju ? d.accept() : d.dismiss()))
  if (simpanan) {
    await hal.goto(`${url}ikon.svg`)
    await hal.evaluate(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [KUNCI, simpanan])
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
      await hal.keyboard.press('Control+Home')
      await hal.keyboard.type(teks)
    },
  }
}
const ujiSitus = (browser, harap) => [
  async () => {
    const s = await buka(browser, 'proyek-rn')
    await s.cek('.muat')
    harap('memuat kunci tidak menandai latihan benar', !(await s.simpanan()).benar['proyek-rn/latihan'])
    harap('cek kedua kalinya tetap lolos', (await s.cek()).length === 0)
  },
  async () => {
    const konteks = await konteksBaru(browser)
    const [a, b] = [await buka(browser, 'props', { konteks }), await buka(browser, 'reducer', { konteks })]
    await a.klik('button.selesai')
    await b.klik('button.selesai')
    const { selesai } = await b.simpanan()
    harap('dua tab tidak saling menimpa', selesai.props && selesai.reducer)
  },
  async () => {
    const s = await buka(browser, 'js-modul-dan-async')
    await s.klik('button.selesai')
    await s.ketik('localStorage.setItem("x", 1); localStorage.clear(); console.log("sisa", localStorage.getItem("x"));')
    await s.klik(`${LATIHAN} .jalan`)
    await s.hal.waitForFunction((l) => document.querySelector(`${l} .konsol`).innerText.includes('sisa null'), LATIHAN)
    harap('localStorage.clear() tidak menghapus kemajuan', (await s.simpanan())?.selesai['js-modul-dan-async'])
  },
  async () => {
    const s = await buka(browser, 'props', { setuju: false })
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
    const s = await buka(browser, 'js-fungsi-dan-teks')
    await s.ketik('for (let i = 0; i < 1000; i++) console.log(i);')
    await s.klik(`${LATIHAN} .jalan`)
    await s.hal.waitForFunction((l) => document.querySelector(`${l} .konsol`).innerText.includes('Berhenti menampilkan'), LATIHAN)
    harap('console dibatasi', (await s.hal.$$eval(`${LATIHAN} .konsol span`, (e) => e.length)) === 201)
  },
  async () => {
    const s = await buka(browser, 'tugas-1', { simpanan: { selesai: { props: true }, kode: { 'tugas-1/0': '// kode lama' }, benar: { 'tugas-1/0': true }, centang: { 'tugas-1/0': true } } })
    const isi = await s.simpanan()
    harap('simpanan versi 1 dipindahkan', (await s.kode()).includes('kode lama') && isi.benar['tugas-1/latihan'] && isi.selesai.props && (await s.hal.$eval('article input[type=checkbox]', (e) => e.checked)))
  },
]

// WebKit mewakili Safari. Soal awal yang harus gagal cukup dites di satu mesin.
const mesin = [
  [await chromium.launch({ channel: process.env.CHANNEL ?? 'chrome' }), kerja, 12],
  [await webkit.launch(), kerja.filter((k) => k.harap !== 'gagal'), 6],
]
const BERWAKTU = /^(effect-dan-timer|tugas-4|custom-hook-dan-simpan|gambar-dan-gerak|tugas-5|memuat-konten|proyek-web|rn-animasi-simpan|proyek-rn|error-boundary|tes-komponen|seret-kartu)\//
const lambat = kerja.filter((k) => k.harap === 'lolos' && BERWAKTU.test(k.nama))
const alur = dites ? 0 : ujiSitus().length
// Bergantian, karena beberapa pemeriksaan memakai waktu nyata dan bisa meleset kalau CPU berebut.
for (const [browser, daftar, jumlah] of mesin) {
  const antrean = [...daftar]
  const harap = (nama, benar) => benar || gagal.push(`situs ${browser.browserType().name()}: ${nama}`)
  await Promise.all([
    ...Array.from({ length: jumlah }, () => pekerja(browser, antrean)),
    ...(dites ? [] : ujiSitus(browser, harap).map((uji) => uji().catch((e) => harap(e.message, false)))),
  ])
  // HP lambat: kunci yang bergantung pada waktu tidak boleh dinilai salah.
  if (browser.browserType() === chromium) await Promise.all([0, 1].map(() => pekerja(browser, lambat, 6)))
  await browser.close()
}
server.close()
console.log(gagal.length ? gagal.join('\n') : `Lolos: ${total} kode di Chrome dan ${mesin[1][1].length} di WebKit, ${pelajaran.length} halaman${dites ? '' : `, ${alur} alur situs`}.`)
process.exit(gagal.length ? 1 : 0)
