@@ minggu State dan interaksi
Membuat game bereaksi pada pemain: klik, ketikan, jawaban benar dan salah.

@@ state-dan-event
# State dan event

**Tujuan:** menyimpan hal yang berubah selama permainan dan memperbaruinya saat pemain mengklik.

Variabel biasa tidak cukup. Mengubahnya tidak membuat layar digambar ulang, dan nilainya kembali ke awal setiap kali komponen dipanggil. `useState` menyelesaikan keduanya.

```jsx contoh
import { useState } from 'react'

export default function KartuBalik() {
  const [terbuka, setTerbuka] = useState(false)

  return (
    <button
      className={terbuka ? 'kartu' : 'kartu tertutup'}
      onClick={() => setTerbuka(!terbuka)}
    >
      <div className="nomor">31</div>
      {terbuka ? 'Surat lama: "Lihat jam tiga kali."' : 'Klik untuk membuka'}
    </button>
  )
}
```

`useState(false)` mengembalikan dua hal: nilai sekarang dan fungsi untuk mengubahnya. Memanggil fungsi itu meminta React menggambar ulang.

## Kirim fungsinya, jangan panggil

```js
<button onClick={buka}>            // benar: React memanggilnya saat diklik
<button onClick={() => buka(27)}>  // benar: dengan argumen
<button onClick={buka(27)}>        // salah: langsung terpanggil saat digambar
```

Bentuk yang salah sering berakhir dengan error "Too many re-renders".

## State adalah foto sesaat

Di dalam satu kali klik, nilai state tidak berubah walaupun setter sudah dipanggil. Kalau nilai baru bergantung pada nilai lama, kirim fungsi ke setter.

```jsx contoh
import { useState } from 'react'

export default function Skor() {
  const [a, setA] = useState(0)
  const [b, setB] = useState(0)

  return (
    <>
      <p>A: {a}, B: {b}</p>
      <button onClick={() => { setA(a + 1); setA(a + 1); setA(a + 1) }}>A +3?</button>{' '}
      <button onClick={() => { setB((n) => n + 1); setB((n) => n + 1); setB((n) => n + 1) }}>B +3</button>
    </>
  )
}
```

A hanya bertambah 1, karena ketiganya menghitung dari nilai `a` yang sama. B bertambah 3.

## Aturan hook

Fungsi berawalan `use` adalah hook. Panggil hanya di tingkat teratas komponen: tidak di dalam `if`, loop, atau fungsi event.

```kuis
? Kenapa `let skor = 0` di dalam komponen tidak cukup?
+ Mengubahnya tidak menggambar ulang layar, dan nilainya kembali ke 0
- `let` tidak boleh dipakai di dalam komponen, hanya `const` yang boleh
- Angka harus disimpan sebagai teks
> State bertahan di antara gambar ulang dan memicu gambar ulang saat diubah.

? Apa yang salah dari `onClick={buka()}`?
- Tidak ada, `buka` tetap dipanggil setiap kali tombolnya diklik
+ `buka` dipanggil saat komponen digambar, bukan saat diklik
- Harus `onclick`
> `onClick` membutuhkan fungsi, sedangkan `buka()` memberikan hasil pemanggilannya.
```

## Latihan

Buat penghitung salah jawab. Tombol "Salah" menambah hitungan. Layar menampilkan "Salah: 0". Setelah 3 kali salah, tombolnya nonaktif dan muncul "Coba minta petunjuk". Tombol "Ulangi" mengembalikan ke 0.

```jsx latihan
import { useState } from 'react'

export default function Penghitung() {
  return (
    <>
      <p>Salah: 0</p>
      <button>Salah</button> <button>Ulangi</button>
    </>
  )
}
```

```cek
cek('Awalnya 0', ada('Salah: 0'))
await klik('Salah')
cek('Satu klik menjadi 1', ada('Salah: 1'))
await klik('Salah'); await klik('Salah')
cek('Saran muncul setelah 3', ada('Salah: 3') && ada('Coba minta petunjuk'))
cek('Tombol Salah nonaktif', semua('button').find((b) => b.textContent === 'Salah').disabled)
await klik('Ulangi')
cek('Ulangi mengembalikan ke 0', ada('Salah: 0') && !ada('Coba minta petunjuk'))
```

```jsx kunci
import { useState } from 'react'

export default function Penghitung() {
  const [salah, setSalah] = useState(0)
  const mentok = salah >= 3

  return (
    <>
      <p>{`Salah: ${salah}`}</p>
      <button disabled={mentok} onClick={() => setSalah((n) => n + 1)}>Salah</button>{' '}
      <button onClick={() => setSalah(0)}>Ulangi</button>
      {mentok && <p>Coba minta petunjuk</p>}
    </>
  )
}
```

Perhatikan `mentok` tidak disimpan di state. Nilainya bisa dihitung dari `salah`.

**Referensi:** [State, memori komponen](https://react.dev/learn/state-a-components-memory), [Merespons event](https://react.dev/learn/responding-to-events), [State sebagai foto](https://react.dev/learn/state-as-a-snapshot), [Antrean pembaruan state](https://react.dev/learn/queueing-a-series-of-state-updates).

@@ form-gembok
# Form: gembok kode 4 angka

**Tujuan:** membaca ketikan pemain, memvalidasinya, dan memberi umpan balik.

Input yang nilainya berasal dari state disebut *controlled input*. State menjadi satu-satunya sumber kebenaran, dan input hanya menampilkannya.

```jsx contoh
import { useState } from 'react'

export default function Gembok() {
  const [kode, setKode] = useState('')
  const [pesan, setPesan] = useState(null)

  function kirim(e) {
    e.preventDefault() // jangan muat ulang halaman
    if (kode === '0815') setPesan({ benar: true, teks: 'Klik! Laci terbuka.' })
    else {
      setPesan({ benar: false, teks: 'Kode salah. Waktu berkurang 1 menit.' })
      setKode('')
    }
  }

  return (
    <form onSubmit={kirim}>
      <label htmlFor="kode">Kode laci (petunjuk: 0815)</label>
      <div className="baris">
        <input
          id="kode"
          value={kode}
          onChange={(e) => setKode(e.target.value.replace(/\D/g, '').slice(0, 4))}
          inputMode="numeric"
          autoComplete="off"
        />
        <button disabled={kode.length < 4}>Buka</button>
      </div>
      {pesan && <p role="status" className={pesan.benar ? 'ok' : 'salah'}>{pesan.teks}</p>}
    </form>
  )
}
```

## Yang perlu diperhatikan

- **Pakai `<form>` dan `onSubmit`**, bukan `onClick` di tombol. Dengan begitu Enter juga berfungsi.
- **Simpan kode sebagai teks.** Sebagai angka, `0815` menjadi `815`.
- **Bersihkan saat diketik.** `replace(/\D/g, '')` membuang semua yang bukan angka.
- **`inputMode="numeric"`** memunculkan papan angka di HP.
- **`role="status"`** membuat pembaca layar mengumumkan pesannya.
- **Cegah kirim yang belum lengkap.** Pemain tidak boleh kena penalti karena salah pencet.

> Jawaban yang ada di kode browser bisa dibaca siapa pun lewat DevTools. Untuk game training itu biasanya tidak masalah. Kalau ada hadiah atau nilai resmi, jawabannya harus diperiksa di server.

```kuis
? Kenapa kode gembok disimpan sebagai teks?
+ Angka nol di depan akan hilang kalau disimpan sebagai angka
- React tidak bisa menyimpan angka yang berasal dari input
- Supaya lebih cepat
> `Number('0815')` menjadi 815, sehingga kode berawalan nol tidak pernah cocok.

? Input diberi `value={kode}` tanpa `onChange`. Apa yang terjadi?
- Bisa diketik seperti biasa, tetapi state-nya tidak ikut berubah
+ Tidak bisa diketik, karena nilainya selalu mengikuti state
- Halaman error
> State tidak pernah berubah, jadi input selalu menampilkan nilai yang sama.
```

## Latihan

Buat gembok kata. Jawabannya `DELAPAN`. Huruf besar, huruf kecil, dan spasi di pinggir diabaikan. Kalau benar tampilkan "Terbuka". Kalau salah tampilkan "Salah, coba lagi" dan jumlah percobaan, misalnya "Percobaan: 1". Isian kosong tidak dihitung.

```jsx latihan
import { useState } from 'react'

const JAWABAN = 'DELAPAN'

export default function GembokKata() {
  return (
    <form>
      <label>
        Jawaban <input />
      </label>{' '}
      <button>Kirim</button>
    </form>
  )
}
```

```cek
await isi('   '); await klik('Kirim')
cek('Isian kosong tidak dihitung', !ada('Percobaan: 1') && !ada('Salah, coba lagi'))
await isi('tujuh'); await klik('Kirim')
cek('Jawaban salah memberi pesan', ada('Salah, coba lagi') && ada('Percobaan: 1'))
await isi(' delapan '); await klik('Kirim')
cek('Huruf kecil dan spasi diterima', ada('Terbuka') && !ada('Salah, coba lagi'))
```

```jsx kunci
import { useState } from 'react'

const JAWABAN = 'DELAPAN'

export default function GembokKata() {
  const [isian, setIsian] = useState('')
  const [percobaan, setPercobaan] = useState(0)
  const [status, setStatus] = useState('main') // 'main' | 'salah' | 'terbuka'

  function kirim(e) {
    e.preventDefault()
    const jawaban = isian.trim().toUpperCase()
    if (!jawaban) return
    setPercobaan((n) => n + 1)
    setStatus(jawaban === JAWABAN ? 'terbuka' : 'salah')
  }

  if (status === 'terbuka') return <p className="ok">Terbuka</p>

  return (
    <form onSubmit={kirim}>
      <label>
        Jawaban <input value={isian} onChange={(e) => setIsian(e.target.value)} />
      </label>{' '}
      <button>Kirim</button>
      {status === 'salah' && <p role="status" className="salah">Salah, coba lagi</p>}
      {percobaan > 0 && <p>{`Percobaan: ${percobaan}`}</p>}
    </form>
  )
}
```

**Referensi:** [Input dengan state](https://react.dev/learn/reacting-to-input-with-state), [Referensi elemen input](https://react.dev/reference/react-dom/components/input).

@@ state-object-array
# State berisi object dan array

**Tujuan:** memperbarui daftar kartu dan data pemain dengan benar.

Aturannya sama seperti minggu 1: buat salinan, lalu ubah salinannya.

```jsx contoh
import { useState } from 'react'

const KARTU = [
  { nomor: 1, judul: 'Ruang depan', terlihat: [12, 27] },
  { nomor: 12, judul: 'Kunci kecil', terlihat: [] },
  { nomor: 27, judul: 'Laci meja', terlihat: [31] },
  { nomor: 31, judul: 'Surat lama', terlihat: [] },
]

export default function Meja() {
  const [terbuka, setTerbuka] = useState([1])

  // Kartu boleh diambil kalau nomornya terlihat di kartu yang sudah terbuka.
  const bolehDiambil = terbuka
    .flatMap((n) => KARTU.find((k) => k.nomor === n).terlihat)
    .filter((n) => !terbuka.includes(n))

  return (
    <>
      <div className="meja">
        {terbuka.map((n) => {
          const k = KARTU.find((k) => k.nomor === n)
          return (
            <div className="kartu" key={n}>
              <div className="nomor">{n}</div>
              {k.judul}
            </div>
          )
        })}
      </div>
      <div className="baris">
        {bolehDiambil.map((n) => (
          <button key={n} onClick={() => setTerbuka([...terbuka, n])}>Ambil {n}</button>
        ))}
      </div>
    </>
  )
}
```

## Simpan sesedikit mungkin

State hanya berisi `[1, 12]`, bukan salinan kartu lengkap. Judul dan isi kartu tidak pernah berubah, jadi tempatnya di konstanta. Daftar `bolehDiambil` dihitung dari state.

Sebelum menambah state, tanyakan:

1. Apakah nilainya berubah selama main? Kalau tidak, jadikan konstanta.
2. Apakah bisa dihitung dari state atau props lain? Kalau bisa, hitung saja.
3. Apakah dua state selalu berubah bersama? Mungkin seharusnya satu.

Semakin sedikit state, semakin kecil kemungkinan dua bagian layar saling bertentangan.

```jsx contoh
import { useState } from 'react'

export default function Tim() {
  const [tim, setTim] = useState([
    { id: 1, nama: 'Merah', skor: 0 },
    { id: 2, nama: 'Biru', skor: 0 },
  ])

  const tambah = (id) =>
    setTim(tim.map((t) => (t.id === id ? { ...t, skor: t.skor + 10 } : t)))

  return tim.map((t) => (
    <div className="baris" key={t.id}>
      {t.nama}: {t.skor}
      <button onClick={() => tambah(t.id)}>+10 {t.nama}</button>
    </div>
  ))
}
```

```kuis
? `terbuka.push(27); setTerbuka(terbuka)`. Kenapa layar tidak berubah?
- `push` baru berjalan setelah komponen selesai digambar, jadi terlambat
+ Array-nya masih object yang sama, jadi React menganggap tidak ada perubahan
- Nomor harus berupa teks
> Pakai `setTerbuka([...terbuka, 27])` supaya array-nya baru.

? Kamu punya state `terbuka` dan ingin menampilkan jumlahnya. Apa yang sebaiknya dilakukan?
+ Pakai `terbuka.length` langsung
- Buat state `jumlah` dan perbarui di setiap klik
- Simpan di variabel global
> Nilai yang bisa dihitung tidak perlu disimpan. State ganda mudah tidak sinkron.
```

## Latihan

Buat tas benda. Klik benda untuk memilihnya, dan klik lagi untuk membatalkan. Benda terpilih memakai class `kartu dipilih`. Paling banyak dua benda bisa dipilih, dan klik benda ketiga diabaikan. Tampilkan "Dipilih: 0/2".

```jsx latihan
import { useState } from 'react'

const BENDA = ['Kunci', 'Pita', 'Senter', 'Baterai']

export default function Tas() {
  return (
    <div className="meja">
      {BENDA.map((b) => (
        <button className="kartu" key={b}>{b}</button>
      ))}
    </div>
  )
}
```

```cek
const pilih = () => semua('.kartu.dipilih').map((e) => e.textContent).join()
cek('Awalnya Dipilih: 0/2', ada('Dipilih: 0/2'))
await klik('Senter'); await klik('Baterai')
cek('Dua benda terpilih', pilih() === 'Senter,Baterai' && ada('Dipilih: 2/2'))
await klik('Kunci')
cek('Benda ketiga diabaikan', pilih() === 'Senter,Baterai')
await klik('Senter')
cek('Klik lagi membatalkan', pilih() === 'Baterai' && ada('Dipilih: 1/2'))
```

```jsx kunci
import { useState } from 'react'

const BENDA = ['Kunci', 'Pita', 'Senter', 'Baterai']

export default function Tas() {
  const [dipilih, setDipilih] = useState([])

  function klik(benda) {
    if (dipilih.includes(benda)) setDipilih(dipilih.filter((b) => b !== benda))
    else if (dipilih.length < 2) setDipilih([...dipilih, benda])
  }

  return (
    <>
      <p>{`Dipilih: ${dipilih.length}/2`}</p>
      <div className="meja">
        {BENDA.map((b) => (
          <button
            key={b}
            className={dipilih.includes(b) ? 'kartu dipilih' : 'kartu'}
            aria-pressed={dipilih.includes(b)}
            onClick={() => klik(b)}
          >
            {b}
          </button>
        ))}
      </div>
    </>
  )
}
```

**Referensi:** [Object di state](https://react.dev/learn/updating-objects-in-state), [Array di state](https://react.dev/learn/updating-arrays-in-state), [Memilih struktur state](https://react.dev/learn/choosing-the-state-structure).

@@ berbagi-state
# Berbagi state antar komponen

**Tujuan:** membuat gembok, meja, dan papan status memakai data yang sama.

Saat dua komponen membutuhkan data yang sama, pindahkan state ke induk terdekat dari keduanya. Data turun lewat props, dan permintaan perubahan naik lewat fungsi.

```jsx contoh
import { useState } from 'react'

function Gembok({ kode, saatBenar, saatSalah }) {
  const [isian, setIsian] = useState('') // hanya dipakai di sini, jadi tetap di sini

  function kirim(e) {
    e.preventDefault()
    if (isian === kode) saatBenar()
    else saatSalah()
    setIsian('')
  }
  return (
    <form className="baris" onSubmit={kirim}>
      <input aria-label="Kode" value={isian} onChange={(e) => setIsian(e.target.value)} />
      <button>Buka</button>
    </form>
  )
}

function Papan({ menit, terbuka }) {
  return <p>Sisa {menit} menit. Laci {terbuka ? 'terbuka' : 'terkunci'}.</p>
}

export default function Game() {
  const [menit, setMenit] = useState(45)
  const [terbuka, setTerbuka] = useState(false)

  return (
    <>
      <Papan menit={menit} terbuka={terbuka} />
      <p>Kode laci: 0815</p>
      <Gembok
        kode="0815"
        saatBenar={() => setTerbuka(true)}
        saatSalah={() => setMenit((m) => m - 1)}
      />
    </>
  )
}
```

`Gembok` tidak tahu soal waktu atau laci. Ia hanya melapor benar atau salah. Karena itu komponen yang sama bisa dipakai untuk semua gembok.

## Mengosongkan komponen dengan key

Kalau pemain pindah dari kartu 27 ke kartu 40 dan komponen `Gembok` yang sama dipakai, isiannya ikut terbawa. Beri `key` yang berbeda, dan React membuatnya dari awal:

```js
<Gembok key={kartu.nomor} kode={kartu.kode} />
```

## Cara memulai layar baru

1. Gambar layarnya, lalu lingkari bagian-bagiannya. Itu komponennya.
2. Buat versi diam dari data.
3. Tentukan state sesedikit mungkin.
4. Tentukan pemilik tiap state: induk terdekat dari semua yang memakainya.
5. Pasang fungsi supaya anak bisa meminta perubahan.

```kuis
? `Timer` dan `Gembok` bersaudara dan sama-sama memakai `waktu`. Di mana state-nya?
- Di `Timer`
- Di keduanya, lalu disamakan
+ Di induk keduanya
> Induk terdekat memegang satu nilai dan membaginya lewat props.

? Isian gembok masih berisi kode lama saat kartu berganti. Apa solusi paling sederhana?
+ Beri `key={kartu.nomor}` pada komponen gembok
- Muat ulang halaman
- Simpan isian di localStorage lalu hapus saat berganti
> `key` yang berubah membuat React membuang komponen lama beserta state-nya.
```

## Latihan

Ada dua gembok. Pindahkan state ke `Game` supaya papan menampilkan "Terbuka: 0/2", dan setelah keduanya terbuka tampil "Pintu keluar terbuka!". Gembok yang sudah terbuka menampilkan "Terbuka" menggantikan formnya.

```jsx latihan
import { useState } from 'react'

const GEMBOK = [
  { id: 'laci', nama: 'Laci', kode: '11' },
  { id: 'peti', nama: 'Peti', kode: '22' },
]

function Gembok({ nama, kode }) {
  const [isian, setIsian] = useState('')
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <label>{nama} <input value={isian} onChange={(e) => setIsian(e.target.value)} /></label>{' '}
      <button>{`Buka ${nama}`}</button>
    </form>
  )
}

export default function Game() {
  return GEMBOK.map((g) => <Gembok key={g.id} {...g} />)
}
```

```cek
cek('Awalnya Terbuka: 0/2', ada('Terbuka: 0/2'))
await isi('99', 0); await klik('Buka Laci')
cek('Kode salah tidak membuka', ada('Terbuka: 0/2'))
await isi('11', 0); await klik('Buka Laci')
cek('Laci terbuka, tersisa satu form', ada('Terbuka: 1/2') && semua('form').length === 1)
cek('Pintu belum terbuka', !ada('Pintu keluar terbuka!'))
await isi('22', 0); await klik('Buka Peti')
cek('Pintu keluar terbuka', ada('Terbuka: 2/2') && ada('Pintu keluar terbuka!'))
```

```jsx kunci
import { useState } from 'react'

const GEMBOK = [
  { id: 'laci', nama: 'Laci', kode: '11' },
  { id: 'peti', nama: 'Peti', kode: '22' },
]

function Gembok({ nama, kode, terbuka, saatBuka }) {
  const [isian, setIsian] = useState('')
  if (terbuka) return <p className="ok">{nama}: Terbuka</p>

  function kirim(e) {
    e.preventDefault()
    if (isian === kode) saatBuka()
    else setIsian('')
  }
  return (
    <form onSubmit={kirim}>
      <label>{nama} <input value={isian} onChange={(e) => setIsian(e.target.value)} /></label>{' '}
      <button>{`Buka ${nama}`}</button>
    </form>
  )
}

export default function Game() {
  const [terbuka, setTerbuka] = useState([])
  return (
    <>
      <p>{`Terbuka: ${terbuka.length}/${GEMBOK.length}`}</p>
      {GEMBOK.map((g) => (
        <Gembok
          key={g.id}
          {...g}
          terbuka={terbuka.includes(g.id)}
          saatBuka={() => setTerbuka([...terbuka, g.id])}
        />
      ))}
      {terbuka.length === GEMBOK.length && <h2>Pintu keluar terbuka!</h2>}
    </>
  )
}
```

**Referensi:** [Berbagi state](https://react.dev/learn/sharing-state-between-components), [Mempertahankan dan mengosongkan state](https://react.dev/learn/preserving-and-resetting-state), [Berpikir dengan React](https://react.dev/learn/thinking-in-react).

@@ tugas-3
# Tugas 3: kuis training

Buat kuis seperti yang dipakai di sesi training: satu pertanyaan per layar, umpan balik setelah menjawab, dan ringkasan di akhir.

## Yang harus ada

1. Tampilkan "Soal 1 dari 3", pertanyaannya, dan satu tombol untuk tiap pilihan.
2. Setelah pemain memilih, semua pilihan nonaktif. Tampil "Benar!" atau "Kurang tepat." diikuti penjelasannya, dan tombol "Lanjut".
3. Setelah soal terakhir, tampil "Skor: 2/3" dan tombol "Main lagi" yang mengulang dari awal.
4. Skor tidak bertambah dua kali untuk soal yang sama.

Pikirkan dulu: state apa saja yang benar-benar perlu disimpan?

```jsx latihan
import { useState } from 'react'

const SOAL = [
  { tanya: 'Kartu mana yang boleh diambil?', opsi: ['Semua', 'Yang nomornya terlihat'], benar: 1, alasan: 'Nomornya harus terlihat di kartu yang terbuka.' },
  { tanya: 'Kapan logika dipisah dari tampilan?', opsi: ['Sejak awal', 'Setelah rilis'], benar: 0, alasan: 'Lebih mudah dites dan diubah.' },
  { tanya: 'Siapa yang mengubah state induk?', opsi: ['Anak', 'Tidak ada', 'Induk'], benar: 2, alasan: 'Anak hanya meminta lewat fungsi.' },
]

export default function Kuis() {
  return <p>Belum jadi</p>
}
```

```cek
cek('Soal pertama tampil', ada('Soal 1 dari 3') && ada('Kartu mana'))
await klik('Yang nomornya terlihat')
cek('Umpan balik benar dan alasannya', ada('Benar!') && ada('harus terlihat'))
cek('Pilihan nonaktif setelah menjawab', semua('button').find((b) => b.textContent === 'Semua').disabled)
await klik('Lanjut')
cek('Pindah ke soal 2 tanpa umpan balik lama', ada('Soal 2 dari 3') && !ada('Benar!'))
await klik('Setelah rilis')
cek('Umpan balik salah', ada('Kurang tepat.'))
await klik('Lanjut'); await klik('Induk'); await klik('Lanjut')
cek('Skor akhir 2/3', ada('Skor: 2/3'))
await klik('Main lagi')
cek('Main lagi mengulang dari soal 1', ada('Soal 1 dari 3'))
await klik('Semua'); await klik('Lanjut'); await klik('Setelah rilis'); await klik('Lanjut'); await klik('Anak'); await klik('Lanjut')
cek('Skor direset saat main lagi', ada('Skor: 0/3'))
```

```jsx kunci
import { useState } from 'react'

const SOAL = [
  { tanya: 'Kartu mana yang boleh diambil?', opsi: ['Semua', 'Yang nomornya terlihat'], benar: 1, alasan: 'Nomornya harus terlihat di kartu yang terbuka.' },
  { tanya: 'Kapan logika dipisah dari tampilan?', opsi: ['Sejak awal', 'Setelah rilis'], benar: 0, alasan: 'Lebih mudah dites dan diubah.' },
  { tanya: 'Siapa yang mengubah state induk?', opsi: ['Anak', 'Tidak ada', 'Induk'], benar: 2, alasan: 'Anak hanya meminta lewat fungsi.' },
]

function Soal({ soal, dipilih, saatPilih }) {
  const sudah = dipilih !== undefined
  return (
    <>
      <h2>{soal.tanya}</h2>
      <div className="baris">
        {soal.opsi.map((o, i) => (
          <button key={o} disabled={sudah} onClick={() => saatPilih(i)}>{o}</button>
        ))}
      </div>
      {sudah && (
        <p role="status" className={dipilih === soal.benar ? 'ok' : 'salah'}>
          {dipilih === soal.benar ? 'Benar!' : 'Kurang tepat.'} {soal.alasan}
        </p>
      )}
    </>
  )
}

export default function Kuis() {
  const [nomor, setNomor] = useState(0)
  const [jawaban, setJawaban] = useState([])

  if (nomor === SOAL.length) {
    const skor = SOAL.filter((s, i) => s.benar === jawaban[i]).length
    return (
      <>
        <h2>{`Skor: ${skor}/${SOAL.length}`}</h2>
        <button onClick={() => { setNomor(0); setJawaban([]) }}>Main lagi</button>
      </>
    )
  }

  return (
    <>
      <p>{`Soal ${nomor + 1} dari ${SOAL.length}`}</p>
      <Soal
        soal={SOAL[nomor]}
        dipilih={jawaban[nomor]}
        saatPilih={(i) => setJawaban([...jawaban, i])}
      />
      {jawaban[nomor] !== undefined && (
        <button onClick={() => setNomor(nomor + 1)}>Lanjut</button>
      )}
    </>
  )
}
```

## Periksa sendiri

- [ ] Aku hanya memakai dua state, atau bisa menjelaskan kenapa butuh lebih.
- [ ] Kuis masih bisa dipakai hanya dengan keyboard.
- [ ] Menambah soal keempat tidak membutuhkan perubahan kode.

**Pembahasan:** kunci menyimpan `nomor` dan `jawaban`, bukan skor. Skor dihitung dari jawaban, sehingga tidak mungkin bertambah dua kali. Bonusnya, layar akhir bisa menampilkan soal mana yang salah tanpa state baru.
