@@ minggu JavaScript untuk React
Bagian JavaScript yang muncul di hampir setiap berkas React. Belum ada React di minggu ini.

@@ js-fungsi-dan-teks
# Fungsi, teks, dan pilihan

**Tujuan:** membaca dan menulis arrow function, template literal, destructuring, dan ternary tanpa berhenti untuk berpikir.

## const dan let

Pakai `const` untuk nilai yang tidak diganti, `let` untuk yang diganti. Hindari `var`. Di React, hampir semuanya `const`.

## Arrow function

Tiga bentuk ini melakukan hal yang sama:

```js
function kurangi(waktu, penalti) {
  return waktu - penalti
}
const kurangi = (waktu, penalti) => {
  return waktu - penalti
}
const kurangi = (waktu, penalti) => waktu - penalti
```

Bentuk terakhir tidak memakai kurung kurawal, jadi hasilnya langsung dikembalikan. Kalau kamu memakai `{ }`, kamu wajib menulis `return`. Lupa `return` adalah penyebab umum layar React yang kosong.

## Template literal

Teks dengan backtick bisa disisipi nilai lewat `${...}`.

```jsx contoh
const kartu = { nomor: 27, judul: 'Laci meja', jenis: 'gembok' }
const sisaDetik = 125

const menit = Math.floor(sisaDetik / 60)
const detik = String(sisaDetik % 60).padStart(2, '0')

console.log(`Kartu ${kartu.nomor}: ${kartu.judul}`)
console.log(`Sisa waktu ${menit}:${detik}`)
```

`padStart(2, '0')` menambah angka nol di depan, supaya 5 detik tampil sebagai `05`.

## Destructuring

Mengeluarkan isi object atau array ke variabel. Ini bentuk yang selalu kamu lihat di komponen React.

```jsx contoh
const kartu = { nomor: 27, judul: 'Laci meja' }

// Object: diambil berdasarkan nama. Bisa diberi nilai bawaan.
const { nomor, judul, terbuka = false } = kartu
console.log(nomor, judul, terbuka)

// Array: diambil berdasarkan urutan.
const [pertama, kedua] = ['kunci', 'peta', 'senter']
console.log(pertama, kedua)

// Langsung di parameter fungsi, persis seperti props di React.
const label = ({ nomor, judul }) => `#${nomor} ${judul}`
console.log(label(kartu))
```

## Ternary dan &&

`syarat ? nilaiA : nilaiB` menghasilkan sebuah nilai, sehingga bisa ditulis di dalam tampilan. `syarat && nilai` menghasilkan `nilai` hanya kalau syaratnya benar.

```jsx contoh
const sisa = 45
console.log(sisa > 0 ? 'Masih main' : 'Waktu habis')
console.log(sisa < 60 && 'Cepat, kurang dari semenit!')
```

```kuis
? Apa hasil `const f = (a) => { a * 2 }` saat `f(3)` dipanggil?
- 6
+ undefined
- Error karena `return` tidak ditulis
> Ada kurung kurawal tetapi tidak ada `return`, jadi fungsinya tidak mengembalikan apa pun.

? Mana yang mengambil `judul` dari object `kartu`?
- `const [judul] = kartu`
+ `const { judul } = kartu`
- `const judul = { kartu }`
> Object memakai kurung kurawal dan nama properti. Kurung siku untuk array.
```

## Latihan

Tulis `formatWaktu(detik)` yang mengubah detik menjadi teks `menit:detik`. Contoh: `125` menjadi `"2:05"`. Kalau detiknya negatif, hasilnya `"0:00"`.

```jsx latihan
export const formatWaktu = (detik) => {
  // tulis di sini
}

console.log(formatWaktu(125))
```

```cek
const { formatWaktu } = modul
cek('125 detik menjadi 2:05', formatWaktu(125) === '2:05')
cek('60 detik menjadi 1:00', formatWaktu(60) === '1:00')
cek('2700 detik menjadi 45:00', formatWaktu(2700) === '45:00')
cek('Nilai negatif menjadi 0:00', formatWaktu(-5) === '0:00')
```

```jsx kunci
export const formatWaktu = (detik) => {
  const aman = Math.max(0, detik)
  const menit = Math.floor(aman / 60)
  const sisa = String(aman % 60).padStart(2, '0')
  return `${menit}:${sisa}`
}

console.log(formatWaktu(125))
```

**Referensi:** [Arrow function](https://javascript.info/arrow-functions-basics), [Destructuring](https://javascript.info/destructuring-assignment), [versi Indonesia javascript.info](https://id.javascript.info/).

@@ js-array-dan-object
# Array dan object tanpa mengubah aslinya

**Tujuan:** mengolah daftar kartu dengan `map`, `filter`, `find`, dan membuat salinan dengan spread.

## Metode array yang paling sering dipakai

| Metode | Hasil | Contoh di game |
|---|---|---|
| `map` | Array baru, panjang sama | Data kartu menjadi tampilan kartu |
| `filter` | Array baru, hanya yang lolos | Kartu yang sudah terbuka |
| `find` | Satu isi pertama, atau `undefined` | Kartu bernomor 27 |
| `some` | `true` kalau ada yang cocok | Apakah pemain punya kunci? |
| `every` | `true` kalau semua cocok | Apakah semua gembok terbuka? |
| `includes` | `true` kalau nilainya ada | Apakah 27 ada di daftar terbuka? |

```jsx contoh
const kartu = [
  { nomor: 1, judul: 'Ruang depan', jenis: 'tempat', terbuka: true },
  { nomor: 12, judul: 'Kunci kecil', jenis: 'benda', terbuka: true },
  { nomor: 27, judul: 'Laci meja', jenis: 'gembok', terbuka: false },
]

console.log(kartu.map((k) => k.judul))
console.log(kartu.filter((k) => k.terbuka).length)
console.log(kartu.find((k) => k.nomor === 27))
console.log(kartu.some((k) => k.jenis === 'benda'))
console.log(kartu.every((k) => k.terbuka))
```

## Kenapa jangan mengubah aslinya

React tahu ada perubahan dengan membandingkan: apakah ini object yang **sama**? Kalau kamu mengubah isi object lama, object-nya tetap sama, jadi React menganggap tidak ada yang berubah. Karena itu kita selalu membuat salinan baru.

```jsx contoh
const lama = { nomor: 27, terbuka: false }

const diubah = lama
diubah.terbuka = true
console.log('Object yang sama?', diubah === lama)

const baru = { ...lama, terbuka: false }
console.log('Object yang sama?', baru === lama)
console.log(baru)
```

`...lama` menyalin semua isi, lalu properti di belakangnya menimpa.

## Resep salinan

```js
[...daftar, isiBaru]                                   // tambah
daftar.filter((k) => k.nomor !== 27)                   // hapus
daftar.map((k) => k.nomor === 27 ? { ...k, terbuka: true } : k)  // ubah satu
{ ...game, waktu: game.waktu - 60 }                    // ubah object
```

Hafalkan empat baris ini. Kamu akan memakainya terus mulai minggu 3.

Hindari `push`, `splice`, dan `sort` langsung pada data React karena ketiganya mengubah array asli. Untuk mengurutkan, pakai `toSorted` atau `[...daftar].sort(...)`.

> Spread hanya menyalin satu lapis. Kalau ada object di dalam object, lapisan dalamnya juga harus disalin: `{ ...game, pemain: { ...game.pemain, skor: 10 } }`.

```kuis
? `find` tidak menemukan apa pun. Apa hasilnya?
- `null`
- Array kosong
+ `undefined`
> Karena itu periksa dulu hasil `find` sebelum membaca propertinya.

? Mana yang aman untuk menambah nomor ke array `terbuka` di React?
- `terbuka.push(27)`
+ `[...terbuka, 27]`
- `terbuka[terbuka.length] = 27`
> Dua lainnya mengubah array asli, sehingga React tidak melihat perubahan.
```

## Latihan

Lengkapi ketiga fungsi. Array dan object asli tidak boleh berubah.

```jsx latihan
// Mengembalikan daftar baru dengan kartu bernomor `nomor` terbuka.
export const bukaKartu = (daftar, nomor) => {
  return daftar
}

// Mengembalikan array berisi judul kartu yang terbuka.
export const judulTerbuka = (daftar) => {
  return []
}

// true kalau semua kartu berjenis 'gembok' sudah terbuka.
export const semuaGembokTerbuka = (daftar) => {
  return false
}
```

```cek
const awal = [
  { nomor: 1, judul: 'Ruang', jenis: 'tempat', terbuka: true },
  { nomor: 2, judul: 'Peti', jenis: 'gembok', terbuka: false },
  { nomor: 3, judul: 'Kunci', jenis: 'benda', terbuka: false },
]
const hasil = modul.bukaKartu(awal, 2)
cek('Kartu 2 terbuka di hasil', hasil[1].terbuka === true)
cek('Kartu 3 tetap tertutup', hasil[2].terbuka === false)
cek('Data asli tidak berubah', awal[1].terbuka === false && hasil !== awal)
cek('judulTerbuka benar', JSON.stringify(modul.judulTerbuka(hasil)) === '["Ruang","Peti"]')
cek('Gembok belum terbuka dikenali', modul.semuaGembokTerbuka(awal) === false)
cek('Semua gembok terbuka dikenali', modul.semuaGembokTerbuka(hasil) === true)
```

```jsx kunci
export const bukaKartu = (daftar, nomor) =>
  daftar.map((k) => (k.nomor === nomor ? { ...k, terbuka: true } : k))

export const judulTerbuka = (daftar) =>
  daftar.filter((k) => k.terbuka).map((k) => k.judul)

export const semuaGembokTerbuka = (daftar) =>
  daftar.filter((k) => k.jenis === 'gembok').every((k) => k.terbuka)
```

**Referensi:** [Metode array](https://javascript.info/array-methods), [Mengubah array di state](https://react.dev/learn/updating-arrays-in-state) (baca bagian tabelnya dulu).

@@ js-modul-dan-async
# Modul, nilai kosong, dan async

**Tujuan:** memahami `import`/`export`, membaca data yang mungkin kosong, dan menunggu proses yang butuh waktu.

## Modul

Setiap berkas adalah modul. Ada dua jenis export:

```js
// kartu.js
export const JENIS = ['tempat', 'benda', 'gembok']   // named, boleh banyak
export default function Kartu() { /* ... */ }        // default, satu per berkas

// main.js
import Kartu, { JENIS } from './kartu.js'
```

Di editor situs ini, komponen yang di-`export default` akan ditampilkan.

## ?. dan ??

`kartu?.judul` berhenti dan memberi `undefined` kalau `kartu` kosong, bukan error. `nilai ?? cadangan` memakai cadangan hanya kalau nilainya `null` atau `undefined`.

```jsx contoh
const kartu = [{ nomor: 1, judul: 'Ruang depan', penalti: 0 }]
const cari = (n) => kartu.find((k) => k.nomor === n)

console.log(cari(1)?.judul ?? 'Kartu tidak ada')
console.log(cari(99)?.judul ?? 'Kartu tidak ada')

// Beda ?? dan ||: angka 0 dianggap kosong oleh ||
console.log(cari(1).penalti ?? 5, cari(1).penalti || 5)
```

Perbedaan terakhir itu sering menjadi bug di game: skor 0 atau penalti 0 adalah nilai yang sah.

## setTimeout dan setInterval

```jsx contoh
console.log('Kartu dibalik')
setTimeout(() => console.log('Setengah detik kemudian kartu ditutup'), 500)
console.log('Baris ini muncul lebih dulu')
```

JavaScript tidak berhenti menunggu. Fungsi di dalam `setTimeout` dijalankan nanti.

## Promise dan async/await

Promise adalah janji akan sebuah hasil. `await` menunggu hasilnya, dan hanya boleh dipakai di dalam fungsi `async` atau di tingkat teratas modul.

```jsx contoh
const tunggu = (ms) => new Promise((selesai) => setTimeout(selesai, ms))

async function muatKonten(id) {
  await tunggu(300) // pura-pura mengambil dari server
  if (id !== 'toko-jam') throw new Error(`Konten "${id}" tidak ada`)
  return { judul: 'Rahasia Toko Jam', kartu: 12 }
}

try {
  const konten = await muatKonten('toko-jam')
  console.log(konten.judul)
  await muatKonten('salah')
} catch (e) {
  console.log('Gagal:', e.message)
}
```

Untuk mengambil data sungguhan, polanya:

```js
const jawaban = await fetch('/konten/toko-jam.json')
if (!jawaban.ok) throw new Error(`Gagal memuat (${jawaban.status})`)
const konten = await jawaban.json()
```

`fetch` tidak dianggap gagal saat server menjawab 404, jadi `ok` harus diperiksa sendiri.

```kuis
? `const skor = 0`. Apa hasil `skor ?? 10`?
+ 0
- 10
- undefined
> `??` hanya mengganti `null` dan `undefined`. Angka 0 tetap dipakai.

? Kenapa `jawaban.ok` perlu diperiksa setelah `fetch`?
- Supaya lebih cepat
+ Karena jawaban 404 tidak melempar error
- Karena `json()` hanya bisa dipanggil kalau `ok`
> `fetch` hanya gagal kalau jaringannya gagal. Status 404 atau 500 tetap dianggap berhasil dijawab.
```

## Latihan

Tulis `ambilPetunjuk(kartu, nomor)`: tunggu 100 ms, lalu kembalikan petunjuk kartu itu. Kalau kartunya ada tetapi tidak punya petunjuk, kembalikan `'Belum ada petunjuk'`. Kalau kartunya tidak ada, lempar error `'Kartu tidak ditemukan'`.

```jsx latihan
const tunggu = (ms) => new Promise((selesai) => setTimeout(selesai, ms))

export async function ambilPetunjuk(kartu, nomor) {
  // tulis di sini
}
```

```cek
const kartu = [{ nomor: 1, petunjuk: 'Lihat jam dinding' }, { nomor: 2 }]
const janji = modul.ambilPetunjuk(kartu, 1)
cek('Mengembalikan promise', janji instanceof Promise)
cek('Petunjuk kartu 1 benar', (await janji) === 'Lihat jam dinding')
cek('Kartu tanpa petunjuk ditangani', (await modul.ambilPetunjuk(kartu, 2)) === 'Belum ada petunjuk')
let pesan = ''
try { await modul.ambilPetunjuk(kartu, 9) } catch (e) { pesan = e.message }
cek('Kartu yang tidak ada melempar error', pesan === 'Kartu tidak ditemukan')
```

```jsx kunci
const tunggu = (ms) => new Promise((selesai) => setTimeout(selesai, ms))

export async function ambilPetunjuk(kartu, nomor) {
  await tunggu(100)
  const ketemu = kartu.find((k) => k.nomor === nomor)
  if (!ketemu) throw new Error('Kartu tidak ditemukan')
  return ketemu.petunjuk ?? 'Belum ada petunjuk'
}
```

**Referensi:** [Async/await](https://javascript.info/async-await), [JavaScript di MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript).

@@ tugas-1
# Tugas 1: mesin game tanpa layar

Buat aturan game kartu hanya dengan fungsi. Belum ada tampilan. Di minggu 4, fungsi seperti ini akan kamu pasang ke React hampir tanpa perubahan, karena logika game sebaiknya terpisah dari tampilannya.

## Aturan

Keadaan game disimpan di satu object:

```js
{ waktu: 2700, salah: 0, terbuka: [1] }
```

1. `ambilKartu(game, nomor)` menambahkan nomor ke `terbuka`. Kalau sudah ada, kembalikan game apa adanya.
2. `jawab(game, kartu, kode)`: kalau `kode` sama dengan `kartu.kode`, nomor di `kartu.membuka` ditambahkan ke `terbuka`. Kalau salah, `salah` bertambah 1 dan waktu dikurangi penalti.
3. Penalti: salah pertama 60 detik, kedua 120, berikutnya 180. Waktu tidak boleh di bawah 0.
4. Tidak ada fungsi yang mengubah object aslinya.

```jsx latihan
export const penalti = (salahKe) => 0

export const ambilKartu = (game, nomor) => game

export const jawab = (game, kartu, kode) => game

// Tempat mencoba:
const laci = { nomor: 27, kode: '1945', membuka: 31 }
let game = { waktu: 2700, salah: 0, terbuka: [1] }
game = jawab(game, laci, '0000')
console.log(game)
```

```cek
const { penalti, ambilKartu, jawab } = modul
const g = Object.freeze({ waktu: 200, salah: 0, terbuka: Object.freeze([1]) })
const laci = { nomor: 27, kode: '1945', membuka: 31 }
cek('Penalti 60, 120, 180, 180', [1, 2, 3, 4].map(penalti).join() === '60,120,180,180')
cek('ambilKartu menambah nomor', ambilKartu(g, 5).terbuka.join() === '1,5')
cek('Kartu yang sama tidak masuk dua kali', ambilKartu(g, 1).terbuka.length === 1)
cek('Jawaban benar membuka kartu 31', jawab(g, laci, '1945').terbuka.includes(31))
cek('Jawaban benar tidak mengurangi waktu', jawab(g, laci, '1945').waktu === 200)
const s1 = jawab(g, laci, '0000')
cek('Salah pertama: waktu 140, salah 1', s1.waktu === 140 && s1.salah === 1)
const s2 = jawab(s1, laci, '0000')
cek('Salah kedua: waktu 20', s2.waktu === 20)
cek('Waktu berhenti di 0', jawab(s2, laci, '0000').waktu === 0)
cek('Game asli tidak berubah', g.waktu === 200 && g.terbuka.length === 1)
```

```jsx kunci
export const penalti = (salahKe) => Math.min(salahKe, 3) * 60

export const ambilKartu = (game, nomor) =>
  game.terbuka.includes(nomor)
    ? game
    : { ...game, terbuka: [...game.terbuka, nomor] }

export const jawab = (game, kartu, kode) => {
  if (kode === kartu.kode) return ambilKartu(game, kartu.membuka)
  const salah = game.salah + 1
  return {
    ...game,
    salah,
    waktu: Math.max(0, game.waktu - penalti(salah)),
  }
}

const laci = { nomor: 27, kode: '1945', membuka: 31 }
let game = { waktu: 2700, salah: 0, terbuka: [1] }
game = jawab(game, laci, '0000')
console.log(game)
game = jawab(game, laci, '1945')
console.log(game)
```

## Periksa sendiri

- [ ] Semua pemeriksaan lolos.
- [ ] Aku bisa menjelaskan kenapa `jawab` memanggil `ambilKartu`, bukan menulis ulang isinya.
- [ ] Aku bisa menjelaskan apa yang terjadi kalau `push` dipakai di `ambilKartu`.

**Pembahasan:** `jawab` memakai `ambilKartu` supaya aturan "tidak boleh dobel" hanya tertulis di satu tempat. Kalau `push` dipakai, array asli ikut berubah. Di tugas ini pemeriksaannya gagal, dan di React layarnya tidak akan diperbarui.
