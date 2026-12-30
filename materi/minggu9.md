@@ minggu Bekal kerja (tambahan)
Dipelajari setelah proyek web. Isinya hal yang sering muncul di tim: tes komponen, menahan error, menyeret kartu, dan alat yang belum dibahas.

@@ tes-komponen
# Mengetes komponen

**Tujuan:** menulis tes yang memakai game seperti pemain, supaya perubahan berikutnya tidak merusaknya diam-diam.

Di [proyek laptop](#/vite-dan-deploy) kamu sudah mengetes reducer. Tes komponen melangkah lebih jauh: komponennya digambar, tombolnya ditekan, lalu yang diperiksa adalah **yang terlihat pemain**.

## Memasang alatnya

```bash
npm install -D vitest jsdom @testing-library/react @testing-library/user-event
```

| Alat | Tugasnya |
|---|---|
| Vitest | Menjalankan tes dan melaporkan hasilnya |
| jsdom | Halaman tiruan, supaya tes tidak perlu membuka browser |
| Testing Library | Menggambar komponen dan mencari elemen |
| user-event | Mengetik dan menekan seperti pemain |

## Tes pertama

Simpan sebagai `src/komponen/Gembok.test.jsx`, lalu jalankan `npx vitest`.

```jsx
// @vitest-environment jsdom
import { afterEach, expect, test } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Gembok } from './Gembok.jsx'

afterEach(cleanup)

test('kode benar membuka gembok', async () => {
  const pemain = userEvent.setup()
  render(<Gembok kode="0815" />)

  await pemain.type(screen.getByLabelText('Kode'), '0815')
  await pemain.click(screen.getByRole('button', { name: 'Buka' }))

  expect(await screen.findByText('Terbuka')).toBeTruthy()
})
```

Komponen yang dites:

```jsx
import { useState } from 'react'

export function Gembok({ kode }) {
  const [isian, setIsian] = useState('')
  const [terbuka, setTerbuka] = useState(false)
  if (terbuka) return <p>Terbuka</p>
  return (
    <>
      <label>Kode <input value={isian} onChange={(e) => setIsian(e.target.value)} /></label>
      <button onClick={() => setTerbuka(isian === kode)}>Buka</button>
    </>
  )
}
```

## Tiga kebiasaan baik

1. **Cari elemen seperti pemain mencarinya:** lewat label atau nama tombol, bukan class. Bonusnya, tes gagal kalau tombolnya tidak punya nama.
2. **Tunggu hasil, bukan waktu.** `findByText` menunggu sampai teksnya muncul. `setTimeout(500)` di dalam tes akan gagal di komputer yang lambat.
3. **Pastikan tesnya bisa gagal.** Rusak komponennya sebentar. Kalau tes tetap lolos, tes itu tidak menjaga apa pun.

```kuis
? Mana yang paling pantas diperiksa oleh tes komponen?
- Nilai state `isian` setelah mengetik
+ Tulisan "Terbuka" muncul
- Fungsi `setTerbuka` dipanggil sekali
> State dan nama fungsi boleh berubah saat kode dirapikan. Yang dilihat pemain tidak.

? Tes selalu lolos, bahkan setelah aturan gembok dihapus. Apa artinya?
- Komponennya sangat stabil
- Vitest perlu dipasang ulang
+ Tes itu tidak memeriksa aturannya
> Tes yang tidak pernah gagal tidak memberi informasi.
```

## Latihan: tangkap gembok yang rusak

Editor ini tidak menjalankan Vitest, jadi tersedia alat mini dengan cara pakai yang mirip. Aturan gemboknya: kode `0815` menampilkan "Terbuka", kode salah menampilkan "Salah", dan **tiga** kali salah menampilkan "Terkunci".

Lengkapi `tesGembok`. Penilai akan memasang empat gembok rusak lewat `buatGembok`, dan tesmu harus menangkap semuanya.

```jsx latihan
import { useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'

// ---------- Alat mini, tidak perlu diubah ----------
export function render(ui) {
  const wadah = document.createElement('div')
  flushSync(() => createRoot(wadah).render(ui))
  return {
    ada: (teks) => wadah.textContent.includes(teks),
    klik: (nama) => flushSync(() => [...wadah.querySelectorAll('button')].find((b) => b.textContent === nama)?.click()),
    isi: (nilai) => flushSync(() => {
      const input = wadah.querySelector('input')
      if (!input) return
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, nilai)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    }),
  }
}
export function pastikan(nama, syarat) {
  if (!syarat) throw new Error(nama)
}

// ---------- Komponen yang dites ----------
export function buatGembok({ benar = (kode) => kode === '0815', batas = 3 } = {}) {
  return function Gembok() {
    const [isian, setIsian] = useState('')
    const [pesan, setPesan] = useState('')
    const [salah, setSalah] = useState(0)
    if (salah >= batas) return <p>Terkunci</p>
    function buka() {
      if (benar(isian)) return setPesan('Terbuka')
      setPesan('Salah')
      setSalah(salah + 1)
    }
    return (
      <>
        <label>Kode <input value={isian} onChange={(e) => setIsian(e.target.value)} /></label>
        <button onClick={buka}>Buka</button>
        <p>{pesan}</p>
      </>
    )
  }
}

// ---------- Tugasmu ----------
export function tesGembok(Gembok) {
  const layar = render(<Gembok />)
  layar.isi('0815')
  layar.klik('Buka')
  // pastikan('kode benar membuka', ...)
}

try {
  tesGembok(buatGembok())
  console.log('Semua tes lolos')
} catch (e) {
  console.log('Gagal:', e.message)
}
```

```cek
const lolos = (aturan) => { try { modul.tesGembok(modul.buatGembok(aturan)); return true } catch { return false } }
cek('Gembok yang benar lolos', lolos())
cek('Menangkap gembok yang menolak kode benar', !lolos({ benar: () => false }))
cek('Menangkap gembok yang menerima semua kode', !lolos({ benar: () => true }))
cek('Menangkap gembok yang tidak pernah terkunci', !lolos({ batas: 99 }))
cek('Menangkap gembok yang terkunci setelah dua kali', !lolos({ batas: 2 }))
```

```jsx kunci
import { useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'

// ---------- Alat mini, tidak perlu diubah ----------
export function render(ui) {
  const wadah = document.createElement('div')
  flushSync(() => createRoot(wadah).render(ui))
  return {
    ada: (teks) => wadah.textContent.includes(teks),
    klik: (nama) => flushSync(() => [...wadah.querySelectorAll('button')].find((b) => b.textContent === nama)?.click()),
    isi: (nilai) => flushSync(() => {
      const input = wadah.querySelector('input')
      if (!input) return
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, nilai)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    }),
  }
}
export function pastikan(nama, syarat) {
  if (!syarat) throw new Error(nama)
}

// ---------- Komponen yang dites ----------
export function buatGembok({ benar = (kode) => kode === '0815', batas = 3 } = {}) {
  return function Gembok() {
    const [isian, setIsian] = useState('')
    const [pesan, setPesan] = useState('')
    const [salah, setSalah] = useState(0)
    if (salah >= batas) return <p>Terkunci</p>
    function buka() {
      if (benar(isian)) return setPesan('Terbuka')
      setPesan('Salah')
      setSalah(salah + 1)
    }
    return (
      <>
        <label>Kode <input value={isian} onChange={(e) => setIsian(e.target.value)} /></label>
        <button onClick={buka}>Buka</button>
        <p>{pesan}</p>
      </>
    )
  }
}

// ---------- Tes ----------
function coba(Gembok, ...kode) {
  const layar = render(<Gembok />) // gembok baru, jadi tiap tes tidak saling memengaruhi
  for (const k of kode) {
    layar.isi(k)
    layar.klik('Buka')
  }
  return layar
}

export function tesGembok(Gembok) {
  pastikan('kode benar membuka', coba(Gembok, '0815').ada('Terbuka'))
  pastikan('kode salah ditolak', coba(Gembok, '1111').ada('Salah'))
  pastikan('dua kali salah belum terkunci', !coba(Gembok, '1111', '1111').ada('Terkunci'))
  pastikan('tiga kali salah terkunci', coba(Gembok, '1111', '1111', '1111').ada('Terkunci'))
}

try {
  tesGembok(buatGembok())
  console.log('Semua tes lolos')
} catch (e) {
  console.log('Gagal:', e.message)
}
```

Tes "dua kali salah belum terkunci" sering terlupa. Batas aturan selalu punya dua sisi: tepat sebelum dan tepat sesudah.

**Referensi:** [Panduan Vitest](https://vitest.dev/guide/), [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/), [Menunggu hasil](https://testing-library.com/docs/dom-testing-library/api-async), [Tes komponen di browser sungguhan](https://vitest.dev/guide/browser/component-testing), [Cara Playwright menunggu](https://playwright.dev/docs/actionability).

@@ error-boundary
# Menahan error

**Tujuan:** satu kartu yang rusak tidak mematikan seluruh game.

Kalau sebuah komponen melempar error saat digambar dan tidak ada yang menahannya, React menghapus **seluruh** layar. Di acara dengan 200 peserta, satu data yang salah berarti layar putih. **Error boundary** adalah komponen yang menangkap error dari anak-anaknya dan menampilkan pengganti.

Sampai sekarang error boundary harus ditulis sebagai class. Inilah satu-satunya class yang kamu perlukan di kursus ini.

```jsx contoh galat
import { Component } from 'react'

class PenahanError extends Component {
  state = { rusak: false }

  // Dipanggil saat anaknya melempar error. Hasilnya menjadi state baru.
  static getDerivedStateFromError() {
    return { rusak: true }
  }

  // Tempat mengirim laporan ke layanan pencatat error.
  componentDidCatch(error) {
    console.log('Dilaporkan:', error.message)
  }

  render() {
    if (this.state.rusak) return <p role="alert" className="salah">Bagian ini tidak bisa ditampilkan.</p>
    return this.props.children
  }
}

function Petunjuk({ teks }) {
  return <p>{teks.toUpperCase()}</p> // error kalau teks kosong
}

export default function Game() {
  return (
    <>
      <h2>Toko jam</h2>
      <PenahanError><Petunjuk teks="Lihat jam dinding" /></PenahanError>
      <PenahanError><Petunjuk /></PenahanError>
      <p>Sisa layar tetap jalan.</p>
    </>
  )
}
```

Error-nya tetap tercatat di Console. Itu benar: pemain tidak terganggu, tetapi kamu tetap tahu ada yang rusak.

## Yang tidak ditangkap

| Error di | Cara menangani |
|---|---|
| Fungsi event seperti `onClick` | `try/catch` biasa, lalu simpan pesannya di state |
| `fetch` dan kode async lain | State "gagal", seperti di [memuat konten](#/memuat-konten) |
| Error boundary itu sendiri | Boundary lain di atasnya |

## Di mana memasangnya

Pasang satu di paling luar dengan tombol "Mulai ulang", lalu satu di sekitar bagian yang isinya datang dari luar, misalnya setiap kartu. Jangan membungkus setiap komponen kecil.

Error boundary bukan pengganti perbaikan. Kalau datanya bisa kosong, periksa datanya.

```kuis
? `onClick` melempar error. Apa yang dilakukan error boundary?
+ Tidak ada, karena error-nya bukan saat menggambar
- Menampilkan pengganti
- Mengulang kliknya
> Untuk event, pakai `try/catch` dan tampilkan pesannya lewat state.

? Kenapa setiap kartu dibungkus boundary sendiri?
- Supaya kartu digambar lebih cepat
+ Supaya kartu lain tetap tampil saat satu rusak
- Supaya error-nya tidak muncul di Console
> Letak boundary menentukan seberapa besar bagian yang hilang.
```

## Latihan: kartu yang bisa pulih

Kartu 2 datanya rusak, sehingga seluruh game hilang. Lengkapi `PenahanError`:

1. Saat anaknya rusak, tampilkan "Kartu tidak bisa ditampilkan" dan tombol "Coba lagi".
2. Tombol itu menggambar ulang anaknya. Kalau datanya sudah diperbaiki, kartunya muncul.

```jsx latihan galat
import { Component, useState } from 'react'

class PenahanError extends Component {
  render() {
    return this.props.children
  }
}

function Kartu({ kartu }) {
  return <div className="kartu">{kartu.isi.toUpperCase()}</div>
}

export default function Meja() {
  const [kartu, setKartu] = useState([{ nomor: 1, isi: 'Jam dinding' }, { nomor: 2 }])
  return (
    <>
      <button onClick={() => setKartu([kartu[0], { nomor: 2, isi: 'Kunci berkarat' }])}>Perbaiki data</button>
      <div className="meja">
        {kartu.map((k) => (
          <PenahanError key={k.nomor}><Kartu kartu={k} /></PenahanError>
        ))}
      </div>
    </>
  )
}
```

```cek
cek('Kartu 1 tetap tampil', ada('JAM DINDING'))
cek('Kartu 2 diganti pesan', ada('Kartu tidak bisa ditampilkan'))
await klik('Coba lagi')
cek('Masih rusak: pesannya tetap ada', ada('Kartu tidak bisa ditampilkan') && ada('JAM DINDING'))
await klik('Perbaiki data')
await klik('Coba lagi')
cek('Pulih setelah data diperbaiki', ada('KUNCI BERKARAT') && !ada('Kartu tidak bisa ditampilkan'))
```

```jsx kunci
import { Component, useState } from 'react'

class PenahanError extends Component {
  state = { rusak: false }

  static getDerivedStateFromError() {
    return { rusak: true }
  }

  render() {
    if (!this.state.rusak) return this.props.children
    return (
      <div className="kartu" role="alert">
        <p>Kartu tidak bisa ditampilkan</p>
        <button onClick={() => this.setState({ rusak: false })}>Coba lagi</button>
      </div>
    )
  }
}

function Kartu({ kartu }) {
  return <div className="kartu">{kartu.isi.toUpperCase()}</div>
}

export default function Meja() {
  const [kartu, setKartu] = useState([{ nomor: 1, isi: 'Jam dinding' }, { nomor: 2 }])
  return (
    <>
      <button onClick={() => setKartu([kartu[0], { nomor: 2, isi: 'Kunci berkarat' }])}>Perbaiki data</button>
      <div className="meja">
        {kartu.map((k) => (
          <PenahanError key={k.nomor}><Kartu kartu={k} /></PenahanError>
        ))}
      </div>
    </>
  )
}
```

Di class, `this.setState` menggabungkan isinya dengan state lama, berbeda dengan setter dari `useState`. Banyak tim memakai paket `react-error-boundary` supaya tidak menulis class ini sendiri.

**Referensi:** [Error boundary](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary), [react-error-boundary](https://github.com/bvaughn/react-error-boundary).

@@ seret-kartu
# Menyeret kartu

**Tujuan:** memindahkan kartu dengan jari atau mouse, tanpa mengunci pemain yang memakai keyboard.

HTML punya atribut `draggable`, tetapi di layar sentuh perilakunya tidak seragam antar browser. Untuk game, **pointer event** lebih aman: satu kode untuk mouse, jari, dan pena.

| Event | Kapan | Yang dilakukan |
|---|---|---|
| `onPointerDown` | Mulai menekan | Catat titik awal |
| `onPointerMove` | Bergerak | Hitung jarak dari titik awal |
| `onPointerUp` | Dilepas | Periksa ada apa di bawah jari |
| `onPointerCancel` | Dibatalkan sistem | Kembalikan ke tempat semula |

```jsx contoh
import { useState } from 'react'

export default function Meja() {
  const [awal, setAwal] = useState(null)
  const [geser, setGeser] = useState({ x: 0, y: 0 })
  const lepas = () => { setAwal(null); setGeser({ x: 0, y: 0 }) }

  return (
    <button
      className="kartu"
      style={{ touchAction: 'none', transform: `translate(${geser.x}px, ${geser.y}px)` }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        setAwal({ x: e.clientX, y: e.clientY })
      }}
      onPointerMove={(e) => awal && setGeser({ x: e.clientX - awal.x, y: e.clientY - awal.y })}
      onPointerUp={lepas}
      onPointerCancel={lepas}
    >
      Seret aku
    </button>
  )
}
```

Dua baris yang sering terlupa:

- **`setPointerCapture`** membuat kartu tetap menerima gerakan walaupun jari keluar dari kartunya.
- **`touchAction: 'none'`** mencegah halaman ikut bergulir saat kartu diseret di HP.

## Mengetahui tempat dilepas

Kartu yang diseret berada tepat di bawah jari, jadi `elementFromPoint` hanya akan menemukan kartu itu sendiri. Pakai `elementsFromPoint` (jamak), yang mengembalikan semua lapisan:

```js
const sasaran = document.elementsFromPoint(e.clientX, e.clientY).find((el) => el.dataset.sasaran)
```

## Selalu sediakan cara tanpa menyeret

Tidak semua orang bisa menyeret: pengguna keyboard, pembaca layar, atau tangan yang gemetar. WCAG 2.2 meminta alternatif satu ketukan. Di game kartu, caranya mudah: tekan kartu, lalu tekan sasarannya.

```kuis
? Kartu berhenti mengikuti saat jari bergerak cepat. Apa yang kurang?
- `draggable`
+ `setPointerCapture`
- `useEffect`
> Tanpa itu, gerakan di luar kartu dikirim ke elemen lain.

? Kenapa "tekan kartu, lalu tekan peti" tetap dibuat?
+ Supaya bisa dimainkan tanpa menyeret
- Supaya reducer lebih pendek
- Karena pointer event tidak jalan di HP
> Tombol biasa sudah bisa dipakai lewat keyboard dan pembaca layar.
```

## Latihan: kunci dan peti

1. Kartu "Kunci berkarat" mengikuti pointer saat diseret.
2. Dilepas di atas "Peti besi": tampil "Peti terbuka". Dilepas di tempat lain: kartu kembali ke tempat semula.
3. Tanpa menyeret: tekan "Kunci berkarat", lalu tekan "Peti besi", hasilnya sama. Menekan peti tanpa kunci menampilkan "Perlu kunci".

Petunjuk: setelah menyeret, browser masih mengirim `click`. Jangan sampai itu dianggap memilih kartu.

```jsx latihan
import { useRef, useState } from 'react'

export default function Meja() {
  const [pesan, setPesan] = useState('')

  return (
    <>
      <div className="meja">
        <button className="kartu">Kunci berkarat</button>
        <button className="kartu tertutup" data-sasaran="peti">Peti besi</button>
      </div>
      <p role="status">{pesan}</p>
    </>
  )
}
```

```cek
Element.prototype.setPointerCapture = () => {} // pointer buatan tidak bisa ditangkap
const tombol = (nama) => semua('button').find((b) => b.textContent.includes(nama))
const tengah = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }
const kirim = async (el, jenis, { x, y }) => {
  el.dispatchEvent(new PointerEvent(jenis, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, button: 0, buttons: jenis === 'pointerup' ? 0 : 1, clientX: x, clientY: y }))
  await tunggu()
}
const kunci = () => tombol('Kunci berkarat')
const awal = tengah(kunci())
await kirim(kunci(), 'pointerdown', awal)
await kirim(kunci(), 'pointermove', { x: awal.x + 20, y: awal.y + 30 })
const kini = tengah(kunci())
cek('Kartu mengikuti pointer', Math.abs(kini.x - awal.x - 20) < 3 && Math.abs(kini.y - awal.y - 30) < 3)
await kirim(kunci(), 'pointermove', { x: 2, y: 2 })
await kirim(kunci(), 'pointerup', { x: 2, y: 2 })
kunci().click(); await tunggu()
cek('Dilepas di tempat kosong: kartu kembali', await sampai(() => Math.abs(tengah(kunci()).x - awal.x) < 3, 1500) && !ada('Peti terbuka'))
await klik('Peti besi')
cek('Peti tanpa kunci ditolak, dan menyeret tidak memilih kartu', ada('Perlu kunci'))
await klik('Kunci berkarat'); await klik('Peti besi')
cek('Tekan kunci lalu peti membuka', ada('Peti terbuka'))
await muatUlang()
scrollTo(0, 9999) // di layar sempit peti turun ke baris kedua
const peti = tengah(tombol('Peti besi'))
await kirim(kunci(), 'pointerdown', tengah(kunci()))
await kirim(kunci(), 'pointermove', peti)
await kirim(kunci(), 'pointerup', peti)
cek('Menyeret kunci ke peti membuka', ada('Peti terbuka'))
```

```jsx kunci
import { useRef, useState } from 'react'

const DIAM = { x: 0, y: 0 }

export default function Meja() {
  const [pesan, setPesan] = useState('')
  const [dipilih, setDipilih] = useState(false)
  const [geser, setGeser] = useState(DIAM)
  const awal = useRef(null)
  const diseret = useRef(false)

  function buka() {
    setPesan('Peti terbuka')
    setDipilih(false)
  }

  function mulai(e) {
    e.currentTarget.setPointerCapture(e.pointerId)
    awal.current = { x: e.clientX, y: e.clientY }
    diseret.current = false
  }

  function gerak(e) {
    if (!awal.current) return
    const jarak = { x: e.clientX - awal.current.x, y: e.clientY - awal.current.y }
    // Jari yang sedikit bergetar saat menekan belum dianggap menyeret.
    if (Math.hypot(jarak.x, jarak.y) > 5) diseret.current = true
    if (diseret.current) setGeser(jarak)
  }

  function lepas(e) {
    awal.current = null
    setGeser(DIAM)
    if (!diseret.current) return
    const lapisan = document.elementsFromPoint(e.clientX, e.clientY)
    if (lapisan.some((el) => el.dataset.sasaran === 'peti')) buka()
  }

  function batal() {
    awal.current = null
    setGeser(DIAM)
  }

  function pilih() {
    if (diseret.current) {
      diseret.current = false // click yang menyusul setelah menyeret
      return
    }
    setDipilih(!dipilih)
  }

  return (
    <>
      <div className="meja">
        <button
          className={dipilih ? 'kartu dipilih' : 'kartu'}
          aria-pressed={dipilih}
          style={{ touchAction: 'none', transform: `translate(${geser.x}px, ${geser.y}px)`, position: 'relative', zIndex: 1 }}
          onPointerDown={mulai}
          onPointerMove={gerak}
          onPointerUp={lepas}
          onPointerCancel={batal}
          onClick={pilih}
        >
          Kunci berkarat
        </button>
        <button className="kartu tertutup" data-sasaran="peti" onClick={() => (dipilih ? buka() : setPesan('Perlu kunci'))}>
          Peti besi
        </button>
      </div>
      <p role="status">{pesan}</p>
    </>
  )
}
```

`awal` dan `diseret` memakai ref karena tidak pernah tampil di layar. `geser` memakai state karena posisinya terlihat.

Untuk papan dengan banyak kartu dan sasaran, pakai pustaka yang sudah mengurus keyboard dan pembaca layar, misalnya React Aria.

**Referensi:** [Pointer event di MDN](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events), [touch-action](https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action), [Menyeret di WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), [Drag and drop yang bisa diakses, React Aria](https://react-aria.adobe.com/blog/drag-and-drop), [Drag and drop dengan HTML, Smashing Magazine](https://www.smashingmagazine.com/2020/02/html-drag-drop-api-react/).

@@ setelah-kursus
# Setelah kursus: alat di tim

**Tujuan:** mengenali istilah yang akan kamu temui di proyek kerja, dan tahu kapan mempelajarinya.

## Git: pelajari sekarang

Hampir semua tim bekerja dengan alur ini:

```bash
git switch -c fitur/timer        # cabang baru untuk satu pekerjaan
git add src/komponen/Timer.jsx
git commit -m "feat: tambah timer"
git push -u origin fitur/timer   # lalu buka pull request di GitHub
```

- **Cabang** membuat pekerjaanmu tidak mengganggu `main`.
- **Pull request** adalah permintaan supaya perubahanmu dibaca lalu digabung.
- **Commit kecil** lebih mudah dibaca dan dibatalkan.

Jangan pernah meng-commit berkas `.env` atau kata sandi.

## Lint: pakai sejak hari pertama

Lint membaca kode dan menunjukkan kesalahan sebelum dijalankan, misalnya hook di dalam `if` atau ketergantungan effect yang lupa. Templat Vite sudah menyiapkannya: `npm run lint`. Kalau ada peringatan, pahami dulu alasannya sebelum mematikannya.

## TypeScript: pelajari sebelum membaca kode tim

```ts
type Kartu = {
  nomor: number
  judul: string
  petunjuk?: string[]            // ? berarti boleh tidak ada
  jenis: 'info' | 'gembok'       // salah satu dari pilihan ini
}

function KartuMeja({ kartu, onAmbil }: { kartu: Kartu; onAmbil: (nomor: number) => void }) {
```

Bacanya: `KartuMeja` menerima `kartu` berbentuk `Kartu`, dan `onAmbil`, fungsi yang menerima angka. Sisanya sama dengan JavaScript yang sudah kamu tulis.

## Dikenali saja dulu

| Istilah | Gunanya | Pelajari kalau |
|---|---|---|
| React Compiler | Mengurangi gambar ulang secara otomatis, tanpa menulis `useMemo` | Tim sudah memakainya, atau game terasa berat |
| `useMemo`, `useCallback` | Cara manual untuk hal yang sama. Banyak di kode lama | Kamu menemukannya di kode tim |
| `<Suspense>` | Menampilkan pengganti selama bagian layar dimuat | Memakai Next.js atau pustaka data |
| `<ViewTransition>` | Animasi saat elemen muncul, hilang, atau berpindah. Stabil sejak React 19.3 | Kartu perlu berpindah dengan halus |

Tiga yang pertama tidak mengubah cara berpikirmu: state tetap data terkecil, dan sisanya dihitung.

```kuis
? Kapan `useMemo` perlu ditulis untuk `kartu.filter(...)` pada 20 kartu?
- Selalu, supaya cepat
+ Hampir tidak pernah
- Setiap kali memakai `filter`
> Menyaring 20 data sangat cepat. Ukur dulu, baru optimalkan.

? Di TypeScript, apa arti `petunjuk?: string[]`?
- Petunjuk berisi satu teks
- Petunjuk wajib diisi
+ Petunjuk boleh tidak ada; kalau ada, isinya daftar teks
> Karena boleh tidak ada, kode pemakainya perlu `kartu.petunjuk?.length`.
```

## Urutan yang disarankan

- [ ] Buat repo untuk proyek webmu, lalu kerjakan satu perubahan lewat cabang dan pull request.
- [ ] Jalankan `npm run lint` dan perbaiki semua peringatannya.
- [ ] Tulis satu tes komponen untuk gembok di proyekmu.
- [ ] Ubah satu berkas menjadi TypeScript dan baca pesan error-nya.

**Referensi:** [GitHub: Hello World](https://docs.github.com/en/get-started/start-your-journey/hello-world), [Lint resmi React](https://react.dev/reference/eslint-plugin-react-hooks), [TypeScript di React](https://react.dev/learn/typescript), [React Compiler](https://react.dev/learn/react-compiler/introduction), [Suspense](https://react.dev/reference/react/Suspense), [ViewTransition](https://react.dev/reference/react/ViewTransition), [Yang baru di React 19.3](https://react.dev/blog/2026/09/09/react-19-3).
