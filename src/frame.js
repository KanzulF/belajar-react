import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { transform } from 'sucrase'
import { KUNCI } from './materi.js'

const kirim = (jenis, isi) => parent.postMessage({ belajar: true, jenis, isi }, window.origin)
const catatan = []

const keTeks = (v) => {
  if (typeof v === 'string') return v
  if (v instanceof Error) return `${v.name}: ${v.message}`
  try {
    return JSON.stringify(v, (_, x) => (typeof x === 'function' ? `[fungsi ${x.name}]` : x === undefined ? 'undefined' : x), 1)?.replace(/\n\s*/g, ' ') ?? String(v)
  } catch {
    return String(v)
  }
}
// console.error dari React memakai format %s.
const susun = ([a, ...sisa]) =>
  [typeof a === 'string' ? a.replace(/%[so]/g, () => keTeks(sisa.shift())) : keTeks(a), ...sisa.map(keTeks)].join(' ').trim()

for (const jenis of ['log', 'warn', 'error']) {
  const asli = console[jenis]
  console[jenis] = (...isi) => {
    asli(...isi)
    const teks = susun(isi)
    if (teks.includes('React DevTools')) return
    if (jenis === 'log') catatan.push(teks)
    kirim(jenis === 'log' ? 'log' : 'peringatan', teks)
  }
}
window.addEventListener('error', (e) => kirim('error', e.error ? keTeks(e.error) : e.message))
window.addEventListener('unhandledrejection', (e) => kirim('error', keTeks(e.reason)))

// clear() dari kode pelajar tidak boleh ikut menghapus kemajuan belajarnya.
Storage.prototype.clear = function () {
  for (const k of Object.keys(this)) if (k !== KUNCI) this.removeItem(k)
}

// Form tanpa preventDefault akan memuat ulang panel hasil, jadi dicegah dan dijelaskan.
window.addEventListener('submit', (e) => {
  if (e.defaultPrevented) return
  e.preventDefault()
  kirim('error', 'Form ini akan memuat ulang halaman. Panggil e.preventDefault() di onSubmit.')
})

const { kode, cek } = JSON.parse(document.getElementById('data').textContent)
const akar = document.getElementById('root')
let pohon
const tunggu = (ms = 40) => new Promise((r) => setTimeout(r, ms))
const teks = () => akar.innerText
// Menunggu hasilnya, bukan waktunya: di HP lambat, waktu tetap membuat jawaban benar dinilai salah.
async function sampai(syarat, batas = 6000) {
  const akhir = Date.now() + batas
  while (!syarat()) {
    if (Date.now() > akhir) return false
    await tunggu(20)
  }
  return true
}
const namaElemen = (el) => (el.getAttribute('aria-label') ?? el.innerText).trim()

async function pasang() {
  const js = transform(kode, { transforms: ['jsx'], jsxRuntime: 'automatic', production: true }).code
  const modul = await import(URL.createObjectURL(new Blob([js], { type: 'text/javascript' })))
  if (modul.default) {
    pohon = createRoot(akar)
    pohon.render(createElement(modul.default))
    await sampai(() => akar.childElementCount, 1000)
    await tunggu(120)
  } else {
    document.body.classList.add('tanpa-layar')
  }
  return modul
}

const bantuan = {
  tunggu,
  sampai,
  teks,
  catatan,
  // innerText WebKit bisa melewatkan isi yang baru muncul, jadi elemen terdalam ikut diperiksa.
  ada: (t) => teks().includes(t) || bantuan.semua('*').some((e) => !e.children.length && e.checkVisibility() && e.textContent.includes(t)),
  semua: (s) => [...akar.querySelectorAll(s)],
  // Seperti memuat ulang halaman: state hilang, localStorage tetap ada.
  async muatUlang() {
    if (!pohon) throw new Error('Komponen belum di-export default')
    pohon.unmount()
    await pasang()
  },
  async klik(label, jeda) {
    const calon = [...akar.querySelectorAll('button,[role=button],[tabindex="0"],a')]
    const el = calon.find((e) => namaElemen(e) === label) ?? calon.find((e) => namaElemen(e).includes(label))
    if (!el) throw new Error(`Tombol "${label}" tidak ditemukan`)
    el.click()
    await tunggu(jeda)
  },
  async isi(nilai, urutan = 0) {
    const el = akar.querySelectorAll('input,textarea')[urutan]
    if (!el) throw new Error('Kolom input tidak ditemukan')
    // Lewat setter asli, karena React mengabaikan perubahan value biasa.
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, nilai)
    el.dispatchEvent(new Event('input', { bubbles: true }))
    await tunggu()
  },
}

async function periksa(kodeCek, modul) {
  const hasil = []
  const cek = (nama, lolos) => hasil.push({ nama, lolos: Boolean(lolos) })
  try {
    const nama = Object.keys(bantuan)
    const Async = (async () => {}).constructor
    await new Async('cek', 'modul', ...nama, kodeCek)(cek, modul, ...nama.map((n) => bantuan[n]))
  } catch (e) {
    hasil.push({ nama: `Pemeriksaan berhenti: ${e.message}`, lolos: false })
  }
  kirim('hasil', hasil)
}

if (cek) {
  try {
    localStorage.clear() // sisa permainan sebelumnya tidak boleh memengaruhi penilaian
  } catch {
    // Penyimpanan diblokir browser: tidak ada sisa yang perlu dibuang.
  }
}
try {
  const modul = await pasang()
  if (cek) await periksa(cek, modul)
  kirim('siap')
} catch (e) {
  kirim('error', keTeks(e).replace('Error transforming /: ', '').replace('SyntaxError: SyntaxError:', 'SyntaxError:'))
  if (cek) kirim('hasil', [{ nama: 'Kode bisa dijalankan tanpa error', lolos: false }])
  kirim('siap')
}
