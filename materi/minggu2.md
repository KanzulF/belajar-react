@@ minggu Komponen
Memecah layar game menjadi komponen, mengisinya dengan data, dan menampilkan sesuatu berdasarkan syarat.

@@ komponen-dan-jsx
# Komponen dan JSX

**Tujuan:** menulis komponen sendiri dan memahami aturan JSX.

Komponen adalah fungsi yang mengembalikan tampilan. Layar game disusun dari komponen kecil: `Kartu`, `Gembok`, `Timer`. Kalau kamu pernah memakai Flutter, komponen mirip widget. Kalau pernah memakai Blade, mirip Blade component yang berjalan di browser.

```jsx contoh
function Kartu() {
  return (
    <div className="kartu">
      <div className="nomor">12</div>
      Kunci kecil
    </div>
  )
}

export default function Meja() {
  return (
    <main>
      <h1>Meja kartu</h1>
      <div className="meja">
        <Kartu />
        <Kartu />
      </div>
    </main>
  )
}
```

## Aturan JSX

1. **Nama komponen diawali huruf besar.** `<kartu />` dianggap tag HTML biasa.
2. **Satu elemen pembungkus.** Kalau tidak ingin menambah `div`, pakai `<>...</>`.
3. **Semua tag ditutup**, termasuk `<img />` dan `<br />`.
4. **`className`, bukan `class`.** Atribut lain memakai camelCase, misalnya `onClick` dan `maxLength`.
5. **`{ }` untuk JavaScript.** Isinya harus menghasilkan nilai: variabel, perhitungan, pemanggilan fungsi. `if` dan `for` tidak bisa ditulis langsung di dalamnya.

```jsx contoh
const kartu = { nomor: 27, judul: 'Laci meja', warna: '#f2b632' }

export default function Contoh() {
  return (
    <>
      <h2>{kartu.judul.toUpperCase()}</h2>
      <p style={{ background: kartu.warna, padding: 12 }}>
        Kartu nomor {kartu.nomor}, berikutnya {kartu.nomor + 1}
      </p>
    </>
  )
}
```

`style={{ }}` bukan sintaks khusus. Kurung luar berarti "masuk ke JavaScript", kurung dalam adalah object biasa.

> Editor di situs ini sudah menyediakan beberapa class: `meja`, `kartu`, `kartu tertutup`, `kartu dipilih`, `nomor`, `baris`, `ok`, dan `salah`. Di proyekmu sendiri kamu menulis CSS-nya sendiri.

## Komponen harus murni

Dengan data yang sama, komponen harus menghasilkan tampilan yang sama, tanpa mengubah hal di luar dirinya. Jangan mengubah variabel luar, menyimpan data, atau memulai timer saat komponen sedang digambar. Tempatnya nanti di event dan effect.

```kuis
? Kenapa `<kartu />` tidak menampilkan komponenmu?
+ Nama komponen harus diawali huruf besar
- Harus ditulis `<kartu></kartu>`
- Komponen wajib ditulis di berkas terpisah lalu diimpor
> Huruf kecil dibaca sebagai tag HTML, sehingga fungsimu tidak pernah dipanggil.

? Mana yang boleh ditulis di dalam `{ }` pada JSX?
- `if (menang) { return 'Menang' }`
+ `menang ? 'Menang' : 'Main lagi'`
- `const x = 1`
> Isinya harus berupa ekspresi yang menghasilkan nilai.
```

## Latihan

Perbaiki komponen ini. Ada tiga kesalahan JSX. Setelah benar, layar menampilkan judul "Ruang depan" dan teks "Nomor kartu: 1".

```jsx latihan
const nomor = 1

export default function Tempat() {
  return (
    <h2 class="nomor">Ruang depan</h2>
    <p>Nomor kartu: nomor</p>
  )
}
```

```cek
cek('Judul tampil', semua('h2')[0]?.textContent === 'Ruang depan')
cek('Teks menampilkan nilai nomor', ada('Nomor kartu: 1'))
cek('Class terpasang lewat className', semua('.nomor').length === 1 && !catatan.length)
```

```jsx kunci
const nomor = 1

export default function Tempat() {
  return (
    <>
      <h2 className="nomor">Ruang depan</h2>
      <p>Nomor kartu: {nomor}</p>
    </>
  )
}
```

**Referensi:** [Komponen pertama](https://react.dev/learn/your-first-component), [Menulis JSX](https://react.dev/learn/writing-markup-with-jsx), [Komponen murni](https://react.dev/learn/keeping-components-pure), [Mulai cepat versi Indonesia](https://id.react.dev/learn).

@@ props
# Props: mengisi komponen dengan data

**Tujuan:** membuat satu komponen kartu yang dipakai untuk semua kartu.

Props adalah parameter komponen. Induk mengirim nilai, anak menerimanya sebagai satu object, dan biasanya langsung di-destructuring.

```jsx contoh
function Kartu({ nomor, judul, tertutup = false }) {
  return (
    <div className={tertutup ? 'kartu tertutup' : 'kartu'}>
      <div className="nomor">{nomor}</div>
      {tertutup ? 'Belum dibuka' : judul}
    </div>
  )
}

export default function Meja() {
  return (
    <div className="meja">
      <Kartu nomor={1} judul="Ruang depan" />
      <Kartu nomor={12} judul="Kunci kecil" />
      <Kartu nomor={27} judul="Laci meja" tertutup />
    </div>
  )
}
```

- Teks boleh ditulis dengan tanda kutip. Nilai lain memakai `{ }`: `nomor={1}`.
- `tertutup` tanpa nilai sama dengan `tertutup={true}`.
- Object bisa dikirim sekaligus: `<Kartu {...data} />`.

## Props hanya untuk dibaca

Anak tidak boleh mengubah props. Kalau anak perlu memberi tahu induk bahwa sesuatu terjadi, induk mengirim **fungsi** sebagai props. Pola ini dibahas minggu depan.

## children

Isi di antara tag pembuka dan penutup masuk ke prop `children`. Cocok untuk bingkai yang isinya berbeda-beda.

```jsx contoh
function Panel({ judul, children }) {
  return (
    <section style={{ border: '2px solid #0f4a5c', borderRadius: 12, padding: 16, marginBottom: 12 }}>
      <h3>{judul}</h3>
      {children}
    </section>
  )
}

export default function Aplikasi() {
  return (
    <>
      <Panel judul="Pesan dari pemilik toko">
        <p>Jam di dinding selalu benar dua kali sehari.</p>
      </Panel>
      <Panel judul="Gembok">
        <input placeholder="Kode 4 angka" aria-label="Kode" /> <button>Buka</button>
      </Panel>
    </>
  )
}
```

```kuis
? Bagaimana mengirim angka 27 (bukan teks) sebagai prop?
- `nomor="27"`
+ `nomor={27}`
- `nomor=27`
> Tanda kutip selalu menghasilkan teks. `"27" === 27` bernilai `false`, dan ini sering membuat pencarian kartu gagal.

? Komponen anak ingin menandai kartu terbuka. Apa yang benar?
- Anak menulis `props.terbuka = true`
+ Induk mengirim fungsi, anak memanggilnya
- Anak menyimpan ke variabel global yang dibaca induknya
> Data dimiliki induk, jadi induk yang mengubahnya.
```

## Latihan

Buat komponen `Pesan` dengan props `dari`, `isi`, dan `penting` (bawaan `false`). Tampilkan `dari` di dalam `<strong>` dan `isi` di dalam `<p>`. Kalau `penting`, elemen `<p>` diberi class `salah`.

```jsx latihan
function Pesan() {
  return <p>Belum jadi</p>
}

export default function Chat() {
  return (
    <>
      <Pesan dari="Ayah" isi="Periksa jam dinding." />
      <Pesan dari="Sistem" isi="Waktu tinggal 5 menit!" penting />
    </>
  )
}
```

```cek
cek('Dua pengirim tampil', semua('strong').map((e) => e.textContent.replace(':', '')).join() === 'Ayah,Sistem')
cek('Isi pesan tampil', ada('Periksa jam dinding.') && ada('Waktu tinggal 5 menit!'))
cek('Hanya pesan penting yang memakai class salah', semua('p.salah').length === 1 && semua('p.salah')[0].textContent.includes('5 menit'))
```

```jsx kunci
function Pesan({ dari, isi, penting = false }) {
  return (
    <div>
      <strong>{dari}</strong>
      <p className={penting ? 'salah' : undefined}>{isi}</p>
    </div>
  )
}

export default function Chat() {
  return (
    <>
      <Pesan dari="Ayah" isi="Periksa jam dinding." />
      <Pesan dari="Sistem" isi="Waktu tinggal 5 menit!" penting />
    </>
  )
}
```

**Referensi:** [Mengirim props](https://react.dev/learn/passing-props-to-a-component), [JavaScript di JSX](https://react.dev/learn/javascript-in-jsx-with-curly-braces).

@@ list-dan-kondisi
# Daftar dan tampilan bersyarat

**Tujuan:** mengubah array data menjadi kartu, dan memilih apa yang tampil.

## Dari data ke tampilan

Ini inti game berbasis konten: isi game berupa data, dan kode hanya menampilkannya. Menambah kartu berarti menambah data, bukan menulis komponen baru.

```jsx contoh
const DATA = [
  { nomor: 1, judul: 'Ruang depan', jenis: 'tempat' },
  { nomor: 12, judul: 'Kunci kecil', jenis: 'benda' },
  { nomor: 27, judul: 'Laci meja', jenis: 'gembok' },
]
const IKON = { tempat: '🏠', benda: '🔑', gembok: '🔒' }

export default function Meja() {
  return (
    <div className="meja">
      {DATA.map((k) => (
        <div className="kartu" key={k.nomor}>
          <div className="nomor">{k.nomor}</div>
          <span aria-hidden="true">{IKON[k.jenis]}</span> {k.judul}
        </div>
      ))}
    </div>
  )
}
```

Object `IKON` dipakai sebagai kamus. Ini lebih rapi daripada rangkaian `if`.

## key

`key` membantu React mengenali isi daftar saat urutannya berubah. Aturannya: unik di antara saudaranya, dan tetap sama setiap kali digambar. Pakai id dari data. Jangan pakai `Math.random()`. Hindari urutan array kalau daftarnya bisa disisipi, dihapus, atau diacak, karena isian input bisa berpindah ke kartu yang salah.

Contoh ini sengaja tanpa `key`. Lihat peringatannya di Console:

```jsx contoh galat
export default function TanpaKey() {
  return <ul>{['kunci', 'peta'].map((b) => <li>{b}</li>)}</ul>
}
```

## Tiga cara menampilkan bersyarat

```jsx contoh
function Status({ sisa, kartuBaru }) {
  // 1. return lebih awal, untuk layar yang berbeda sama sekali
  if (sisa <= 0) return <h2>Waktu habis</h2>

  return (
    <div>
      {/* 2. ternary, untuk dua pilihan */}
      <p className={sisa < 60 ? 'salah' : 'ok'}>Sisa {sisa} detik</p>
      {/* 3. &&, untuk tampil atau tidak */}
      {kartuBaru > 0 && <p>{kartuBaru} kartu baru</p>}
    </div>
  )
}

export default function Contoh() {
  return (
    <>
      <Status sisa={300} kartuBaru={2} />
      <Status sisa={30} kartuBaru={0} />
      <Status sisa={0} />
    </>
  )
}
```

> Hati-hati dengan `{kartuBaru && ...}`. Kalau nilainya 0, layar menampilkan angka 0. Tulis `kartuBaru > 0 &&`.

```kuis
? Mana `key` yang paling baik untuk daftar kartu?
- `key={index}`
- `key={Math.random()}`
+ `key={kartu.nomor}`
> Nomor kartu unik dan tidak berubah. `Math.random()` membuat React membangun ulang semua kartu setiap kali.

? Skor pemain 0. Apa yang ditampilkan `{skor && <b>Skor: {skor}</b>}`?
- Tidak ada
+ Angka 0
- Skor: 0
> `0 && ...` menghasilkan 0, dan React menampilkan angka.
```

## Latihan

Tampilkan hanya kartu yang `terbuka`, masing-masing dalam elemen ber-class `kartu`. Di atasnya tampilkan "Terbuka: 2 dari 4". Kalau tidak ada satu pun yang terbuka, tampilkan "Belum ada kartu".

```jsx latihan
const DATA = [
  { nomor: 1, judul: 'Ruang depan', terbuka: true },
  { nomor: 12, judul: 'Kunci kecil', terbuka: true },
  { nomor: 27, judul: 'Laci meja', terbuka: false },
  { nomor: 31, judul: 'Surat lama', terbuka: false },
]

export function Meja({ kartu }) {
  return <p>Belum jadi</p>
}

export default function Aplikasi() {
  return (
    <>
      <Meja kartu={DATA} />
      <hr />
      <Meja kartu={[]} />
    </>
  )
}
```

```cek
cek('Dua kartu tampil', semua('.kartu').length === 2)
cek('Judul kartu terbuka tampil', ada('Ruang depan') && ada('Kunci kecil'))
cek('Kartu tertutup tidak bocor', !ada('Laci meja'))
cek('Hitungan benar', ada('Terbuka: 2 dari 4'))
cek('Keadaan kosong ditangani', ada('Belum ada kartu'))
```

```jsx kunci
const DATA = [
  { nomor: 1, judul: 'Ruang depan', terbuka: true },
  { nomor: 12, judul: 'Kunci kecil', terbuka: true },
  { nomor: 27, judul: 'Laci meja', terbuka: false },
  { nomor: 31, judul: 'Surat lama', terbuka: false },
]

export function Meja({ kartu }) {
  const terbuka = kartu.filter((k) => k.terbuka)
  if (terbuka.length === 0) return <p>Belum ada kartu</p>

  return (
    <>
      <p>{`Terbuka: ${terbuka.length} dari ${kartu.length}`}</p>
      <div className="meja">
        {terbuka.map((k) => (
          <div className="kartu" key={k.nomor}>
            <div className="nomor">{k.nomor}</div>
            {k.judul}
          </div>
        ))}
      </div>
    </>
  )
}

export default function Aplikasi() {
  return (
    <>
      <Meja kartu={DATA} />
      <hr />
      <Meja kartu={[]} />
    </>
  )
}
```

**Referensi:** [Menampilkan daftar](https://react.dev/learn/rendering-lists), [Tampilan bersyarat](https://react.dev/learn/conditional-rendering).

@@ tugas-2
# Tugas 2: meja kartu dari data

Buat tampilan meja escape room yang seluruhnya berasal dari data. Belum ada yang bisa diklik.

## Yang harus ada

1. Komponen `Kartu` menampilkan nomor, ikon sesuai jenis, dan judul. Pembungkusnya ber-class `kartu`.
2. Kartu yang nomornya tidak ada di `TERBUKA` memakai class `kartu tertutup` dan hanya menampilkan nomornya. Judulnya tidak boleh ada di layar.
3. Kartu dikelompokkan per jenis dengan judul `<h3>`: Tempat, Benda, Gembok, Info. Kelompok tanpa kartu tidak tampil.
4. Di atas ada tulisan "Kartu terbuka: 3/6".

```jsx latihan
const JENIS = {
  tempat: { nama: 'Tempat', ikon: '🏠' },
  benda: { nama: 'Benda', ikon: '🔑' },
  gembok: { nama: 'Gembok', ikon: '🔒' },
  alat: { nama: 'Alat', ikon: '📟' },
  info: { nama: 'Info', ikon: '📄' },
}
const KARTU = [
  { nomor: 1, judul: 'Ruang depan', jenis: 'tempat' },
  { nomor: 5, judul: 'Bengkel', jenis: 'tempat' },
  { nomor: 12, judul: 'Kunci kecil', jenis: 'benda' },
  { nomor: 27, judul: 'Laci meja', jenis: 'gembok' },
  { nomor: 31, judul: 'Surat lama', jenis: 'info' },
  { nomor: 40, judul: 'Peti besi', jenis: 'gembok' },
]
const TERBUKA = [1, 12, 27]

export default function Meja() {
  return <p>Belum jadi</p>
}
```

```cek
cek('Enam kartu tampil', semua('.kartu').length === 6)
cek('Tiga kartu tertutup', semua('.kartu.tertutup').length === 3)
cek('Judul kartu tertutup tidak bocor', !ada('Bengkel') && !ada('Surat lama') && !ada('Peti besi'))
cek('Nomor kartu tertutup tetap terlihat', ada('40'))
cek('Kelompok berurutan, tanpa Alat', semua('h3').map((h) => h.textContent).join() === 'Tempat,Benda,Gembok,Info')
cek('Ikon tampil', ada('🔑'))
cek('Hitungan benar', ada('Kartu terbuka: 3/6'))
```

```jsx kunci
const JENIS = {
  tempat: { nama: 'Tempat', ikon: '🏠' },
  benda: { nama: 'Benda', ikon: '🔑' },
  gembok: { nama: 'Gembok', ikon: '🔒' },
  alat: { nama: 'Alat', ikon: '📟' },
  info: { nama: 'Info', ikon: '📄' },
}
const KARTU = [
  { nomor: 1, judul: 'Ruang depan', jenis: 'tempat' },
  { nomor: 5, judul: 'Bengkel', jenis: 'tempat' },
  { nomor: 12, judul: 'Kunci kecil', jenis: 'benda' },
  { nomor: 27, judul: 'Laci meja', jenis: 'gembok' },
  { nomor: 31, judul: 'Surat lama', jenis: 'info' },
  { nomor: 40, judul: 'Peti besi', jenis: 'gembok' },
]
const TERBUKA = [1, 12, 27]

function Kartu({ nomor, judul, jenis, terbuka }) {
  return (
    <div className={terbuka ? 'kartu' : 'kartu tertutup'}>
      <div className="nomor">{nomor}</div>
      {terbuka && (
        <>
          <span aria-hidden="true">{JENIS[jenis].ikon}</span> {judul}
        </>
      )}
    </div>
  )
}

function Kelompok({ jenis }) {
  const isi = KARTU.filter((k) => k.jenis === jenis)
  if (isi.length === 0) return null
  return (
    <section>
      <h3>{JENIS[jenis].nama}</h3>
      <div className="meja">
        {isi.map((k) => (
          <Kartu key={k.nomor} {...k} terbuka={TERBUKA.includes(k.nomor)} />
        ))}
      </div>
    </section>
  )
}

export default function Meja() {
  return (
    <>
      <p>{`Kartu terbuka: ${TERBUKA.length}/${KARTU.length}`}</p>
      {Object.keys(JENIS).map((jenis) => (
        <Kelompok key={jenis} jenis={jenis} />
      ))}
    </>
  )
}
```

## Periksa sendiri

- [ ] Menambah satu kartu cukup dengan menambah satu baris data.
- [ ] Tidak ada peringatan `key` di Console.
- [ ] Aku menambah kartu berjenis `alat`, dan kelompok Alat muncul sendiri.

**Pembahasan:** komponen `Kartu` tidak tahu apa pun tentang `TERBUKA`. Ia hanya menerima `terbuka` sebagai prop, sehingga nanti bisa dipakai ulang saat daftar terbuka berasal dari state.
