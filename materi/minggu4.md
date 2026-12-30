@@ minggu Logika game
Mengatur banyak aturan sekaligus: reducer, timer, dan game yang seluruh isinya berasal dari data.

@@ reducer
# useReducer: satu tempat untuk semua aturan

**Tujuan:** mengelola keadaan game dengan satu fungsi yang mudah dites.

Satu jawaban salah mengubah banyak hal: jumlah salah, waktu, pesan, mungkin juga layar akhir. Kalau tiap hal punya `useState` sendiri dan diubah dari berbagai tombol, aturannya tersebar. Reducer mengumpulkannya.

Reducer adalah fungsi `(keadaan, aksi) => keadaanBaru`. Kamu sudah menulis bentuk ini di tugas 1.

```jsx contoh
import { useReducer } from 'react'

const AWAL = { waktu: 300, salah: 0, terbuka: [1], pesan: '' }

function reducer(game, aksi) {
  switch (aksi.type) {
    case 'ambil':
      if (game.terbuka.includes(aksi.nomor)) return game
      return { ...game, terbuka: [...game.terbuka, aksi.nomor], pesan: `Kartu ${aksi.nomor} diambil` }
    case 'salah': {
      const salah = game.salah + 1
      const penalti = Math.min(salah, 3) * 60
      return { ...game, salah, waktu: Math.max(0, game.waktu - penalti), pesan: `Waktu berkurang ${penalti} detik` }
    }
    case 'ulang':
      return AWAL
    default:
      throw new Error(`Aksi tidak dikenal: ${aksi.type}`)
  }
}

export default function Game() {
  const [game, kirim] = useReducer(reducer, AWAL)
  return (
    <>
      <p>Waktu {game.waktu} detik, salah {game.salah}, kartu {game.terbuka.join(', ')}</p>
      <div className="baris">
        <button onClick={() => kirim({ type: 'ambil', nomor: 12 })}>Ambil 12</button>
        <button onClick={() => kirim({ type: 'salah' })}>Jawab salah</button>
        <button onClick={() => kirim({ type: 'ulang' })}>Ulang</button>
      </div>
      <p role="status">{game.pesan}</p>
    </>
  )
}
```

## Aturan reducer

- **Murni.** Tidak ada timer, `fetch`, `localStorage`, atau `Math.random()` di dalamnya. React boleh memanggilnya dua kali saat pengembangan.
- **Tidak mengubah `game`.** Selalu kembalikan object baru, atau object yang sama kalau tidak ada perubahan.
- **Aksi menceritakan kejadian**, misalnya `jawab` atau `mintaPetunjuk`, bukan `setWaktu`. Reducer yang memutuskan akibatnya.
- **Aksi yang tidak dikenal melempar error**, supaya salah ketik cepat ketahuan.

## Fase game

Game biasanya punya fase: pembuka, main, menang, habis. Simpan sebagai satu nilai, bukan `sedangMain`, `sudahMenang`, dan `sudahHabis` yang bisa saling bertentangan.

```jsx contoh
import { useReducer } from 'react'

function reducer(game, aksi) {
  switch (aksi.type) {
    case 'mulai': return { fase: 'main', gembok: 2 }
    case 'buka': {
      if (game.fase !== 'main') return game // aksi yang tidak berlaku di fase ini diabaikan
      const gembok = game.gembok - 1
      return { fase: gembok === 0 ? 'menang' : 'main', gembok }
    }
    default: throw new Error(aksi.type)
  }
}

export default function Game() {
  const [game, kirim] = useReducer(reducer, { fase: 'pembuka', gembok: 2 })
  if (game.fase === 'pembuka') return <button onClick={() => kirim({ type: 'mulai' })}>Mulai</button>
  if (game.fase === 'menang') return <h2>Kalian keluar!</h2>
  return <button onClick={() => kirim({ type: 'buka' })}>Buka gembok (sisa {game.gembok})</button>
}
```

```kuis
? Kapan `useReducer` lebih cocok daripada `useState`?
- Selalu
+ Saat satu kejadian mengubah beberapa hal yang saling terkait
- Saat state berupa angka yang sering bertambah dan berkurang
> Untuk nilai tunggal seperti isian input, `useState` tetap lebih sederhana.

? Kenapa `localStorage.setItem` tidak boleh di dalam reducer?
+ Reducer harus murni dan bisa dipanggil lebih dari sekali
- `localStorage` hanya bisa dipakai di dalam `useState`
- Reducer tidak bisa memakai fungsi
> Efek ke luar ditempatkan di event atau `useEffect`.
```

## Latihan

Lengkapi reducer untuk game kuis tim. Aksi `benar` menambah 10 poin ke tim yang sedang giliran. Aksi `lewat` tidak memberi poin. Keduanya memindahkan giliran ke tim berikutnya dan kembali ke tim pertama setelah tim terakhir. Tim yang mencapai 30 poin menang: `fase` menjadi `'selesai'`, giliran tidak berpindah, dan aksi berikutnya diabaikan.

```jsx latihan
import { useReducer } from 'react'

export const AWAL = {
  fase: 'main',
  giliran: 0,
  tim: [{ nama: 'Merah', skor: 0 }, { nama: 'Biru', skor: 0 }],
}

export function reducer(game, aksi) {
  return game
}

export default function Game() {
  const [game, kirim] = useReducer(reducer, AWAL)
  return (
    <>
      {game.tim.map((t) => <p key={t.nama}>{t.nama}: {t.skor}</p>)}
      <p>{game.fase === 'selesai' ? 'Pemenang' : 'Giliran'}: {game.tim[game.giliran].nama}</p>
      <button onClick={() => kirim({ type: 'benar' })}>Benar</button>{' '}
      <button onClick={() => kirim({ type: 'lewat' })}>Lewat</button>
    </>
  )
}
```

```cek
const { reducer, AWAL } = modul
const main = (...t) => t.reduce((g, type) => reducer(g, { type }), AWAL)
cek('Benar memberi 10 poin ke Merah', main('benar').tim[0].skor === 10 && main('benar').tim[1].skor === 0)
cek('Giliran pindah ke Biru', main('benar').giliran === 1)
cek('Lewat tidak memberi poin', main('lewat').tim[0].skor === 0 && main('lewat').giliran === 1)
cek('Giliran kembali ke Merah', main('lewat', 'lewat').giliran === 0)
const akhir = main('benar', 'lewat', 'benar', 'lewat', 'benar')
cek('30 poin mengakhiri game', akhir.fase === 'selesai' && akhir.tim[akhir.giliran].nama === 'Merah')
cek('Aksi setelah selesai diabaikan', reducer(akhir, { type: 'benar' }).tim[0].skor === 30)
cek('AWAL tidak berubah', AWAL.tim[0].skor === 0)
let error = false
try { reducer(AWAL, { type: 'bnar' }) } catch { error = true }
cek('Aksi tidak dikenal melempar error', error)
```

```jsx kunci
import { useReducer } from 'react'

export const AWAL = {
  fase: 'main',
  giliran: 0,
  tim: [{ nama: 'Merah', skor: 0 }, { nama: 'Biru', skor: 0 }],
}

export function reducer(game, aksi) {
  if (game.fase === 'selesai') return game
  const berikutnya = (game.giliran + 1) % game.tim.length

  switch (aksi.type) {
    case 'benar': {
      const tim = game.tim.map((t, i) => (i === game.giliran ? { ...t, skor: t.skor + 10 } : t))
      if (tim[game.giliran].skor >= 30) return { ...game, tim, fase: 'selesai' }
      return { ...game, tim, giliran: berikutnya }
    }
    case 'lewat':
      return { ...game, giliran: berikutnya }
    default:
      throw new Error(`Aksi tidak dikenal: ${aksi.type}`)
  }
}

export default function Game() {
  const [game, kirim] = useReducer(reducer, AWAL)
  return (
    <>
      {game.tim.map((t) => <p key={t.nama}>{t.nama}: {t.skor}</p>)}
      <p>{game.fase === 'selesai' ? 'Pemenang' : 'Giliran'}: {game.tim[game.giliran].nama}</p>
      <button onClick={() => kirim({ type: 'benar' })}>Benar</button>{' '}
      <button onClick={() => kirim({ type: 'lewat' })}>Lewat</button>
    </>
  )
}
```

**Referensi:** [Memindahkan logika ke reducer](https://react.dev/learn/extracting-state-logic-into-a-reducer).

@@ effect-dan-timer
# useEffect dan timer

**Tujuan:** menjalankan hitung mundur yang akurat dan berhenti dengan bersih.

`useEffect` menghubungkan komponen dengan sesuatu di luar React: timer, papan ketik, penyimpanan, suara. Bentuknya:

```js
useEffect(() => {
  // mulai
  return () => { /* bersihkan */ }
}, [ketergantungan])
```

- `[]`: jalan sekali saat komponen muncul.
- `[a, b]`: jalan lagi setiap `a` atau `b` berubah. Pembersihan dijalankan sebelumnya.
- Tanpa array: jalan setiap kali digambar. Hampir selalu keliru.

## Hitung mundur sederhana

```jsx contoh
import { useEffect, useState } from 'react'

export default function Timer() {
  const [sisa, setSisa] = useState(10)
  const [jalan, setJalan] = useState(false)

  useEffect(() => {
    if (!jalan) return
    const id = setInterval(() => setSisa((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(id)
  }, [jalan])

  return (
    <>
      <h2>{sisa === 0 ? 'Waktu habis' : `${sisa} detik`}</h2>
      <button onClick={() => setJalan(!jalan)}>{jalan ? 'Jeda' : 'Mulai'}</button>
    </>
  )
}
```

Tanpa `clearInterval`, setiap klik Mulai menambah interval baru dan waktu berkurang makin cepat. `setSisa((s) => ...)` dipakai karena interval mengingat nilai lama dari saat ia dibuat.

## Timer yang akurat untuk game 45 menit

Browser memperlambat `setInterval` di tab yang tidak terlihat atau saat HP terkunci. Setelah 45 menit, hitungannya bisa meleset jauh. Solusinya: simpan **waktu selesai**, lalu hitung sisanya dari jam.

```jsx contoh
import { useEffect, useState } from 'react'

export default function TimerAkurat() {
  const [selesai, setSelesai] = useState(() => Date.now() + 90_000)
  const [kini, setKini] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setKini(Date.now()), 250)
    return () => clearInterval(id)
  }, [])

  const sisa = Math.max(0, Math.ceil((selesai - kini) / 1000))
  return (
    <>
      <h2>{Math.floor(sisa / 60)}:{String(sisa % 60).padStart(2, '0')}</h2>
      <button onClick={() => setSelesai((s) => s - 10_000)}>Penalti 10 detik</button>
    </>
  )
}
```

Penalti cukup memajukan waktu selesai. Interval hanya bertugas menggambar ulang, jadi kalau terlambat pun angkanya tetap benar.

## Kapan tidak memakai effect

- **Menghitung sesuatu dari state:** hitung langsung saat menggambar.
- **Menanggapi klik:** kerjakan di fungsi event.
- **Mengosongkan state saat kartu berganti:** pakai `key`.

Pertanyaan pemandu: apakah ini terjadi karena pemain **melakukan** sesuatu, atau karena komponen ini **sedang tampil**? Hanya yang kedua membutuhkan effect.

> Di mode pengembangan dengan `StrictMode`, React sengaja menjalankan effect, membersihkannya, lalu menjalankannya lagi. Kalau timermu berjalan dua kali lipat, pembersihannya kurang.

```kuis
? Waktu berkurang 2 detik setiap detik setelah tombol jeda ditekan beberapa kali. Penyebabnya?
+ Interval lama tidak dibersihkan
- State terlalu besar
- Browser mempercepat interval saat tab aktif
> Fungsi pembersih harus memanggil `clearInterval`.

? Kenapa menyimpan waktu selesai lebih baik daripada mengurangi 1 setiap detik?
- Interval tidak diperlukan lagi, sehingga layar lebih jarang digambar
+ Hasilnya tetap benar walaupun browser memperlambat interval
- React melarang mengurangi angka
> Sisa waktu dihitung dari jam, bukan dari berapa kali interval sempat berjalan.
```

## Latihan

Buat jeda petunjuk. Petunjuk baru tersedia setelah 1 detik (di game sungguhan 2 menit). Sebelum itu tombolnya nonaktif dan bertuliskan "Tunggu". Sesudahnya aktif dan bertuliskan "Lihat petunjuk". Kalau diklik, tampil "Lihat jam dinding". Tombol "Puzzle berikutnya" mengulang jeda dari awal dan menyembunyikan petunjuk.

```jsx latihan
import { useEffect, useState } from 'react'

function Petunjuk() {
  return <button disabled>Tunggu</button>
}

export default function Game() {
  const [puzzle, setPuzzle] = useState(1)
  return (
    <>
      <h2>Puzzle {puzzle}</h2>
      <Petunjuk />{' '}
      <button onClick={() => setPuzzle(puzzle + 1)}>Puzzle berikutnya</button>
    </>
  )
}
```

```cek
const tombol = () => semua('button')[0]
cek('Awalnya menunggu', tombol().disabled && tombol().textContent === 'Tunggu')
cek('Aktif setelah 1 detik', await sampai(() => !tombol().disabled && tombol().textContent === 'Lihat petunjuk'))
await klik('Lihat petunjuk')
cek('Petunjuk tampil', ada('Lihat jam dinding'))
await klik('Puzzle berikutnya')
cek('Jeda dan petunjuk diulang', ada('Puzzle 2') && !ada('Lihat jam dinding') && semua('button')[0].disabled)
cek('Aktif lagi di puzzle 2', await sampai(() => ada('Lihat petunjuk')))
```

```jsx kunci
import { useEffect, useState } from 'react'

function Petunjuk() {
  const [siap, setSiap] = useState(false)
  const [tampil, setTampil] = useState(false)

  useEffect(() => {
    const id = setTimeout(() => setSiap(true), 1000)
    return () => clearTimeout(id)
  }, [])

  if (tampil) return <p>Lihat jam dinding</p>
  return (
    <button disabled={!siap} onClick={() => setTampil(true)}>
      {siap ? 'Lihat petunjuk' : 'Tunggu'}
    </button>
  )
}

export default function Game() {
  const [puzzle, setPuzzle] = useState(1)
  return (
    <>
      <h2>Puzzle {puzzle}</h2>
      <Petunjuk key={puzzle} />{' '}
      <button onClick={() => setPuzzle(puzzle + 1)}>Puzzle berikutnya</button>
    </>
  )
}
```

`key={puzzle}` mengulang semuanya sekaligus, tanpa effect tambahan.

**Referensi:** [Sinkronisasi dengan effect](https://react.dev/learn/synchronizing-with-effects), [Mungkin kamu tidak butuh effect](https://react.dev/learn/you-might-not-need-an-effect), [Pembatasan timer di Chrome](https://developer.chrome.com/blog/timer-throttling-in-chrome-88).

@@ konten-sebagai-data
# Konten sebagai data

**Tujuan:** memisahkan isi game dari mesinnya, supaya satu kode bisa dipakai untuk banyak klien.

Bayangkan setiap klien memesan escape room dengan cerita berbeda. Kalau ceritanya ditulis di komponen, setiap klien berarti kode baru. Kalau ceritanya berupa data (JSON atau hasil CMS), mesinnya cukup satu.

| Bagian | Isinya | Berubah untuk tiap klien? |
|---|---|---|
| Konten | Kartu, kode, petunjuk, cerita | Ya |
| Mesin (reducer) | Aturan mengambil, menjawab, penalti | Jarang |
| Tampilan | Komponen | Hanya warna dan logo |

## Bentuk data

```js
{
  mulai: [1],
  kartu: [
    { nomor: 1, jenis: 'tempat', judul: 'Ruang depan', terlihat: [12, 27] },
    { nomor: 27, jenis: 'gembok', judul: 'Laci', kode: '0815', membuka: [40] },
    { nomor: 40, jenis: 'gembok', judul: 'Peti besi', membuka: [50] },
  ],
  gabungan: [{ kartu: [12, 40] }],
}
```

Gembok dibuka dengan salah satu cara: lewat `kode`, atau lewat `gabungan` dengan sebuah benda. Isinya selalu ada di `membuka`. Proyek minggu 6 memakai bentuk yang sama.

## Menggabungkan kartu

Kunci + peti harus sama dengan peti + kunci. Jadi urutannya tidak boleh berpengaruh.

```jsx contoh
import { useState } from 'react'

const BENDA = { 12: 'Kunci kecil', 18: 'Senter', 40: 'Peti besi' }
const GABUNGAN = [{ kartu: [12, 40], hasil: 'Peti terbuka. Di dalamnya ada kartu 50.' }]

const cariGabungan = (pilihan) =>
  GABUNGAN.find((g) => g.kartu.length === pilihan.length && g.kartu.every((n) => pilihan.includes(n)))

export default function Gabung() {
  const [pilihan, setPilihan] = useState([])
  const klik = (n) =>
    setPilihan((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p.slice(-1), n]))

  return (
    <>
      <div className="meja">
        {Object.entries(BENDA).map(([n, judul]) => (
          <button key={n} aria-pressed={pilihan.includes(Number(n))}
            className={pilihan.includes(Number(n)) ? 'kartu dipilih' : 'kartu'}
            onClick={() => klik(Number(n))}>
            <div className="nomor">{n}</div>{judul}
          </button>
        ))}
      </div>
      {pilihan.length === 2 && <p role="status">{cariGabungan(pilihan)?.hasil ?? 'Tidak terjadi apa-apa.'}</p>}
    </>
  )
}
```

`Number(n)` diperlukan karena kunci object selalu berupa teks.

## Periksa konten sebelum dimainkan

Penulis konten bisa salah: nomor yang tidak ada, atau kartu yang tidak pernah bisa dicapai. Lebih baik ketahuan saat konten dibuat daripada saat 30 orang sedang bermain.

```jsx contoh
export function periksaKonten({ mulai, kartu, gabungan = [] }) {
  const nomor = kartu.map((k) => k.nomor)
  const masalah = []

  nomor.filter((n, i) => nomor.indexOf(n) !== i).forEach((n) => masalah.push(`Nomor ${n} dipakai dua kali`))
  for (const k of kartu) {
    for (const n of [...(k.terlihat ?? []), ...(k.membuka ?? [])])
      if (!nomor.includes(n)) masalah.push(`Kartu ${k.nomor} menunjuk ke ${n}, padahal kartu itu tidak ada`)
    if (k.jenis !== 'gembok') continue
    if (k.kode === undefined) {
      if (!gabungan.some((g) => g.kartu.includes(k.nomor))) masalah.push(`Gembok ${k.nomor} tidak punya kode atau gabungan`)
    } else if (typeof k.kode !== 'string' || !/^\d{4}$/.test(k.kode)) masalah.push(`Kode gembok ${k.nomor} harus berupa teks 4 angka`)
  }
  if (mulai.length === 0) masalah.push('Tidak ada kartu awal')
  return masalah
}

console.log(periksaKonten({
  mulai: [1],
  kartu: [
    { nomor: 1, jenis: 'tempat', terlihat: [12, 99] },
    { nomor: 12, jenis: 'gembok', kode: 8150, membuka: [1] }, // angka, bukan teks
    { nomor: 40, jenis: 'gembok', membuka: [] },
  ],
  gabungan: [{ kartu: [12, 40] }],
}))
```

```kuis
? Klien ingin mengganti cerita dan kode gembok. Apa yang seharusnya berubah?
+ Hanya data konten
- Reducer dan data, karena kodenya diperiksa di reducer
- Semua komponen
> Kalau reducer ikut berubah untuk cerita baru, berarti ada konten yang bocor ke mesin.

? Kenapa konten diperiksa oleh kode?
- Supaya game lebih cepat
+ Supaya kesalahan penulis ketahuan sebelum dimainkan
- Karena React menolak data yang bentuknya tidak dikenal
> Kartu yang menunjuk ke nomor yang tidak ada bisa membuat game buntu di tengah sesi.
```

## Latihan

Tulis `bisaDicapai(konten)`: mengembalikan array nomor kartu yang bisa dicapai dari `mulai`, dengan mengikuti `terlihat` dan `membuka`, berurutan dari kecil ke besar. Lalu `kartuBuntu(konten)`: nomor kartu yang tidak akan pernah bisa dicapai. Hati-hati, kartu bisa saling menunjuk.

```jsx latihan
export function bisaDicapai({ mulai, kartu }) {
  return []
}

export function kartuBuntu(konten) {
  return []
}
```

```cek
const konten = {
  mulai: [1],
  kartu: [
    { nomor: 31 },
    { nomor: 1, terlihat: [12, 27] },
    { nomor: 12, terlihat: [1] },
    { nomor: 27, membuka: [31] },
    { nomor: 40, membuka: [50] },
    { nomor: 50 },
  ],
}
cek('Kartu yang bisa dicapai benar', modul.bisaDicapai(konten).join() === '1,12,27,31')
cek('Kartu buntu ditemukan', modul.kartuBuntu(konten).join() === '40,50')
cek('Konten tanpa kartu buntu', modul.kartuBuntu({ mulai: [1], kartu: [{ nomor: 1 }] }).length === 0)
```

```jsx kunci
export function bisaDicapai({ mulai, kartu }) {
  const ketemu = new Set(mulai)
  // Set tetap dilanjutkan ke isi yang baru ditambahkan saat sedang diulang.
  for (const nomor of ketemu) {
    const k = kartu.find((k) => k.nomor === nomor)
    for (const n of [...(k?.terlihat ?? []), ...(k?.membuka ?? [])]) ketemu.add(n)
  }
  return [...ketemu].sort((a, b) => a - b)
}

export function kartuBuntu(konten) {
  const dicapai = bisaDicapai(konten)
  return konten.kartu.map((k) => k.nomor).filter((n) => !dicapai.includes(n))
}
```

`Set` tidak menyimpan nilai yang sama dua kali, sehingga kartu yang saling menunjuk tidak menyebabkan loop tanpa akhir.

**Referensi:** [Memilih struktur state](https://react.dev/learn/choosing-the-state-structure), [Metode array](https://javascript.info/array-methods).

@@ tugas-4
# Tugas 4: papan petunjuk dengan harga

Buat panel petunjuk escape room memakai `useReducer`. Panel ini menjadi bagian proyek web di minggu 6.

## Aturan

1. Waktu awal 600 detik, ditampilkan sebagai "Waktu 10:00". Waktu hanya berkurang karena petunjuk, jadi tidak perlu interval.
2. Ada tiga tingkat: petunjuk 1 gratis, petunjuk 2 mengurangi 120 detik, jawaban mengurangi 300 detik.
3. Tingkat harus dibuka berurutan. Hanya satu tombol yang tampil, untuk tingkat berikutnya: "Petunjuk 1 (gratis)", "Petunjuk 2 (-2 menit)", "Jawaban (-5 menit)".
4. Teks yang sudah dibuka tetap terlihat.
5. Pilihan puzzle berupa tombol "Laci" dan "Peti". Tiap puzzle mengingat tingkat petunjuknya sendiri, dan waktunya dipakai bersama.

```jsx latihan
import { useReducer, useState } from 'react'

const PUZZLE = {
  laci: { nama: 'Laci', petunjuk: ['Lihat jam dinding.', 'Jarum pendek dibaca lebih dulu.', '0815'] },
  peti: { nama: 'Peti', petunjuk: ['Cari kunci.', 'Gabungkan kartu 12 dan 40.', '12 + 40'] },
}

export default function Panel() {
  return <p>Belum jadi</p>
}
```

```cek
cek('Waktu awal', ada('Waktu 10:00'))
cek('Hanya petunjuk 1 yang ditawarkan', ada('Petunjuk 1 (gratis)') && !ada('Petunjuk 2') && !ada('Jawaban'))
await klik('Petunjuk 1')
cek('Petunjuk 1 gratis', ada('Lihat jam dinding.') && ada('Waktu 10:00'))
await klik('Petunjuk 2')
cek('Petunjuk 2 mengurangi 2 menit', ada('Waktu 8:00') && ada('Lihat jam dinding.') && ada('Jarum pendek'))
await klik('Peti')
cek('Peti punya petunjuk sendiri', ada('Petunjuk 1 (gratis)') && !ada('Jarum pendek') && ada('Waktu 8:00'))
await klik('Laci')
cek('Laci masih ingat petunjuknya', ada('Jarum pendek'))
await klik('Jawaban')
cek('Jawaban mengurangi 5 menit dan tombolnya hilang', ada('Waktu 3:00') && ada('0815') && !ada('Jawaban ('))
```

```jsx kunci
import { useReducer, useState } from 'react'

const PUZZLE = {
  laci: { nama: 'Laci', petunjuk: ['Lihat jam dinding.', 'Jarum pendek dibaca lebih dulu.', '0815'] },
  peti: { nama: 'Peti', petunjuk: ['Cari kunci.', 'Gabungkan kartu 12 dan 40.', '12 + 40'] },
}
const TINGKAT = [
  { label: 'Petunjuk 1 (gratis)', harga: 0 },
  { label: 'Petunjuk 2 (-2 menit)', harga: 120 },
  { label: 'Jawaban (-5 menit)', harga: 300 },
]
const AWAL = { waktu: 600, dibuka: {} }

export function reducer(game, aksi) {
  switch (aksi.type) {
    case 'mintaPetunjuk': {
      const jumlah = game.dibuka[aksi.puzzle] ?? 0
      if (jumlah >= TINGKAT.length) return game
      return {
        waktu: Math.max(0, game.waktu - TINGKAT[jumlah].harga),
        dibuka: { ...game.dibuka, [aksi.puzzle]: jumlah + 1 },
      }
    }
    default:
      throw new Error(`Aksi tidak dikenal: ${aksi.type}`)
  }
}

const format = (d) => `${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')}`

export default function Panel() {
  const [game, kirim] = useReducer(reducer, AWAL)
  const [aktif, setAktif] = useState('laci')
  const jumlah = game.dibuka[aktif] ?? 0
  const berikutnya = TINGKAT[jumlah]

  return (
    <>
      <p>{`Waktu ${format(game.waktu)}`}</p>
      <div className="baris">
        {Object.entries(PUZZLE).map(([id, p]) => (
          <button key={id} aria-pressed={id === aktif} onClick={() => setAktif(id)}>{p.nama}</button>
        ))}
      </div>
      <h3>{PUZZLE[aktif].nama}</h3>
      <ol>
        {PUZZLE[aktif].petunjuk.slice(0, jumlah).map((t) => <li key={t}>{t}</li>)}
      </ol>
      {berikutnya && (
        <button onClick={() => kirim({ type: 'mintaPetunjuk', puzzle: aktif })}>
          {berikutnya.label}
        </button>
      )}
    </>
  )
}
```

## Periksa sendiri

- [ ] Harga petunjuk hanya tertulis di satu tempat.
- [ ] Reducer tidak memakai timer, penyimpanan, atau angka acak.
- [ ] Aku bisa menjelaskan kenapa `aktif` memakai `useState`, bukan masuk ke reducer.

**Pembahasan:** `aktif` hanya soal tampilan, yaitu puzzle mana yang sedang dilihat. Tidak ada aturan game yang bergantung padanya, jadi tidak perlu masuk ke reducer. Memasukkannya juga tidak salah, hanya menambah kode.
