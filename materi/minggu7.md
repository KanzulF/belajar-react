@@ minggu React Native
Memakai pengetahuan React yang sama untuk aplikasi HP dan tablet.

@@ rn-dasar
# Dari React ke React Native

**Tujuan:** menulis layar pertama dan tahu apa yang berbeda dari web.

Komponen, props, state, reducer, effect, dan context **sama persis**. Yang berbeda adalah elemen dasarnya, karena di HP tidak ada HTML.

| Web | React Native | Catatan |
|---|---|---|
| `<div>` | `<View>` | Kotak pembungkus |
| `<p>`, `<h1>`, `<span>` | `<Text>` | Semua teks wajib di dalam `Text` |
| `<button>` | `<Pressable>` | `onPress`, bukan `onClick` |
| `<input>` | `<TextInput>` | `onChangeText` langsung memberi teksnya |
| `<img src>` | `<Image source>` | Ukuran harus ditentukan untuk gambar dari internet |
| Halaman bisa digulir | `<ScrollView>`, `<FlatList>` | Tidak otomatis bisa digulir |
| Berkas CSS | `StyleSheet.create` | Object JavaScript, camelCase |
| `localStorage` | AsyncStorage | Harus di-`await` |

```jsx contoh rn
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

export default function KartuBalik() {
  const [terbuka, setTerbuka] = useState(false)
  return (
    <View style={gaya.layar}>
      <Pressable
        role="button"
        onPress={() => setTerbuka(!terbuka)}
        style={[gaya.kartu, terbuka && gaya.terbuka]}
      >
        <Text style={gaya.nomor}>31</Text>
        <Text>{terbuka ? 'Surat lama' : 'Ketuk untuk membuka'}</Text>
      </Pressable>
    </View>
  )
}

const gaya = StyleSheet.create({
  layar: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#d9e8e4' },
  kartu: { width: 200, padding: 20, borderRadius: 16, backgroundColor: '#f2b632' },
  terbuka: { backgroundColor: '#fff' },
  nomor: { fontSize: 32, fontWeight: '700' },
})
```

`style` menerima array. Gaya di belakang menimpa yang di depan, dan `false` diabaikan.

> Contoh di halaman ini dijalankan dengan React Native Web, jadi tampil di browser. Hampir semuanya sama dengan di HP, tetapi rasa sentuh, papan ketik, dan kecepatannya harus tetap diuji di perangkat asli.

## Menjalankan di HP

Dokumentasi React Native menyarankan memulai dengan **Expo**:

```bash
npx create-expo-app@latest brankas --template blank
cd brankas
npx expo start
```

**Tulis kodemu di `App.js`.** Kode dari editor situs ini bisa langsung menggantikan isinya, dan layar HP berubah setiap kali berkas disimpan.

Pasang aplikasi Expo Go di HP, lalu pindai kode QR di terminal. HP dan laptop harus di jaringan yang sama.

> **Muncul pesan versi SDK tidak cocok?** Expo Go di toko aplikasi kadang tertinggal dari versi Expo terbaru. Unduh versi yang sesuai dari [halaman Expo Go](https://expo.dev/go), atau buat [development build](https://docs.expo.dev/develop/development-builds/introduction/), yaitu aplikasi pengembangan milikmu sendiri.

Tanpa `--template blank`, kamu mendapat proyek TypeScript dengan navigasi berkas, dan layar utamanya ada di `src/app/index.tsx`. Itu cocok untuk nanti.

Tanpa memasang apa pun, kode juga bisa dicoba di [Expo Snack](https://snack.expo.dev/).

## Kalau kamu pernah memakai Flutter

| Flutter | React Native |
|---|---|
| `setState` | `useState` |
| `Column` / `Row` | `View` dengan `flexDirection` |
| `GestureDetector` | `Pressable` |
| `ListView.builder` | `FlatList` |
| `initState` + `dispose` | `useEffect` + fungsi pembersih |

```kuis
? Kenapa `<View>Halo</View>` error di HP?
+ Teks harus berada di dalam `<Text>`
- `View` harus punya `style`
- Teks di JSX harus ditulis di dalam `{ }`
> Tidak seperti `div`, `View` tidak bisa menampilkan teks langsung.

? Mana yang benar untuk menanggapi sentuhan?
- `<Pressable onClick={buka}>`
+ `<Pressable onPress={buka}>`
- `<View onPress={buka}>`
> `View` tidak punya `onPress`, dan React Native memakai nama `onPress`.
```

## Latihan

Ubah komponen web ini ke React Native. Tombol "Salah" menambah hitungan, dan teksnya "Salah: 0". Beri `role="button"` pada `Pressable`.

```jsx latihan rn
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

// Versi web:
// <div>
//   <p>Salah: {salah}</p>
//   <button onClick={() => setSalah(salah + 1)}>Salah</button>
// </div>

export default function Penghitung() {
  return (
    <View style={gaya.layar}>
      <Text>Belum jadi</Text>
    </View>
  )
}

const gaya = StyleSheet.create({
  layar: { flex: 1, justifyContent: 'center', padding: 24 },
})
```

```cek
cek('Awalnya Salah: 0', ada('Salah: 0'))
cek('Tidak memakai tag HTML p', semua('p').length === 0)
await klik('Salah'); await klik('Salah')
cek('Bertambah saat ditekan', ada('Salah: 2'))
```

```jsx kunci
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

export default function Penghitung() {
  const [salah, setSalah] = useState(0)
  return (
    <View style={gaya.layar}>
      <Text style={gaya.teks}>{`Salah: ${salah}`}</Text>
      <Pressable role="button" style={gaya.tombol} onPress={() => setSalah((n) => n + 1)}>
        <Text style={gaya.teksTombol}>Salah</Text>
      </Pressable>
    </View>
  )
}

const gaya = StyleSheet.create({
  layar: { flex: 1, justifyContent: 'center', padding: 24, gap: 16 },
  teks: { fontSize: 24 },
  tombol: { backgroundColor: '#0f4a5c', padding: 16, borderRadius: 12, alignItems: 'center' },
  teksTombol: { color: '#fff', fontSize: 18 },
})
```

**Referensi:** [Komponen inti](https://reactnative.dev/docs/intro-react-native-components), [Pressable](https://reactnative.dev/docs/pressable), [Membuat proyek Expo](https://docs.expo.dev/get-started/create-a-project/).

@@ rn-layout
# Menata layar dengan flexbox

**Tujuan:** membuat tata letak yang pas di HP kecil dan tablet.

Semua `View` sudah memakai flexbox. Bedanya dari web: arah bawaannya **kolom** (atas ke bawah), dan ukurannya angka tanpa satuan.

| Properti | Fungsinya |
|---|---|
| `flex: 1` | Mengisi ruang yang tersisa |
| `flexDirection: 'row'` | Menyusun ke samping |
| `justifyContent` | Posisi searah susunan |
| `alignItems` | Posisi melintang susunan |
| `gap` | Jarak antar anak |
| `flexWrap: 'wrap'` | Pindah baris kalau tidak muat |

Kerangka layar game: bagian atas dan bawah setinggi isinya, bagian tengah `flex: 1`.

```jsx contoh rn
import { StyleSheet, Text, View } from 'react-native'

export default function LayarGame() {
  return (
    <View style={gaya.layar}>
      <View style={gaya.atas}>
        <Text style={gaya.putih}>Toko Jam</Text>
        <Text style={gaya.putih}>14:32</Text>
      </View>
      <View style={gaya.tengah}>
        {[1, 12, 27, 31].map((n) => (
          <View key={n} style={gaya.kartu}><Text style={gaya.nomor}>{n}</Text></View>
        ))}
      </View>
      <View style={gaya.bawah}><Text>4 kartu terbuka</Text></View>
    </View>
  )
}

const gaya = StyleSheet.create({
  layar: { flex: 1, backgroundColor: '#d9e8e4' },
  atas: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, backgroundColor: '#0f4a5c' },
  putih: { color: '#fff', fontSize: 18 },
  tengah: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 12, padding: 16, alignContent: 'flex-start' },
  kartu: { width: '47%', aspectRatio: 1.2, borderRadius: 14, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  nomor: { fontSize: 32, fontWeight: '700' },
  bawah: { padding: 16, alignItems: 'center' },
})
```

Coba ubah `tengah` menjadi `flexDirection: 'column'`, atau hapus `flex: 1`-nya, dan lihat akibatnya.

## Menyesuaikan dengan tablet

`useWindowDimensions` memberi ukuran layar dan ikut berubah saat perangkat diputar.

```jsx contoh rn
import { Text, useWindowDimensions, View } from 'react-native'

export default function Kolom() {
  const { width } = useWindowDimensions()
  const kolom = width >= 700 ? 4 : 2
  return (
    <View style={{ padding: 24 }}>
      <Text>{`Lebar ${Math.round(width)}, jadi ${kolom} kolom`}</Text>
    </View>
  )
}
```

Di perangkat sungguhan, isi bisa tertutup kamera atau bilah navigasi. Bungkus layar dengan `SafeAreaView` dari paket `react-native-safe-area-context`.

```kuis
? Tiga `View` di dalam `View` tanpa gaya. Bagaimana susunannya?
+ Dari atas ke bawah
- Dari kiri ke kanan
- Bertumpuk di satu titik
> Arah bawaan di React Native adalah `column`.

? Bagian tengah harus mengisi sisa layar. Gaya apa yang dipakai?
- `height: '100%'`
+ `flex: 1`
- `position: 'absolute'`
> `flex: 1` membagi sisa ruang setelah bagian atas dan bawah mengambil tempatnya.
```

## Latihan

Buat papan angka 3 kolom: 1 sampai 9, lalu "Hapus", "0", "OK". Tiap tombol memakai `role="button"`. Susunannya harus benar-benar 4 baris berisi 3 tombol.

```jsx latihan rn
import { Pressable, StyleSheet, Text, View } from 'react-native'

const TOMBOL = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Hapus', '0', 'OK']

export default function PapanAngka() {
  return (
    <View style={gaya.papan}>
      {TOMBOL.map((t) => (
        <Pressable key={t} role="button" style={gaya.tombol}>
          <Text>{t}</Text>
        </Pressable>
      ))}
    </View>
  )
}

const gaya = StyleSheet.create({
  papan: { padding: 16 },
  tombol: { padding: 16, backgroundColor: '#d9e8e4' },
})
```

```cek
const tombol = semua('[role=button]')
const baris = {}
for (const t of tombol) (baris[Math.round(t.getBoundingClientRect().top)] ??= []).push(t.textContent)
const isiBaris = Object.values(baris)
cek('Ada 12 tombol', tombol.length === 12)
cek('Tersusun 4 baris', isiBaris.length === 4)
cek('Tiap baris berisi 3 tombol', isiBaris.every((b) => b.length === 3))
cek('Baris terakhir Hapus, 0, OK', isiBaris.at(-1)?.join() === 'Hapus,0,OK')
```

```jsx kunci
import { Pressable, StyleSheet, Text, View } from 'react-native'

const TOMBOL = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Hapus', '0', 'OK']

export default function PapanAngka() {
  return (
    <View style={gaya.papan}>
      {TOMBOL.map((t) => (
        <Pressable key={t} role="button" style={gaya.tombol}>
          <Text style={gaya.teks}>{t}</Text>
        </Pressable>
      ))}
    </View>
  )
}

const gaya = StyleSheet.create({
  papan: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, padding: 16 },
  // Dasar 30% supaya hanya muat tiga, lalu melebar mengisi sisa baris.
  tombol: { flexBasis: '30%', flexGrow: 1, minHeight: 56, borderRadius: 12, backgroundColor: '#d9e8e4', justifyContent: 'center', alignItems: 'center' },
  teks: { fontSize: 20 },
})
```

**Referensi:** [Flexbox di React Native](https://reactnative.dev/docs/flexbox), [StyleSheet](https://reactnative.dev/docs/stylesheet), [Flexbox Froggy](https://flexboxfroggy.com/#id) (game belajar flexbox, ada bahasa Indonesia).

@@ rn-daftar-dan-input
# Daftar panjang dan ketikan

**Tujuan:** menampilkan daftar kartu dengan `FlatList` dan membaca ketikan dengan `TextInput`.

`FlatList` hanya menggambar baris yang terlihat, jadi tetap ringan untuk daftar panjang. Untuk belasan isi, `map` di dalam `ScrollView` sudah cukup.

```jsx contoh rn
import { useState } from 'react'
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native'

const KARTU = Array.from({ length: 60 }, (_, i) => ({ nomor: i + 1, judul: `Kartu nomor ${i + 1}` }))

export default function Daftar() {
  const [cari, setCari] = useState('')
  const hasil = KARTU.filter((k) => String(k.nomor).includes(cari))

  return (
    <View style={gaya.layar}>
      <TextInput
        style={gaya.input}
        value={cari}
        onChangeText={setCari}
        placeholder="Cari nomor kartu"
        aria-label="Cari nomor kartu"
        inputMode="numeric"
      />
      <FlatList
        data={hasil}
        keyExtractor={(k) => String(k.nomor)}
        renderItem={({ item }) => <Text style={gaya.baris}>{item.judul}</Text>}
        ListEmptyComponent={<Text style={gaya.baris}>Tidak ada kartu dengan nomor itu.</Text>}
      />
    </View>
  )
}

const gaya = StyleSheet.create({
  layar: { flex: 1, padding: 16 },
  input: { borderWidth: 1, borderColor: '#6c8790', borderRadius: 10, padding: 12, fontSize: 16, marginBottom: 8 },
  baris: { paddingVertical: 14, fontSize: 16 },
})
```

- `renderItem` menerima object, jadi kamu mengambil `item` darinya.
- `keyExtractor` menggantikan `key`, dan hasilnya harus teks.
- Jangan menaruh `FlatList` di dalam `ScrollView` searah. Ia akan menggambar semua barisnya sekaligus.

## Mengumumkan pesan

Di web kamu memakai `role="status"`. React Native tidak punya role itu. Pakai `aria-live="polite"` pada `Text` yang isinya berubah, supaya TalkBack di Android membacakannya. Properti itu tidak berlaku di iOS, jadi untuk pesan penting panggil juga `AccessibilityInfo.announceForAccessibility('Kode salah')`.

## Papan ketik

Di HP, papan ketik bisa menutupi input. Bungkus layar dengan `KeyboardAvoidingView`, atau letakkan input di bagian atas.

```kuis
? Apa yang diterima fungsi `onChangeText`?
+ Teksnya langsung
- Object event, seperti `onChange` di web
- Angka
> Karena itu `onChangeText={setCari}` cukup, tanpa `e.target.value`.

? Kapan `FlatList` lebih tepat daripada `map`?
- Selalu
+ Saat daftarnya panjang atau jumlahnya tidak diketahui
- Saat isinya gambar, karena `map` hanya bisa menampilkan teks
> `FlatList` hanya menggambar yang terlihat. Untuk daftar pendek, `map` lebih sederhana.
```

## Latihan

Buat layar daftar pemain. Ketik nama lalu tekan "Tambah". Nama kosong dan nama yang sudah ada (tanpa membedakan huruf besar-kecil) ditolak dengan pesan "Isi nama dulu" atau "Nama sudah dipakai". Paling banyak 6 pemain: setelah penuh, tombol "Tambah" hilang dan muncul "Tim penuh". Setelah berhasil, input kosong lagi.

```jsx latihan rn
import { useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

export default function Tim() {
  return (
    <View style={gaya.layar}>
      <TextInput style={gaya.input} aria-label="Nama pemain" />
    </View>
  )
}

const gaya = StyleSheet.create({
  layar: { flex: 1, padding: 24, gap: 12 },
  input: { borderWidth: 1, borderColor: '#6c8790', borderRadius: 10, padding: 12 },
})
```

```cek
await klik('Tambah')
cek('Nama kosong ditolak', ada('Isi nama dulu'))
await isi('Sari'); await klik('Tambah')
cek('Pemain tampil dan input kosong', ada('Sari') && semua('input')[0].value === '' && !ada('Isi nama dulu'))
await isi(' sari '); await klik('Tambah')
cek('Nama kembar ditolak', ada('Nama sudah dipakai'))
for (const n of ['Bima', 'Citra', 'Dewi', 'Eka', 'Fajar']) { await isi(n); await klik('Tambah') }
cek('Enam pemain membuat tim penuh', ada('Fajar') && ada('Tim penuh') && semua('[role=button]').length === 0)
```

```jsx kunci
import { useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

const MAKS = 6

export default function Tim() {
  const [nama, setNama] = useState('')
  const [pemain, setPemain] = useState([])
  const [pesan, setPesan] = useState('')

  function tambah() {
    const bersih = nama.trim()
    if (!bersih) return setPesan('Isi nama dulu')
    if (pemain.some((p) => p.toLowerCase() === bersih.toLowerCase())) return setPesan('Nama sudah dipakai')
    setPemain([...pemain, bersih])
    setNama('')
    setPesan('')
  }

  return (
    <View style={gaya.layar}>
      <TextInput style={gaya.input} value={nama} onChangeText={setNama} onSubmitEditing={tambah}
        placeholder="Nama pemain" aria-label="Nama pemain" />
      {pesan !== '' && <Text role="alert" style={gaya.pesan}>{pesan}</Text>}
      {pemain.length < MAKS ? (
        <Pressable role="button" style={gaya.tombol} onPress={tambah}>
          <Text style={gaya.teksTombol}>Tambah</Text>
        </Pressable>
      ) : (
        <Text>Tim penuh</Text>
      )}
      <FlatList data={pemain} keyExtractor={(p) => p}
        renderItem={({ item }) => <Text style={gaya.baris}>{item}</Text>} />
    </View>
  )
}

const gaya = StyleSheet.create({
  layar: { flex: 1, padding: 24, gap: 12 },
  input: { borderWidth: 1, borderColor: '#6c8790', borderRadius: 10, padding: 12 },
  pesan: { color: '#b3263f' },
  tombol: { backgroundColor: '#0f4a5c', padding: 14, borderRadius: 12, alignItems: 'center' },
  teksTombol: { color: '#fff' },
  baris: { paddingVertical: 8, fontSize: 16 },
})
```

**Referensi:** [FlatList](https://reactnative.dev/docs/flatlist), [TextInput](https://reactnative.dev/docs/textinput), [Aksesibilitas](https://reactnative.dev/docs/accessibility).

@@ tugas-7
# Tugas 7: papan kode brankas

Buat papan kode 4 angka untuk tablet. Tugas ini menjadi bagian proyek minggu depan.

## Aturan

1. Layar kode menampilkan empat tempat. Yang belum diisi tampil sebagai `_`, misalnya `4 7 _ _`.
2. Papan angka seperti latihan flexbox. "Hapus" menghapus satu angka terakhir. Angka kelima diabaikan.
3. "OK" sebelum empat angka menampilkan "Kode belum lengkap" dan tidak dihitung salah.
4. Kode salah: tampil "Salah, sisa 2 kali" dan isian kosong. Tiga kali salah: tampil "Terkunci" dan papan angka hilang.
5. Kode benar (`4719`): tampil "Brankas terbuka" dan papan angka hilang.

```jsx latihan rn
import { useReducer } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

const KODE = '4719'
const TOMBOL = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Hapus', '0', 'OK']

export default function Brankas() {
  return <View style={gaya.layar}><Text>Belum jadi</Text></View>
}

const gaya = StyleSheet.create({
  layar: { flex: 1, padding: 24, justifyContent: 'center' },
})
```

```cek
const tekan = async (t) => { for (const x of t) await klik(x) }
cek('Awalnya kosong', ada('_ _ _ _'))
await tekan(['4', '7'])
cek('Angka mengisi dari kiri', ada('4 7 _ _'))
await klik('OK')
cek('Belum lengkap tidak dihitung salah', ada('Kode belum lengkap') && !ada('sisa'))
await klik('Hapus')
cek('Hapus membuang satu angka', ada('4 _ _ _'))
await tekan(['1', '1', '1', '9'])
cek('Angka kelima diabaikan', ada('4 1 1 1'))
await klik('OK')
cek('Salah pertama', ada('Salah, sisa 2 kali') && ada('_ _ _ _'))
await tekan(['4', '7', '1', '9', 'OK'])
cek('Kode benar membuka brankas', ada('Brankas terbuka') && semua('[role=button]').length === 0)
await muatUlang()
for (let i = 0; i < 3; i++) await tekan(['1', '1', '1', '1', 'OK'])
cek('Tiga kali salah mengunci brankas', ada('Terkunci') && semua('[role=button]').length === 0)
```

```jsx kunci
import { useReducer } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

const KODE = '4719'
const TOMBOL = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Hapus', '0', 'OK']
const AWAL = { isian: '', sisa: 3, fase: 'main', pesan: 'Masukkan kode' }

export function reducer(s, tombol) {
  if (s.fase !== 'main') return s
  if (tombol === 'Hapus') return { ...s, isian: s.isian.slice(0, -1) }
  if (tombol !== 'OK') return s.isian.length < 4 ? { ...s, isian: s.isian + tombol } : s

  if (s.isian.length < 4) return { ...s, pesan: 'Kode belum lengkap' }
  if (s.isian === KODE) return { ...s, fase: 'terbuka', pesan: 'Brankas terbuka' }
  const sisa = s.sisa - 1
  return sisa === 0
    ? { ...s, sisa, fase: 'terkunci', pesan: 'Terkunci' }
    : { ...s, sisa, isian: '', pesan: `Salah, sisa ${sisa} kali` }
}

export default function Brankas() {
  const [s, tekan] = useReducer(reducer, AWAL)
  return (
    <View style={gaya.layar}>
      <Text style={gaya.kode}>{s.isian.padEnd(4, '_').split('').join(' ')}</Text>
      <Text aria-live="polite" style={gaya.pesan}>{s.pesan}</Text>
      {s.fase === 'main' && (
        <View style={gaya.papan}>
          {TOMBOL.map((t) => (
            <Pressable key={t} role="button" onPress={() => tekan(t)}
              style={({ pressed }) => [gaya.tombol, pressed && gaya.ditekan]}>
              <Text style={gaya.teks}>{t}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  )
}

const gaya = StyleSheet.create({
  layar: { flex: 1, padding: 24, justifyContent: 'center', gap: 16, backgroundColor: '#14323b' },
  kode: { fontSize: 40, textAlign: 'center', color: '#f2b632' },
  pesan: { textAlign: 'center', color: '#fff', fontSize: 16 },
  papan: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tombol: { flexBasis: '30%', flexGrow: 1, minHeight: 56, borderRadius: 12, backgroundColor: '#d9e8e4', justifyContent: 'center', alignItems: 'center' },
  ditekan: { opacity: 0.6 },
  teks: { fontSize: 20 },
})
```

## Periksa sendiri

- [ ] Aku mencoba tiga kali salah dan papan angkanya hilang.
- [ ] Aksi reducer cukup berupa teks tombolnya, dan aku tahu kapan itu tidak lagi cukup.
- [ ] Aku menjalankannya di HP lewat Expo atau Snack.

**Pembahasan:** aksi reducer boleh berupa nilai apa pun. Di sini tombolnya sendiri sudah cukup. Begitu ada kejadian lain, misalnya waktu habis, kembali ke bentuk `{ type: ... }`.
