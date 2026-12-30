@@ minggu Proyek web
Menyiapkan proyek sungguhan di laptop, memuat konten dari JSON, lalu membuat escape room kartu lengkap dan memasangnya online.

@@ vite-dan-deploy
# Proyek di laptop dan deploy

**Tujuan:** memindahkan kode dari editor ini ke proyek sungguhan yang bisa dibuka orang lain.

## Membuat proyek

Kamu membutuhkan [Node.js](https://nodejs.org/) versi LTS. Lalu di terminal:

```bash
npm create vite@latest toko-jam -- --template react
cd toko-jam
npm install
npm run dev
```

Buka alamat yang muncul di terminal, biasanya `http://localhost:5173`. Setiap kali berkas disimpan, halaman ikut berubah.

## Isi proyek

| Berkas | Fungsinya |
|---|---|
| `index.html` | Satu-satunya halaman HTML. Isinya `<div id="root">` |
| `src/main.jsx` | Menempelkan `<App />` ke `root` |
| `src/App.jsx` | Komponen utama. Mulai dari sini |
| `public/` | Gambar, suara, dan JSON yang diakses langsung |
| `package.json` | Daftar paket dan perintah |

## Susunan yang disarankan untuk game

```text
src/
  konten/tokoJam.js      data: kartu, kode, petunjuk
  game/reducer.js        aturan, tanpa React
  game/reducer.test.js   tes aturan
  komponen/Kartu.jsx
  komponen/Gembok.jsx
  komponen/Timer.jsx
  App.jsx                menyatukan semuanya
```

Pembagian ini mengikuti pembagian kerja: penulis konten mengubah `konten/`, desainer melihat `komponen/`, dan aturan tetap aman di `game/`.

Kode dari editor situs ini bisa langsung ditempel ke `App.jsx`. Yang tidak ikut adalah class seperti `kartu` dan `meja`, jadi tulis CSS-nya di `src/index.css`:

```css
.meja { display: flex; flex-wrap: wrap; gap: 12px; }
.kartu { width: 150px; min-height: 96px; padding: 12px; border: 2px solid #0f4a5c; border-radius: 12px; background: #fff; text-align: left; }
.kartu.tertutup { background: #0f4a5c; color: #fff; }
.kartu.dipilih { outline: 4px solid #f2b632; }
```

## Mengetes reducer

Reducer adalah fungsi biasa, jadi mudah dites. Pasang Vitest dengan `npm install -D vitest`, lalu:

```js
import { expect, test } from 'vitest'
import { reducer, AWAL } from './reducer.js'

test('jawaban salah menambah hitungan salah', () => {
  const game = reducer(AWAL, { type: 'salah' })
  expect(game.salah).toBe(1)
})
```

Jalankan dengan `npx vitest`.

## Memasang online dengan Firebase Hosting

```bash
npm run build                 # hasilnya di folder dist/
npm install -g firebase-tools
firebase login
firebase init hosting         # folder publik: dist, single-page app: yes
firebase deploy --only hosting
```

> Saat ditanya apakah `dist/index.html` boleh ditimpa, jawab **tidak**. Kalau terlanjur, jalankan `npm run build` lagi.

Alternatif lain adalah Vercel: hubungkan repo GitHub, dan setiap push langsung dipasang.

**Jangan menaruh rahasia di kode React.** Semua yang masuk ke `dist/` bisa dibaca pengunjung, termasuk variabel berawalan `VITE_`.

```kuis
? Di mana kode gembok dan cerita sebaiknya ditulis?
- `App.jsx`
+ `src/konten/`
- `src/komponen/Kartu.jsx`
> Konten yang terpisah bisa diganti untuk klien lain tanpa menyentuh komponen.

? Folder mana yang dipasang ke hosting?
- `src/`
- `node_modules/`
+ `dist/`
> `npm run build` mengubah kode di `src/` menjadi berkas siap pakai di `dist/`.
```

## Latihan di laptop

- [ ] Buat proyek `toko-jam` dan jalankan.
- [ ] Tempel kunci tugas 4 ke `App.jsx`, tambahkan CSS, dan pastikan tampil.
- [ ] Pindahkan data `PUZZLE` ke `src/konten/puzzle.js`, lalu impor.
- [ ] Pindahkan reducer ke `src/game/reducer.js` dan tulis dua tes.
- [ ] Pasang online, lalu buka dari HP.

**Kunci untuk langkah 3 dan 4:**

```js
// src/konten/puzzle.js
export const PUZZLE = { /* isi dari tugas 4 */ }

// src/game/reducer.js
export const TINGKAT = [ /* isi dari tugas 4 */ ]
export const AWAL = { waktu: 600, dibuka: {} }
export function reducer(game, aksi) { /* isi dari tugas 4 */ }

// src/App.jsx
import { useReducer, useState } from 'react'
import { PUZZLE } from './konten/puzzle.js'
import { AWAL, TINGKAT, reducer } from './game/reducer.js'

// src/game/reducer.test.js
import { expect, test } from 'vitest'
import { AWAL, reducer } from './reducer.js'

const minta = { type: 'mintaPetunjuk', puzzle: 'laci' }

test('petunjuk pertama gratis', () => {
  expect(reducer(AWAL, minta).waktu).toBe(600)
})
test('petunjuk kedua mengurangi 120 detik', () => {
  expect(reducer(reducer(AWAL, minta), minta).waktu).toBe(480)
})
```

**Referensi:** [Panduan Vite](https://vite.dev/guide/), [Panduan Vitest](https://vitest.dev/guide/), [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) untuk mengetes komponen, [Deploy situs statis](https://vite.dev/guide/static-deploy), [Memulai Firebase Hosting](https://firebase.google.com/docs/hosting/quickstart), [Instalasi React](https://react.dev/learn/installation).

@@ memuat-konten
# Memuat konten dari JSON

**Tujuan:** mengambil isi game dari berkas atau CMS, termasuk saat jaringannya lambat atau gagal.

Kalau konten berada di dalam kode, mengganti satu kata berarti build dan deploy ulang. Kalau kontennya berupa JSON yang dimuat saat game dibuka, penulis konten bisa mengubahnya sendiri.

## Tiga keadaan

Data dari jaringan selalu punya tiga keadaan: **memuat**, **gagal**, dan **siap**. Simpan sebagai satu state, seperti fase game.

```jsx contoh
import { useEffect, useState } from 'react'

function useKonten(url) {
  const [hasil, setHasil] = useState(null)

  useEffect(() => {
    let batal = false

    async function muat() {
      try {
        const jawaban = await fetch(url)
        if (!jawaban.ok) throw new Error(`Status ${jawaban.status}`)
        const konten = await jawaban.json()
        if (!batal) setHasil({ url, status: 'siap', konten })
      } catch (e) {
        if (!batal) setHasil({ url, status: 'gagal', pesan: e.message })
      }
    }
    muat()
    return () => { batal = true }
  }, [url])

  // Hasil milik alamat lain berarti yang baru belum datang.
  return hasil?.url === url ? hasil : { status: 'memuat' }
}

export default function Pilih() {
  const [nama, setNama] = useState('toko-jam')
  const { status, konten, pesan } = useKonten(`/konten/${nama}.json`)

  return (
    <>
      <div className="baris">
        <button onClick={() => setNama('toko-jam')}>Toko jam</button>
        <button onClick={() => setNama('email-palsu')}>Email palsu</button>
        <button onClick={() => setNama('tidak-ada')}>Konten yang tidak ada</button>
      </div>
      {status === 'memuat' && <p role="status">Memuat game...</p>}
      {status === 'gagal' && <p role="alert" className="salah">Game tidak bisa dimuat ({pesan}).</p>}
      {status === 'siap' && (
        <>
          <h2>{konten.judul}</h2>
          <ul>{konten.kartu.map((k) => <li key={k.nomor}>{k.nomor}. {k.judul}</li>)}</ul>
        </>
      )}
    </>
  )
}
```

## Status memuat dihitung, bukan disimpan

Hasil disimpan bersama alamatnya. Kalau alamatnya sudah berganti, hasil lama tidak cocok lagi, jadi statusnya pasti "memuat". Cara ini menghindari `setHasil({ status: 'memuat' })` di awal effect, yang membuat layar digambar dua kali dan ditolak aturan lint resmi React.

## Kenapa ada variabel `batal`

Pemain menekan "Toko jam", lalu cepat menekan "Email palsu". Dua permintaan berjalan, dan jawabannya bisa datang **terbalik**. Tanpa `batal`, jawaban lama yang terlambat menimpa yang baru. Fungsi pembersih menandai permintaan lama supaya hasilnya diabaikan.

## Jangan langsung percaya

JSON dari CMS adalah data dari luar. Jalankan `periksaKonten` dari [konten sebagai data](#/konten-sebagai-data) setelah memuat, dan tampilkan pesan yang jelas kalau ada masalah. Ketahuan di layar pembuka jauh lebih baik daripada macet di menit ke-20.

Di proyek Vite, letakkan berkasnya di `public/konten/toko-jam.json`. Untuk aplikasi yang banyak mengambil data, pustaka seperti TanStack Query mengurus cache dan percobaan ulang. Untuk satu berkas konten, hook di atas sudah cukup.

```kuis
? Server menjawab 404. Apa yang dilakukan `fetch`?
- Melempar error yang bisa ditangkap dengan `catch`
+ Memberi jawaban dengan `ok` bernilai `false`
- Mencoba lagi
> Karena itu `if (!jawaban.ok) throw ...` harus ditulis sendiri.

? Apa gunanya `return () => { batal = true }`?
- Menghentikan server supaya tidak mengirim jawaban
+ Mengabaikan jawaban lama yang datang terlambat
- Mengosongkan layar
> Tanpa itu, konten yang tampil bisa berbeda dari pilihan terakhir pemain.
```

## Latihan

Lengkapi layar pembuka. Saat memuat tampilkan "Memuat game...". Kalau gagal (jaringan putus atau status bukan 200-an), tampilkan "Game tidak bisa dimuat" dan tombol "Coba lagi" yang benar-benar memuat ulang. Kalau berhasil, tampilkan judul konten di `<h1>` dan "3 kartu".

```jsx latihan
import { useEffect, useState } from 'react'

const URL_KONTEN = '/konten/toko-jam.json'

export default function Pembuka() {
  return <p>Belum jadi</p>
}
```

```cek
const asli = window.fetch
// Jawaban baru datang saat lepas() dipanggil, jadi keadaan memuat bisa diperiksa tanpa berlomba dengan waktu.
let lepas = () => {}
const jawab = (ok, isi) => () => new Promise((r) => { lepas = () => r({ ok, status: ok ? 200 : 500, json: async () => isi }) })
const kontenUji = { judul: 'Konten uji', kartu: [{ nomor: 1 }, { nomor: 2 }] }
await sampai(() => semua('h1').length, 8000)
cek('Konten asli tampil', semua('h1')[0]?.textContent === 'Rahasia Toko Jam' && ada('3 kartu'))
window.fetch = jawab(false, {})
await muatUlang()
cek('Pesan memuat tampil', ada('Memuat game...'))
lepas()
cek('Status 500 dianggap gagal', await sampai(() => ada('Game tidak bisa dimuat') && !ada('Memuat game...'), 2000))
window.fetch = async () => { throw new TypeError('jaringan putus') }
await klik('Coba lagi')
cek('Jaringan putus ditangani', await sampai(() => ada('Game tidak bisa dimuat'), 2000))
window.fetch = jawab(true, kontenUji)
await klik('Coba lagi')
cek('Coba lagi kembali memuat', ada('Memuat game...') && !ada('tidak bisa dimuat'))
lepas()
cek('Berhasil setelah dicoba lagi', await sampai(() => ada('Konten uji') && ada('2 kartu'), 2000))
window.fetch = asli
```

```jsx kunci
import { useEffect, useState } from 'react'

const URL_KONTEN = '/konten/toko-jam.json'

export default function Pembuka() {
  const [hasil, setHasil] = useState({ status: 'memuat' })
  const [percobaan, setPercobaan] = useState(1)

  useEffect(() => {
    let batal = false

    async function muat() {
      try {
        const jawaban = await fetch(URL_KONTEN)
        if (!jawaban.ok) throw new Error(`Status ${jawaban.status}`)
        const konten = await jawaban.json()
        if (!batal) setHasil({ status: 'siap', konten })
      } catch {
        if (!batal) setHasil({ status: 'gagal' })
      }
    }
    muat()
    return () => { batal = true }
  }, [percobaan])

  function cobaLagi() {
    setHasil({ status: 'memuat' })
    setPercobaan((n) => n + 1)
  }

  if (hasil.status === 'memuat') return <p role="status">Memuat game...</p>
  if (hasil.status === 'gagal')
    return (
      <>
        <p role="alert">Game tidak bisa dimuat</p>
        <button onClick={cobaLagi}>Coba lagi</button>
      </>
    )
  return (
    <>
      <h1>{hasil.konten.judul}</h1>
      <p>{`${hasil.konten.kartu.length} kartu`}</p>
    </>
  )
}
```

`percobaan` tidak pernah ditampilkan. Tugasnya hanya menjadi ketergantungan yang berubah, supaya effect berjalan lagi. Status memuat diatur di `cobaLagi` karena penyebabnya adalah klik pemain.

**Referensi:** [Mengambil data di effect](https://react.dev/learn/synchronizing-with-effects#fetching-data), [Async/await](https://javascript.info/async-await).

@@ proyek-web
# Proyek web: Rahasia Toko Jam

Buat escape room kartu lengkap. Kontennya sudah disediakan. Tugasmu membuat mesin dan tampilannya.

Sisihkan sekitar 6 jam. Kerjakan bertahap dan pastikan tiap tahap berjalan sebelum lanjut.

## Aturan

1. Layar pembuka menampilkan judul dan tombol "Mulai". Waktunya 15 menit.
2. Di meja ada kartu yang sudah terbuka, berupa tombol berisi nomor dan judul. Klik kartu untuk melihat isinya di panel.
3. Panel menampilkan tombol "Ambil 12" untuk tiap nomor di `terlihat` yang belum diambil. Kartu yang baru diambil langsung aktif.
4. Kartu dengan `kode` punya form dengan tombol "Buka". Kode benar membuka kartu di `membuka`.
5. Kartu berjenis `benda` punya tombol "Pakai pada Peti besi" untuk tiap gembok terbuka yang belum terpecahkan. Pasangan yang benar ada di `gabungan`.
6. Jawaban atau gabungan salah mengurangi 1, 2, lalu 3 menit untuk seterusnya.
7. Petunjuk per gembok: "Petunjuk 1" gratis, "Petunjuk 2" -2 menit, "Jawaban" -5 menit.
8. Memecahkan gembok dengan `akhir: true` berarti menang: tampil "Kalian berhasil keluar". Waktu habis menampilkan "Waktu habis". Keduanya punya tombol "Main lagi".
9. Kemajuan bertahan setelah halaman dimuat ulang.

## Tahapan

1. **Tampilan diam:** tampilkan kartu 1 dari data, dan panelnya.
2. **Reducer:** `mulai` dan `ambil`. Coba ambil kartu 12 dan 27.
3. **Gembok:** aksi `jawab`, penalti, dan pesan.
4. **Gabungan:** aksi `gabung`.
5. **Timer:** simpan waktu selesai, bukan sisa waktu.
6. **Petunjuk, menang, dan habis.**
7. **Simpan** ke localStorage.

Waktu sekarang tidak boleh dibaca di dalam reducer karena reducer harus murni. Kirim lewat aksi: `kirim({ type: 'mulai', kini: Date.now() })`.

```jsx latihan
import { useEffect, useReducer, useState } from 'react'

const KONTEN = {
  judul: 'Rahasia Toko Jam',
  pembuka: 'Pintu toko terkunci di belakang kalian. Pemilik lama meninggalkan jalan keluar bagi yang bisa membaca jamnya.',
  menit: 15,
  mulai: [1],
  kartu: [
    { nomor: 1, jenis: 'tempat', judul: 'Ruang depan', isi: 'Jam dinding (12) berhenti. Ada laci (27) di meja dan peti besi (40) di sudut.', terlihat: [12, 27, 40] },
    { nomor: 12, jenis: 'info', judul: 'Jam dinding', isi: 'Jarum pendek sedikit melewati 8. Jarum panjang tepat di angka 3.' },
    { nomor: 27, jenis: 'gembok', judul: 'Laci', isi: 'Empat roda angka. Ada ukiran: "Saat waktu berhenti."', kode: '0815', membuka: [31, 33],
      petunjuk: ['Cari benda di ruangan yang waktunya berhenti.', 'Baca jam dinding sebagai jam dan menit.', '0815'] },
    { nomor: 31, jenis: 'benda', judul: 'Kunci berkarat', isi: 'Berat dan tua. Cocok untuk sesuatu dari besi.' },
    { nomor: 33, jenis: 'info', judul: 'Surat pemilik', isi: 'Jam yang mati tidak perlu dihitung.' },
    { nomor: 40, jenis: 'gembok', judul: 'Peti besi', isi: 'Hanya ada lubang kunci.', membuka: [45],
      petunjuk: ['Peti ini tidak memakai angka.', 'Ada benda di dalam laci.', 'Pakai kunci berkarat pada peti.'] },
    { nomor: 45, jenis: 'tempat', judul: 'Bengkel', isi: 'Di rak: jam hijau berdetak menunjuk 9, jam merah berdetak menunjuk 7, jam hitam mati menunjuk 4, jam biru berdetak menunjuk 2. Ada catatan (50) dan pintu belakang (52).', terlihat: [50, 52] },
    { nomor: 50, jenis: 'info', judul: 'Catatan kerja', isi: 'Periksa dari angka terbesar ke terkecil. Terakhir, tulis berapa jam yang masih berdetak.' },
    { nomor: 52, jenis: 'gembok', judul: 'Pintu belakang', isi: 'Empat angka lagi, lalu bebas.', kode: '9723', akhir: true, membuka: [],
      petunjuk: ['Pakai jam di bengkel dan catatan kerja.', 'Abaikan jam yang mati, lalu urutkan dari besar.', '9723'] },
  ],
  gabungan: [{ kartu: [31, 40] }],
}

export default function Game() {
  return <h1>{KONTEN.judul}</h1>
}
```

```cek
const detik = () => { const m = teks().match(/(\d+):(\d\d)/); return m ? m[1] * 60 + Number(m[2]) : NaN }
const sekitar = (n) => Math.abs(detik() - n) <= 4
await klik('Mulai')
cek('Game mulai dengan waktu 15 menit', ada('Ruang depan') && sekitar(900))
cek('Judul kartu yang belum diambil tidak bocor', !ada('Bengkel') && !ada('Kunci berkarat'))
await klik('Ambil 12')
cek('Kartu baru langsung aktif', ada('Jarum pendek'))
await klik('Ruang depan'); await klik('Ambil 27')
await isi('1111'); await klik('Buka')
cek('Kode salah mengurangi 1 menit', sekitar(840))
await klik('Petunjuk 1')
cek('Petunjuk 1 gratis', ada('Cari benda di ruangan') && sekitar(840))
await klik('Petunjuk 2')
cek('Petunjuk 2 mengurangi 2 menit', ada('jam dan menit') && sekitar(720))
await isi('0815'); await klik('Buka')
cek('Laci membuka kartu 31 dan 33', ada('Kunci berkarat') && ada('Surat pemilik'))
await muatUlang()
cek('Kemajuan bertahan setelah dimuat ulang', ada('Kunci berkarat') && sekitar(720))
await klik('Ruang depan'); await klik('Ambil 40')
cek('Peti tidak punya form kode', semua('input').length === 0)
await klik('Kunci berkarat'); await klik('Pakai pada Peti besi')
cek('Kunci membuka peti', ada('Bengkel'))
await klik('Bengkel'); await klik('Ambil 52')
await isi('4972'); await klik('Buka')
cek('Salah kedua mengurangi 2 menit', sekitar(600))
await isi('9723'); await klik('Buka')
cek('Menang', ada('Kalian berhasil keluar'))
await klik('Main lagi')
cek('Main lagi kembali ke pembuka', semua('button').some((b) => b.textContent.includes('Mulai')))
await klik('Mulai'); await klik('Ambil 27')
const salah = async (n) => { for (let i = 0; i < n; i++) { await isi('1111'); await klik('Buka') } }
await salah(3)
cek('Salah ketiga mengurangi 3 menit', sekitar(540))
await salah(3)
cek('Waktu habis mengakhiri game', await sampai(() => ada('Waktu habis')))
```

```jsx kunci
import { useEffect, useReducer, useState } from 'react'

const KONTEN = {
  judul: 'Rahasia Toko Jam',
  pembuka: 'Pintu toko terkunci di belakang kalian. Pemilik lama meninggalkan jalan keluar bagi yang bisa membaca jamnya.',
  menit: 15,
  mulai: [1],
  kartu: [
    { nomor: 1, jenis: 'tempat', judul: 'Ruang depan', isi: 'Jam dinding (12) berhenti. Ada laci (27) di meja dan peti besi (40) di sudut.', terlihat: [12, 27, 40] },
    { nomor: 12, jenis: 'info', judul: 'Jam dinding', isi: 'Jarum pendek sedikit melewati 8. Jarum panjang tepat di angka 3.' },
    { nomor: 27, jenis: 'gembok', judul: 'Laci', isi: 'Empat roda angka. Ada ukiran: "Saat waktu berhenti."', kode: '0815', membuka: [31, 33],
      petunjuk: ['Cari benda di ruangan yang waktunya berhenti.', 'Baca jam dinding sebagai jam dan menit.', '0815'] },
    { nomor: 31, jenis: 'benda', judul: 'Kunci berkarat', isi: 'Berat dan tua. Cocok untuk sesuatu dari besi.' },
    { nomor: 33, jenis: 'info', judul: 'Surat pemilik', isi: 'Jam yang mati tidak perlu dihitung.' },
    { nomor: 40, jenis: 'gembok', judul: 'Peti besi', isi: 'Hanya ada lubang kunci.', membuka: [45],
      petunjuk: ['Peti ini tidak memakai angka.', 'Ada benda di dalam laci.', 'Pakai kunci berkarat pada peti.'] },
    { nomor: 45, jenis: 'tempat', judul: 'Bengkel', isi: 'Di rak: jam hijau berdetak menunjuk 9, jam merah berdetak menunjuk 7, jam hitam mati menunjuk 4, jam biru berdetak menunjuk 2. Ada catatan (50) dan pintu belakang (52).', terlihat: [50, 52] },
    { nomor: 50, jenis: 'info', judul: 'Catatan kerja', isi: 'Periksa dari angka terbesar ke terkecil. Terakhir, tulis berapa jam yang masih berdetak.' },
    { nomor: 52, jenis: 'gembok', judul: 'Pintu belakang', isi: 'Empat angka lagi, lalu bebas.', kode: '9723', akhir: true, membuka: [],
      petunjuk: ['Pakai jam di bengkel dan catatan kerja.', 'Abaikan jam yang mati, lalu urutkan dari besar.', '9723'] },
  ],
  gabungan: [{ kartu: [31, 40] }],
}

// ---------- Mesin: tidak tahu apa pun tentang React ----------

const MENIT = 60_000
const PETUNJUK = [
  { label: 'Petunjuk 1 (gratis)', harga: 0 },
  { label: 'Petunjuk 2 (-2 menit)', harga: 2 },
  { label: 'Jawaban (-5 menit)', harga: 5 },
]
const AWAL = { fase: 'pembuka', selesai: 0, salah: 0, terbuka: [], terpecahkan: [], petunjuk: {}, pesan: '' }

const cari = (nomor) => KONTEN.kartu.find((k) => k.nomor === nomor)
const tambah = (daftar, baru) => [...new Set([...daftar, ...baru])]

function pecahkan(game, kartu) {
  return {
    ...game,
    fase: kartu.akhir ? 'menang' : 'main',
    terpecahkan: tambah(game.terpecahkan, [kartu.nomor]),
    terbuka: tambah(game.terbuka, kartu.membuka),
    pesan: `${kartu.judul} terbuka. Kartu baru: ${kartu.membuka.join(', ')}`,
  }
}

function hukum(game) {
  const salah = game.salah + 1
  const menit = Math.min(salah, 3)
  return { ...game, salah, selesai: game.selesai - menit * MENIT, pesan: `Salah. Waktu berkurang ${menit} menit.` }
}

function reducer(game, aksi) {
  if (aksi.type === 'mulai')
    return { ...AWAL, fase: 'main', selesai: aksi.kini + KONTEN.menit * MENIT, terbuka: KONTEN.mulai }
  if (aksi.type === 'ulang') return AWAL
  if (game.fase !== 'main') return game

  switch (aksi.type) {
    case 'ambil': {
      const terlihat = game.terbuka.some((n) => cari(n).terlihat?.includes(aksi.nomor))
      return terlihat ? { ...game, terbuka: tambah(game.terbuka, [aksi.nomor]), pesan: '' } : game
    }
    case 'jawab': {
      const kartu = cari(aksi.nomor)
      return aksi.kode === kartu.kode ? pecahkan(game, kartu) : hukum(game)
    }
    case 'gabung': {
      const cocok = KONTEN.gabungan.some((g) => g.kartu.includes(aksi.benda) && g.kartu.includes(aksi.gembok))
      return cocok ? pecahkan(game, cari(aksi.gembok)) : hukum(game)
    }
    case 'petunjuk': {
      const jumlah = game.petunjuk[aksi.nomor] ?? 0
      if (jumlah >= PETUNJUK.length) return game
      return {
        ...game,
        selesai: game.selesai - PETUNJUK[jumlah].harga * MENIT,
        petunjuk: { ...game.petunjuk, [aksi.nomor]: jumlah + 1 },
      }
    }
    case 'habis':
      return { ...game, fase: 'habis' }
    default:
      throw new Error(`Aksi tidak dikenal: ${aksi.type}`)
  }
}

const KUNCI = 'toko-jam-v1'
function muat() {
  try {
    return JSON.parse(localStorage.getItem(KUNCI)) ?? AWAL
  } catch {
    return AWAL
  }
}

// ---------- Tampilan ----------

function Timer({ selesai, saatHabis }) {
  const [kini, setKini] = useState(() => Date.now())
  const sisa = Math.max(0, Math.ceil((selesai - kini) / 1000))
  const habis = sisa === 0

  useEffect(() => {
    const id = setInterval(() => setKini(Date.now()), 250)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    if (habis) saatHabis()
  }, [habis, saatHabis])

  return <strong>{`${Math.floor(sisa / 60)}:${String(sisa % 60).padStart(2, '0')}`}</strong>
}

function FormKode({ saatKirim }) {
  const [kode, setKode] = useState('')
  return (
    <form className="baris" onSubmit={(e) => { e.preventDefault(); saatKirim(kode); setKode('') }}>
      <label>
        Kode{' '}
        <input value={kode} size={6} inputMode="numeric" autoComplete="off"
          onChange={(e) => setKode(e.target.value.replace(/\D/g, '').slice(0, 4))} />
      </label>
      <button disabled={kode.length < 4}>Buka</button>
    </form>
  )
}

function Petunjuk({ kartu, jumlah, saatMinta }) {
  return (
    <>
      <ol>{kartu.petunjuk.slice(0, jumlah).map((p) => <li key={p}>{p}</li>)}</ol>
      {jumlah < PETUNJUK.length && <button onClick={saatMinta}>{PETUNJUK[jumlah].label}</button>}
    </>
  )
}

function Panel({ kartu, game, kirim, saatAmbil }) {
  const belumDiambil = (kartu.terlihat ?? []).filter((n) => !game.terbuka.includes(n))
  const terkunci = kartu.jenis === 'gembok' && !game.terpecahkan.includes(kartu.nomor)
  const target = kartu.jenis !== 'benda' ? [] : game.terbuka
    .map(cari)
    .filter((k) => k.jenis === 'gembok' && !game.terpecahkan.includes(k.nomor))

  return (
    <section>
      <h2>{kartu.judul}</h2>
      <p>{kartu.isi}</p>
      <div className="baris">
        {belumDiambil.map((n) => <button key={n} onClick={() => saatAmbil(n)}>{`Ambil ${n}`}</button>)}
        {target.map((k) => (
          <button key={k.nomor} onClick={() => kirim({ type: 'gabung', benda: kartu.nomor, gembok: k.nomor })}>
            {`Pakai pada ${k.judul}`}
          </button>
        ))}
      </div>
      {terkunci && kartu.kode && (
        <FormKode key={kartu.nomor} saatKirim={(kode) => kirim({ type: 'jawab', nomor: kartu.nomor, kode })} />
      )}
      {terkunci && (
        <Petunjuk kartu={kartu} jumlah={game.petunjuk[kartu.nomor] ?? 0}
          saatMinta={() => kirim({ type: 'petunjuk', nomor: kartu.nomor })} />
      )}
    </section>
  )
}

const kirimHabis = { type: 'habis' }

export default function Game() {
  const [game, kirim] = useReducer(reducer, null, muat)
  const [aktif, setAktif] = useState(KONTEN.mulai[0])

  useEffect(() => {
    localStorage.setItem(KUNCI, JSON.stringify(game))
  }, [game])

  if (game.fase === 'pembuka')
    return (
      <>
        <h1>{KONTEN.judul}</h1>
        <p>{KONTEN.pembuka}</p>
        <button onClick={() => { setAktif(KONTEN.mulai[0]); kirim({ type: 'mulai', kini: Date.now() }) }}>Mulai</button>
      </>
    )

  if (game.fase !== 'main')
    return (
      <>
        <h1>{game.fase === 'menang' ? 'Kalian berhasil keluar' : 'Waktu habis'}</h1>
        <p>Salah menjawab: {game.salah} kali.</p>
        <button onClick={() => kirim({ type: 'ulang' })}>Main lagi</button>
      </>
    )

  return (
    <>
      <p>Sisa waktu <Timer selesai={game.selesai} saatHabis={() => kirim(kirimHabis)} /></p>
      <div className="meja">
        {game.terbuka.map(cari).map((k) => (
          <button key={k.nomor} aria-pressed={k.nomor === aktif}
            className={k.nomor === aktif ? 'kartu dipilih' : 'kartu'} onClick={() => setAktif(k.nomor)}>
            <div className="nomor">{k.nomor}</div>
            {k.judul}
          </button>
        ))}
      </div>
      <p role="status">{game.pesan}</p>
      <Panel kartu={cari(aktif)} game={game} kirim={kirim}
        saatAmbil={(n) => { kirim({ type: 'ambil', nomor: n }); setAktif(n) }} />
    </>
  )
}
```

## Penilaian

| Bagian | Bobot | Dianggap baik kalau |
|---|---|---|
| Aturan game | 35 | Semua pemeriksaan lolos |
| Konten terpisah | 20 | Cerita bisa diganti tanpa menyentuh komponen dan reducer |
| Struktur kode | 20 | Reducer murni, komponen kecil, state tidak ganda |
| Pengalaman pemain | 15 | Pesan jelas, bisa dipakai di HP dan dengan keyboard |
| Dicoba orang | 10 | Satu orang bermain sampai selesai, dan kamu mencatat di mana ia bingung |

## Pembahasan

- **Waktu tetap berjalan saat halaman ditutup**, karena yang disimpan adalah waktu selesai. Untuk game tim ini adil. Kalau kamu ingin waktunya berhenti, simpan sisa waktunya saat halaman ditutup.
- **Penalti hanya menggeser `selesai`.** Timer tidak perlu tahu penyebabnya.
- **`fase !== 'main'` diperiksa di awal**, sehingga klik terlambat setelah game berakhir tidak berpengaruh.

## Pengembangan

- [ ] Layar refleksi setelah menang: tiap gembok beserta alasannya.
- [ ] Pindahkan `KONTEN` ke berkas JSON dan muat dengan hook dari [materi memuat konten](#/memuat-konten).
- [ ] Gambar ruangan dan bunyi gembok dari minggu 5.
- [ ] Dua bahasa dengan context.
- [ ] Petunjuk 1 baru tersedia dua menit setelah gembok terbuka.
- [ ] Pasang online dan minta tiga orang mencoba.

**Referensi:** [Berpikir dengan React](https://react.dev/learn/thinking-in-react), [Tutorial tic-tac-toe versi Indonesia](https://id.react.dev/learn/tutorial-tic-tac-toe) sebagai pembanding game yang lebih kecil.
