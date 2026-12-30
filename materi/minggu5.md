@@ minggu Game yang tahan dipakai
Menyimpan kemajuan, dua bahasa, suara, gambar, dan mencari kesalahan. Ini minggu terpanjang: kalau waktunya kurang, geser tugas 5 ke awal minggu 6.

@@ custom-hook-dan-simpan
# Custom hook dan menyimpan kemajuan

**Tujuan:** memakai ulang logika di banyak komponen dan melanjutkan game setelah halaman dimuat ulang.

Custom hook adalah fungsi berawalan `use` yang memakai hook lain. Yang dipakai bersama adalah logikanya. Setiap komponen yang memanggilnya tetap punya state sendiri.

```jsx contoh
import { useEffect, useState } from 'react'

function useHitungMundur(detik) {
  const [selesai] = useState(() => Date.now() + detik * 1000)
  const [kini, setKini] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setKini(Date.now()), 250)
    return () => clearInterval(id)
  }, [])
  return Math.max(0, Math.ceil((selesai - kini) / 1000))
}

export default function Game() {
  const babak = useHitungMundur(60)
  const petunjuk = useHitungMundur(5)
  return (
    <>
      <p>Babak: {babak} detik</p>
      <p>{petunjuk > 0 ? `Petunjuk dalam ${petunjuk} detik` : 'Petunjuk tersedia'}</p>
    </>
  )
}
```

## Menyimpan ke localStorage

Peserta tidak sengaja menutup browser di menit ke-30. Tanpa penyimpanan, semuanya hilang. `localStorage` menyimpan teks di browser, jadi object diubah dulu ke JSON.

```jsx contoh
import { useEffect, useState } from 'react'

function useSimpan(kunci, awal) {
  const [nilai, setNilai] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(kunci)) ?? awal
    } catch {
      return awal // isinya rusak, jadi mulai dari awal
    }
  })

  useEffect(() => {
    localStorage.setItem(kunci, JSON.stringify(nilai))
  }, [kunci, nilai])

  return [nilai, setNilai]
}

export default function Game() {
  const [terbuka, setTerbuka] = useSimpan('contoh-terbuka', [1])
  return (
    <>
      <p>Terbuka: {terbuka.join(', ')}</p>
      <button onClick={() => setTerbuka([...terbuka, terbuka.length + 1])}>Buka kartu</button>{' '}
      <button onClick={() => setTerbuka([1])}>Ulang</button>
      <p>Tekan Jalankan lagi. Kartunya masih terbuka.</p>
    </>
  )
}
```

- **`useState(() => ...)`** membuat pembacaan hanya terjadi sekali, bukan setiap digambar.
- **`try/catch`** penting karena isi penyimpanan bisa rusak atau berasal dari versi lama game.
- **Beri versi pada kunci**, misalnya `toko-jam-v2`. Kalau bentuk datanya berubah, ganti versinya.
- **Jangan simpan data rahasia.** Siapa pun yang memakai perangkat itu bisa membacanya.

```kuis
? Dua komponen memanggil `useHitungMundur(60)`. Apakah waktunya sama persis dan dibagi?
- Ya, hook berbagi state
+ Tidak, masing-masing punya state sendiri
- Ya, tetapi hanya kalau kedua komponennya bersaudara
> Hook membagi logika. Untuk membagi nilai, pindahkan ke induk atau pakai context.

? Kenapa `JSON.parse` dibungkus `try/catch`?
+ Isi penyimpanan yang rusak akan membuat game gagal dibuka
- `localStorage` selalu error saat pertama kali dibuka di HP
- Supaya lebih cepat
> Tanpa itu, satu data rusak membuat pemain tidak bisa membuka game sama sekali.
```

## Latihan

Buat hook `useTombol(tombol, aksi)` yang menjalankan `aksi` saat tombol papan ketik ditekan, dan membersihkan pendengarnya. Pakai supaya tombol `h` membuka dan menutup panel bantuan. Pakai `window.addEventListener('keydown', ...)` dan `e.key`.

```jsx latihan
import { useEffect, useState } from 'react'

function useTombol(tombol, aksi) {
  // tulis di sini
}

export default function Game() {
  const [bantuan, setBantuan] = useState(false)
  return (
    <>
      <p>Tekan h untuk bantuan.</p>
      {bantuan && <p>Ambil kartu yang nomornya terlihat.</p>}
    </>
  )
}
```

```cek
const tekan = async (key) => { window.dispatchEvent(new KeyboardEvent('keydown', { key })); await tunggu() }
const tampil = () => ada('Ambil kartu yang nomornya terlihat.')
cek('Awalnya tertutup', !tampil())
await tekan('h')
cek('h membuka bantuan', tampil())
await tekan('x')
cek('Tombol lain diabaikan', tampil())
await tekan('h')
cek('h menutup lagi (pendengar tidak menumpuk)', !tampil())
await tekan('h')
cek('h membuka untuk ketiga kalinya', tampil())
```

```jsx kunci
import { useEffect, useState } from 'react'

function useTombol(tombol, aksi) {
  useEffect(() => {
    const dengar = (e) => {
      if (e.key === tombol) aksi()
    }
    window.addEventListener('keydown', dengar)
    return () => window.removeEventListener('keydown', dengar)
  }, [tombol, aksi])
}

export default function Game() {
  const [bantuan, setBantuan] = useState(false)
  useTombol('h', () => setBantuan((b) => !b))
  return (
    <>
      <p>Tekan h untuk bantuan.</p>
      {bantuan && <p>Ambil kartu yang nomornya terlihat.</p>}
    </>
  )
}
```

`aksi` adalah fungsi baru di setiap gambar ulang, jadi pendengarnya dipasang ulang. Itu tidak masalah di sini karena pembersihannya benar. Kalau pemasangan ulangnya mahal, misalnya koneksi ke server, React menyediakan `useEffectEvent` supaya effect tidak bergantung pada fungsi itu.

**Referensi:** [Custom hook](https://react.dev/learn/reusing-logic-with-custom-hooks), [useEffectEvent](https://react.dev/reference/react/useEffectEvent), [localStorage di MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage).

@@ context-dua-bahasa
# Context: game dua bahasa

**Tujuan:** membagikan nilai ke semua komponen tanpa mengoper props berlapis-lapis.

Bahasa dibutuhkan hampir semua komponen. Mengopernya lewat setiap lapisan melelahkan. Context menyediakan nilai untuk semua komponen di bawahnya.

```jsx contoh
import { createContext, useContext, useState } from 'react'

const TEKS = {
  id: { mulai: 'Mulai', sisa: (n) => `Sisa ${n} menit` },
  en: { mulai: 'Start', sisa: (n) => `${n} minutes left` },
}
const BahasaContext = createContext('id')
const useTeks = () => TEKS[useContext(BahasaContext)]

function Layar() {
  const t = useTeks()
  return (
    <>
      <p>{t.sisa(45)}</p>
      <button>{t.mulai}</button>
    </>
  )
}

export default function Aplikasi() {
  const [bahasa, setBahasa] = useState('id')
  return (
    <BahasaContext value={bahasa}>
      <div className="baris">
        <button onClick={() => setBahasa('id')}>Bahasa Indonesia</button>
        <button onClick={() => setBahasa('en')}>English</button>
      </div>
      <Layar />
    </BahasaContext>
  )
}
```

Tiga langkahnya: `createContext`, bungkus dengan nilainya, lalu baca dengan `useContext`. Di kode sebelum React 19 kamu akan melihat `<BahasaContext.Provider value={...}>`. Fungsinya sama.

## Teks yang berisi angka

Tulis kalimat utuh sebagai fungsi, seperti `sisa` di atas. Jangan menyambung potongan (`'Sisa ' + n + ' menit'`), karena urutan katanya berbeda di setiap bahasa.

## Kapan memakai context

- **Cocok:** bahasa, tema, keadaan game yang dibaca banyak komponen.
- **Coba dulu props**, terutama kalau hanya dua atau tiga lapis. Props membuat asal data terlihat jelas.
- Semua pembaca context digambar ulang saat nilainya berubah. Jadi jangan menaruh timer yang berubah tiap detik bersama data yang jarang berubah.

```kuis
? Komponen membaca context tanpa ada pembungkusnya. Nilai apa yang didapat?
- Error
+ Nilai bawaan dari `createContext`
- Nilai terakhir yang pernah diberikan pembungkus lain
> `createContext('id')` memberi `'id'` kalau tidak ada pembungkus di atasnya.

? Data hanya dipakai anak langsung. Mana yang lebih baik?
+ Props
- Context
- localStorage
> Context berguna saat banyak lapisan harus dilewati.
```

## Latihan

Gabungkan context dengan reducer supaya tombol di dalam `Kartu` bisa membuka kartu tanpa props fungsi. Buat `GameContext` berisi `{ terbuka, kirim }`. Kartu tertutup menampilkan tombol "Buka 12". Setelah dibuka, tampil judulnya. `Papan` menampilkan "2 kartu terbuka".

```jsx latihan
import { createContext, useContext, useReducer } from 'react'

const KARTU = [
  { nomor: 1, judul: 'Ruang depan' },
  { nomor: 12, judul: 'Kunci kecil' },
  { nomor: 27, judul: 'Laci meja' },
]

function Papan() {
  return <p>0 kartu terbuka</p>
}

function Kartu({ nomor, judul }) {
  return <div className="kartu">{nomor}</div>
}

export default function Game() {
  return (
    <>
      <Papan />
      <div className="meja">
        {KARTU.map((k) => <Kartu key={k.nomor} {...k} />)}
      </div>
    </>
  )
}
```

```cek
cek('Awalnya hanya kartu 1', ada('1 kartu terbuka') && ada('Ruang depan') && !ada('Kunci kecil'))
await klik('Buka 12')
cek('Kartu 12 terbuka', ada('Kunci kecil') && ada('2 kartu terbuka'))
cek('Kartu 27 masih tertutup', !ada('Laci meja') && semua('button').length === 1)
```

```jsx kunci
import { createContext, useContext, useReducer } from 'react'

const KARTU = [
  { nomor: 1, judul: 'Ruang depan' },
  { nomor: 12, judul: 'Kunci kecil' },
  { nomor: 27, judul: 'Laci meja' },
]
const GameContext = createContext(null)

function reducer(terbuka, aksi) {
  switch (aksi.type) {
    case 'buka':
      return terbuka.includes(aksi.nomor) ? terbuka : [...terbuka, aksi.nomor]
    default:
      throw new Error(`Aksi tidak dikenal: ${aksi.type}`)
  }
}

function Papan() {
  const { terbuka } = useContext(GameContext)
  return <p>{`${terbuka.length} kartu terbuka`}</p>
}

function Kartu({ nomor, judul }) {
  const { terbuka, kirim } = useContext(GameContext)
  return (
    <div className="kartu">
      <div className="nomor">{nomor}</div>
      {terbuka.includes(nomor)
        ? judul
        : <button onClick={() => kirim({ type: 'buka', nomor })}>{`Buka ${nomor}`}</button>}
    </div>
  )
}

export default function Game() {
  const [terbuka, kirim] = useReducer(reducer, [1])
  return (
    <GameContext value={{ terbuka, kirim }}>
      <Papan />
      <div className="meja">
        {KARTU.map((k) => <Kartu key={k.nomor} {...k} />)}
      </div>
    </GameContext>
  )
}
```

**Referensi:** [Mengoper data dengan context](https://react.dev/learn/passing-data-deeply-with-context), [Reducer dan context digabung](https://react.dev/learn/scaling-up-with-reducer-and-context) (pola di latihan ini).

@@ ref-dan-suara
# Ref: fokus dan suara

**Tujuan:** memutar bunyi gembok dan memindahkan fokus tanpa mengganggu state.

`useRef` menyimpan nilai yang bertahan di antara gambar ulang, tetapi mengubahnya **tidak** menggambar ulang layar. Isinya ada di `.current`.

| Perbedaan | `useState` | `useRef` |
|---|---|---|
| Mengubahnya menggambar ulang | Ya | Tidak |
| Dipakai untuk | Hal yang terlihat pemain | Elemen, suara, id timer |
| Dibaca saat menggambar | Ya | Jangan, hanya di event atau effect |

## Memindahkan fokus

Setelah kode salah, pemain ingin langsung mengetik lagi. Pasang ref ke elemen, lalu panggil `focus()`.

```jsx contoh
import { useRef, useState } from 'react'

export default function Gembok() {
  const [kode, setKode] = useState('')
  const [pesan, setPesan] = useState('')
  const input = useRef(null)

  function kirim(e) {
    e.preventDefault()
    if (kode === '0815') return setPesan('Terbuka!')
    setPesan('Salah. Coba lagi.')
    setKode('')
    input.current.focus()
  }

  return (
    <form className="baris" onSubmit={kirim}>
      <label>Kode <input ref={input} value={kode} onChange={(e) => setKode(e.target.value)} /></label>
      <button>Buka</button>
      <p role="status">{pesan}</p>
    </form>
  )
}
```

React mengisi `input.current` setelah elemennya muncul di layar. Sebelum itu nilainya `null`.

## Memutar suara

```jsx contoh
import { useRef, useState } from 'react'

export default function Suara() {
  const [nyala, setNyala] = useState(true)
  const bunyi = useRef(null)

  function putar() {
    if (!nyala) return
    bunyi.current ??= new Audio('/suara/klik.wav') // dibuat sekali, saat pertama dipakai
    bunyi.current.currentTime = 0
    bunyi.current.play().catch(() => {}) // browser boleh menolak; game tetap jalan
  }

  return (
    <div className="baris">
      <button onClick={putar}>Buka gembok</button>
      <button aria-pressed={nyala} onClick={() => setNyala(!nyala)}>
        Suara: {nyala ? 'nyala' : 'mati'}
      </button>
    </div>
  )
}
```

- **Browser menolak suara sebelum pemain menyentuh halaman.** Putar bunyi dari klik, bukan saat halaman dibuka.
- **`play()` mengembalikan promise** yang gagal kalau ditolak. Di sini `catch` kosong memang disengaja: suara hanya pelengkap.
- **`currentTime = 0`** membuat bunyi bisa diulang cepat.
- **Selalu sediakan tombol mati**, dan jangan jadikan suara satu-satunya petunjuk.

Di proyek Vite, letakkan berkasnya di `public/suara/klik.wav`.

```kuis
? Apa yang terjadi di layar setelah `hitung.current = 5`?
- Layar menampilkan 5 setelah effect berikutnya berjalan
+ Tidak ada, karena mengubah ref tidak menggambar ulang
- Error
> Kalau nilainya perlu terlihat, pakai state.

? Kenapa bunyi yang diputar saat halaman baru dibuka sering tidak terdengar?
+ Browser menolaknya sebelum pemain berinteraksi
- Berkas suara terlalu besar
- `useRef` baru terisi setelah pemain mengklik tombolnya
> Kebijakan autoplay mencegah halaman berbunyi tanpa diminta.
```

## Latihan

Lengkapi gembok ini. Kode salah: input dikosongkan, fokus kembali ke input, dan bunyi `/suara/klik.wav` diputar. Tombol "Suara: nyala" berganti menjadi "Suara: mati", dan saat mati tidak ada bunyi. Kode benar (`2468`) menampilkan "Terbuka".

```jsx latihan
import { useRef, useState } from 'react'

export default function Gembok() {
  const [kode, setKode] = useState('')

  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <label>Kode <input value={kode} onChange={(e) => setKode(e.target.value)} /></label>{' '}
      <button>Buka</button>
    </form>
  )
}
```

```cek
let bunyi = 0
HTMLMediaElement.prototype.play = async function () { bunyi++ }
await isi('1111'); await klik('Buka')
cek('Input kosong setelah salah', semua('input')[0].value === '')
cek('Fokus kembali ke input', document.activeElement === semua('input')[0])
cek('Bunyi diputar sekali', bunyi === 1)
await klik('Suara: nyala')
cek('Tombol berganti menjadi mati', ada('Suara: mati'))
cek('Mengganti suara tidak mengirim kode', bunyi === 1)
await isi('1111'); await klik('Buka')
cek('Tidak ada bunyi saat mati', bunyi === 1)
await isi('2468'); await klik('Buka')
cek('Kode benar membuka', ada('Terbuka'))
```

```jsx kunci
import { useRef, useState } from 'react'

export default function Gembok() {
  const [kode, setKode] = useState('')
  const [nyala, setNyala] = useState(true)
  const [terbuka, setTerbuka] = useState(false)
  const input = useRef(null)
  const bunyi = useRef(null)

  function kirim(e) {
    e.preventDefault()
    if (kode === '2468') return setTerbuka(true)
    setKode('')
    input.current.focus()
    if (!nyala) return
    bunyi.current ??= new Audio('/suara/klik.wav')
    bunyi.current.currentTime = 0
    bunyi.current.play().catch(() => {})
  }

  if (terbuka) return <p className="ok">Terbuka</p>
  return (
    <form onSubmit={kirim}>
      <label>Kode <input ref={input} value={kode} onChange={(e) => setKode(e.target.value)} /></label>{' '}
      <button>Buka</button>{' '}
      <button type="button" aria-pressed={nyala} onClick={() => setNyala(!nyala)}>
        {`Suara: ${nyala ? 'nyala' : 'mati'}`}
      </button>
    </form>
  )
}
```

`type="button"` penting. Tanpa itu, tombol di dalam form dianggap tombol kirim, dan mengganti suara akan dihitung sebagai jawaban salah.

**Referensi:** [Menyimpan nilai dengan ref](https://react.dev/learn/referencing-values-with-refs), [Mengakses DOM dengan ref](https://react.dev/learn/manipulating-the-dom-with-refs), [Audio di MDN](https://developer.mozilla.org/en-US/docs/Web/API/HTMLAudioElement).

@@ gambar-dan-gerak
# Gambar ruangan dan kartu yang berbalik

**Tujuan:** menaruh nomor kartu di atas gambar ruangan dan membalik kartu dengan animasi.

## Nomor di atas gambar

Di game kartu, pemain melihat gambar ruangan dan mengambil nomor yang ada di benda-bendanya. Simpan posisinya dalam **persen**, supaya tetap pas di HP dan layar besar.

```jsx contoh
import { useState } from 'react'

const RUANG = {
  gambar: '/gambar/ruang-depan.svg',
  alt: 'Ruang toko: jam dinding di kiri atas, meja berlaci di tengah, peti besi di kanan.',
  titik: [
    { nomor: 12, nama: 'jam dinding', x: 18, y: 25 },
    { nomor: 27, nama: 'laci meja', x: 50, y: 66 },
    { nomor: 40, nama: 'peti besi', x: 84, y: 74 },
  ],
}

export default function Ruang() {
  const [diambil, setDiambil] = useState([])
  return (
    <>
      <div style={{ position: 'relative', maxWidth: 600 }}>
        <img src={RUANG.gambar} alt={RUANG.alt} width={600} height={360}
          style={{ display: 'block', width: '100%', height: 'auto' }} />
        {RUANG.titik.map((t) => (
          <button
            key={t.nomor}
            aria-label={`Ambil kartu ${t.nomor}, ${t.nama}`}
            disabled={diambil.includes(t.nomor)}
            onClick={() => setDiambil([...diambil, t.nomor])}
            style={{ position: 'absolute', left: `${t.x}%`, top: `${t.y}%`, transform: 'translate(-50%, -50%)' }}
          >
            {t.nomor}
          </button>
        ))}
      </div>
      <p role="status">Diambil: {diambil.join(', ') || 'belum ada'}</p>
    </>
  )
}
```

- **Pembungkusnya `position: relative`**, sehingga persen dihitung dari gambar, bukan dari halaman.
- **`translate(-50%, -50%)`** membuat titik tengah tombol tepat di posisinya.
- **`width` dan `height` pada `img`** memesan tempat sejak awal, sehingga layar tidak melompat saat gambar selesai dimuat.
- **`alt` menyebut yang dibutuhkan untuk bermain**, tetapi tidak membocorkan jawaban. Jam yang menjadi petunjuk kode cukup disebut "jam dinding". Bacaan jarumnya diberikan di kartunya.

## Membalik kartu

Triknya: dua sisi ditumpuk, sisi belakang sudah diputar 180 derajat, dan sisi yang membelakangi pemain disembunyikan.

```jsx contoh
import { useState } from 'react'

const gaya = `
.balik { perspective: 800px; padding: 0; background: none; }
.balik .dalam { display: block; position: relative; width: 150px; height: 190px;
  transform-style: preserve-3d; transition: transform .5s; }
.balik[aria-pressed="true"] .dalam { transform: rotateY(180deg); }
.balik .sisi { position: absolute; inset: 0; display: grid; place-items: center; border-radius: 14px;
  -webkit-backface-visibility: hidden; backface-visibility: hidden; }
.balik .depan { background: #0f4a5c; color: #fff; font-size: 32px; }
.balik .belakang { background: #f2b632; color: #14323b; transform: rotateY(180deg); }
@media (prefers-reduced-motion: reduce) { .balik .dalam { transition: none; } }
`

export default function Kartu() {
  const [terbuka, setTerbuka] = useState(false)
  return (
    <>
      <style>{gaya}</style>
      <button className="balik" aria-pressed={terbuka} aria-label={terbuka ? 'Kartu 31, Surat lama' : 'Buka kartu 31'}
        onClick={() => setTerbuka(!terbuka)}>
        <span className="dalam">
          <span className="sisi depan">31</span>
          <span className="sisi belakang">{terbuka && 'Surat lama'}</span>
        </span>
      </button>
    </>
  )
}
```

- React hanya mengganti `aria-pressed`. CSS yang mengerjakan geraknya.
- `{terbuka && ...}` mencegah pembaca layar membacakan isi kartu sebelum dibuka. Ini bukan pengaman: isinya tetap ada di kode.
- **`prefers-reduced-motion`** menghormati pemain yang mual melihat gerakan. Kartunya tetap terbuka, hanya tanpa animasi.
- Aturan game tidak boleh menunggu animasi. State berubah saat itu juga, dan gerakan hanya hiasan.

```kuis
? Kenapa posisi nomor memakai persen, bukan piksel?
+ Posisinya tetap pas saat ukuran gambar berubah
- Persen lebih cepat digambar
- `position: absolute` hanya menerima nilai persen
> Gambar di HP lebih kecil. Posisi piksel akan meleset dari bendanya.

? Apa yang dilakukan `prefers-reduced-motion: reduce`?
- Mematikan semua gambar
+ Menerapkan gaya khusus untuk pemain yang meminta gerakan dikurangi
- Memperlambat semua animasi secara otomatis di HP yang sudah lama
> Pengaturannya berasal dari sistem operasi pemain.
```

## Latihan

Tampilkan gambar dengan `alt` yang jelas dan satu tombol "Ambil 12" serta "Ambil 40" di posisinya masing-masing. Beri gambar `display: 'block'` seperti di contoh, supaya persennya tidak meleset. Setelah diambil, tombolnya hilang dari gambar dan judul kartunya muncul di bawah dalam elemen ber-class `kartu`.

```jsx latihan
import { useState } from 'react'

const TITIK = [
  { nomor: 12, judul: 'Jam dinding', x: 18, y: 25 },
  { nomor: 40, judul: 'Peti besi', x: 84, y: 74 },
]

export default function Ruang() {
  return <img src="/gambar/ruang-depan.svg" width={600} height={360} style={{ width: '100%', height: 'auto' }} />
}
```

```cek
const gambar = semua('img')[0]
await sampai(() => gambar?.complete && gambar.clientHeight, 2000)
const tepat = (label, x, y) => {
  const t = semua('button').find((b) => b.textContent === label)?.getBoundingClientRect()
  const g = gambar.getBoundingClientRect()
  return t && Math.abs((t.left + t.width / 2 - g.left) / g.width * 100 - x) < 2 && Math.abs((t.top + t.height / 2 - g.top) / g.height * 100 - y) < 2
}
cek('Gambar punya alt yang menjelaskan', gambar?.alt.length > 10)
cek('Tombol 12 tepat di jam', tepat('Ambil 12', 18, 25))
cek('Tombol 40 tepat di peti', tepat('Ambil 40', 84, 74))
cek('Judul belum bocor', !ada('Jam dinding'))
await klik('Ambil 12')
cek('Kartu muncul di bawah', semua('.kartu').length === 1 && ada('Jam dinding'))
cek('Tombolnya hilang dari gambar', !ada('Ambil 12') && ada('Ambil 40'))
```

```jsx kunci
import { useState } from 'react'

const TITIK = [
  { nomor: 12, judul: 'Jam dinding', x: 18, y: 25 },
  { nomor: 40, judul: 'Peti besi', x: 84, y: 74 },
]

export default function Ruang() {
  const [diambil, setDiambil] = useState([])
  return (
    <>
      <div style={{ position: 'relative' }}>
        <img src="/gambar/ruang-depan.svg" alt="Ruang toko dengan jam di dinding kiri dan peti di kanan"
          width={600} height={360} style={{ display: 'block', width: '100%', height: 'auto' }} />
        {TITIK.filter((t) => !diambil.includes(t.nomor)).map((t) => (
          <button key={t.nomor} onClick={() => setDiambil([...diambil, t.nomor])}
            style={{ position: 'absolute', left: `${t.x}%`, top: `${t.y}%`, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap' }}>
            {`Ambil ${t.nomor}`}
          </button>
        ))}
      </div>
      <div className="meja">
        {diambil.map((n) => (
          <div className="kartu" key={n}>
            <div className="nomor">{n}</div>
            {TITIK.find((t) => t.nomor === n).judul}
          </div>
        ))}
      </div>
    </>
  )
}
```

`display: block` pada gambar menghilangkan celah kecil di bawahnya. Tanpa itu, tinggi pembungkus sedikit lebih besar dari gambar dan posisi persennya bergeser.

**Referensi:** [backface-visibility](https://developer.mozilla.org/en-US/docs/Web/CSS/backface-visibility), [prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion), [Tutorial game memori dengan animasi balik](https://dev.to/shaishav_patel_271fdcd61a/building-a-memory-card-game-in-react-flip-animation-match-detection-and-timer-4ph0).

@@ mencari-kesalahan
# Mencari kesalahan dan aksesibilitas

**Tujuan:** mengenali gejala bug yang umum dan membuat game yang bisa dipakai semua peserta.

## Gejala dan penyebab

| Gejala | Periksa dulu |
|---|---|
| Layar kosong | Error di Console, lupa `return`, lupa `export default` |
| Klik tidak mengubah apa pun | State diubah langsung (`push`), atau `onClick={f()}` |
| "Too many re-renders" | Setter dipanggil saat menggambar |
| Effect berjalan terus | Array ketergantungan hilang, atau berisi object yang selalu baru |
| Nilai di timer selalu lama | Pakai `set((s) => ...)` |
| "Objects are not valid as a React child" | Menampilkan object utuh, bukan salah satu isinya |
| Isian berpindah ke baris lain | `key` memakai urutan array |

## Urutan mencari bug

1. Baca error paling atas di Console. Baris pertamanya biasanya cukup.
2. Buat langkah yang selalu memunculkan bug itu.
3. Periksa datanya sebelum tampilannya: `console.log` di awal komponen, atau React DevTools.
4. Persempit: hapus bagian sampai bug hilang.
5. Perbaiki penyebabnya, bukan gejalanya.

## Aksesibilitas untuk game

- **Pakai `<button>`** untuk yang bisa diklik, bukan `<div onClick>`. Tombol langsung bisa dipakai dengan keyboard dan pembaca layar.
- **Jangan hanya mengandalkan warna.** Tulis "Benar" atau "Salah" di samping hijau dan merah.
- **Beri `alt`** pada gambar berisi petunjuk. Puzzle gambar yang tidak dijelaskan tidak bisa dimainkan semua orang.
- **Umumkan perubahan** dengan `role="status"`.
- **Ukuran sentuh** sekitar 44 piksel. Batas minimal WCAG tingkat AA adalah 24 piksel.

```kuis
? Layar menampilkan "Objects are not valid as a React child". Apa penyebab yang paling mungkin?
+ Menulis `{kartu}` padahal maksudnya `{kartu.judul}`
- Kartu tidak punya `key`
- Komponen dipanggil tanpa props yang dibutuhkannya
> React bisa menampilkan teks dan angka, tetapi tidak object biasa.

? Kenapa `<div onClick>` buruk untuk kartu?
- `div` tidak menerima klik
+ Tidak bisa difokus atau ditekan lewat keyboard
- `div` digambar ulang lebih sering daripada tombol
> `<button>` memberi fokus, Enter, Spasi, dan peran yang benar tanpa kode tambahan.
```

## Latihan: perbaiki game rusak

Game ini punya empat bug. Gejalanya: (1) kartu tidak bisa dibuka, (2) skor 0 tampil sebagai angka 0 yang aneh di bawah, (3) skor hanya bertambah 10 padahal seharusnya 20 (10 poin membuka dan 10 bonus), dan (4) kartunya tidak bisa dipakai dengan keyboard.

```jsx latihan
import { useState } from 'react'

const KARTU = [{ nomor: 1, judul: 'Ruang depan' }, { nomor: 12, judul: 'Kunci kecil' }]

export default function Game() {
  const [terbuka, setTerbuka] = useState([])
  const [skor, setSkor] = useState(0)

  function buka(nomor) {
    terbuka.push(nomor)
    setTerbuka(terbuka)
    setSkor(skor + 10) // poin membuka
    setSkor(skor + 10) // bonus kecepatan
  }

  return (
    <>
      <div className="meja">
        {KARTU.map((k) => (
          <div key={k.nomor} className="kartu" onClick={() => buka(k.nomor)}>
            {terbuka.includes(k.nomor) ? k.judul : `Kartu ${k.nomor}`}
          </div>
        ))}
      </div>
      {skor && <p>Skor: {skor}</p>}
    </>
  )
}
```

```cek
cek('Angka 0 tidak tampil', !/(^|\n)0(\n|$)/.test(teks()))
cek('Kartu memakai button', semua('button').length === 2)
await klik('Kartu 12')
cek('Kartu terbuka saat diklik', ada('Kunci kecil'))
cek('Skor bertambah 20', ada('Skor: 20'))
await klik('Kunci kecil')
cek('Kartu yang sudah terbuka tidak menambah skor', ada('Skor: 20'))
```

```jsx kunci
import { useState } from 'react'

const KARTU = [{ nomor: 1, judul: 'Ruang depan' }, { nomor: 12, judul: 'Kunci kecil' }]

export default function Game() {
  const [terbuka, setTerbuka] = useState([])
  const skor = terbuka.length * 20 // 10 poin membuka + 10 bonus

  function buka(nomor) {
    if (!terbuka.includes(nomor)) setTerbuka([...terbuka, nomor])
  }

  return (
    <>
      <div className="meja">
        {KARTU.map((k) => (
          <button key={k.nomor} className="kartu" onClick={() => buka(k.nomor)}>
            {terbuka.includes(k.nomor) ? k.judul : `Kartu ${k.nomor}`}
          </button>
        ))}
      </div>
      {skor > 0 && <p>{`Skor: ${skor}`}</p>}
    </>
  )
}
```

Ada bug kelima yang tidak disebutkan: kartu yang sudah terbuka masih menambah skor. Pemeriksaan terakhir menangkapnya. `setSkor((s) => s + 10)` dua kali juga jawaban yang benar untuk bug ketiga.

**Referensi:** [React Developer Tools](https://react.dev/learn/react-developer-tools), [Ukuran sentuh di WCAG](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [Pesan status di WCAG](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), [Antrean pembaruan state](https://react.dev/learn/queueing-a-series-of-state-updates).

@@ tugas-5
# Tugas 5: memori kartu yang bisa dilanjutkan

Buat game mencari pasangan. Tugas ini menguji effect, penyimpanan, dan penanganan klik cepat.

## Aturan

1. Ada 6 kartu (3 pasang), semuanya tertutup. Tiap kartu adalah tombol dengan `aria-label` yang diawali "Kartu 1" sampai "Kartu 6". Setelah terbuka, isinya boleh ditambahkan, misalnya "Kartu 1, 🔑".
2. Pemain membuka dua kartu. Kalau sama, keduanya tetap terbuka. Kalau beda, keduanya menutup setelah 500 ms.
3. Selama dua kartu yang berbeda masih terbuka, klik lain diabaikan. Mengklik kartu yang sama dua kali tidak dihitung sebagai pasangan.
4. Tampilkan "Langkah: 0" (bertambah setiap dua kartu dibuka) dan "Selesai!" setelah semua cocok.
5. Pasangan yang ditemukan dan jumlah langkah disimpan di `localStorage` dengan kunci `memori-v1`, lalu dimuat lagi saat halaman dibuka.
6. Tombol "Ulang" memulai dari awal.

Urutan kartu dibuat tetap supaya bisa diperiksa. Setelah lolos, coba acak sendiri.

```jsx latihan
import { useEffect, useState } from 'react'

const KARTU = ['🔑', '🕰️', '📜', '🕰️', '🔑', '📜']

export default function Memori() {
  return <p>Belum jadi</p>
}
```

```cek
const isiKartu = (n) => semua(`[aria-label^="Kartu ${n}"]`)[0]?.textContent ?? ''
cek('Enam kartu tertutup', semua('[aria-label^="Kartu "]').length === 6 && !/🔑|📜/u.test(teks()))
await klik('Kartu 1'); await klik('Kartu 1')
cek('Klik kartu yang sama bukan pasangan', isiKartu(1).includes('🔑') && ada('Langkah: 0'))
await klik('Kartu 2', 0); await klik('Kartu 3', 0)
cek('Klik ketiga diabaikan', ada('Langkah: 1') && !isiKartu(3).includes('📜'))
cek('Kartu yang beda menutup', await sampai(() => !isiKartu(1).includes('🔑')))
await klik('Kartu 1'); await klik('Kartu 5'); await tunggu(650)
cek('Pasangan tetap terbuka', isiKartu(1).includes('🔑') && isiKartu(5).includes('🔑') && ada('Langkah: 2'))
cek('Kemajuan disimpan dengan kunci memori-v1', localStorage.getItem('memori-v1') !== null)
await muatUlang()
cek('Pasangan dan langkah bertahan setelah dimuat ulang', isiKartu(1).includes('🔑') && isiKartu(5).includes('🔑') && ada('Langkah: 2'))
await klik('Kartu 2'); await klik('Kartu 4'); await klik('Kartu 3'); await klik('Kartu 6')
cek('Selesai', ada('Selesai!') && ada('Langkah: 4'))
await klik('Ulang')
cek('Ulang dari awal', ada('Langkah: 0') && !ada('Selesai!') && !isiKartu(1).includes('🔑'))
```

```jsx kunci
import { useEffect, useState } from 'react'

const KARTU = ['🔑', '🕰️', '📜', '🕰️', '🔑', '📜']
const KUNCI = 'memori-v1'
const AWAL = { cocok: [], langkah: 0 }

function muat() {
  try {
    return JSON.parse(localStorage.getItem(KUNCI)) ?? AWAL
  } catch {
    return AWAL
  }
}

export default function Memori() {
  const [game, setGame] = useState(muat)
  const [dibuka, setDibuka] = useState([]) // paling banyak dua posisi

  useEffect(() => {
    localStorage.setItem(KUNCI, JSON.stringify(game))
  }, [game])

  useEffect(() => {
    if (dibuka.length < 2) return
    const id = setTimeout(() => setDibuka([]), 500)
    return () => clearTimeout(id)
  }, [dibuka])

  function klik(i) {
    if (dibuka.length === 2 || dibuka.includes(i) || game.cocok.includes(i)) return
    if (dibuka.length === 0) return setDibuka([i])

    const [pertama] = dibuka
    const sama = KARTU[pertama] === KARTU[i]
    setGame({
      langkah: game.langkah + 1,
      cocok: sama ? [...game.cocok, pertama, i] : game.cocok,
    })
    setDibuka(sama ? [] : [pertama, i])
  }

  return (
    <>
      <p>{`Langkah: ${game.langkah}`}</p>
      <div className="meja">
        {KARTU.map((isi, i) => {
          const terlihat = dibuka.includes(i) || game.cocok.includes(i)
          return (
            <button
              key={i}
              aria-label={terlihat ? `Kartu ${i + 1}, ${isi}` : `Kartu ${i + 1}`}
              className={terlihat ? 'kartu' : 'kartu tertutup'}
              onClick={() => klik(i)}
            >
              {terlihat ? isi : '?'}
            </button>
          )
        })}
      </div>
      {game.cocok.length === KARTU.length && <h2>Selesai!</h2>}
      <button onClick={() => { setGame(AWAL); setDibuka([]) }}>Ulang</button>
    </>
  )
}
```

## Periksa sendiri

- [ ] Setelah menemukan satu pasang dan menekan Jalankan lagi, pasangan itu masih terbuka.
- [ ] Mengklik secepat mungkin tidak merusak game.
- [ ] Tantangan: acak kartunya, dan simpan urutannya supaya tidak berubah saat dilanjutkan.

**Pembahasan:** `key={i}` aman di sini karena posisi kartu tidak pernah berubah. Kartu yang sedang dibuka sengaja tidak disimpan, supaya pemain yang kembali tidak menemukan game dalam keadaan setengah jalan. `aria-label` ikut berubah setelah kartu terbuka, supaya pengguna pembaca layar juga tahu isinya.
