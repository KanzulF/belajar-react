@@ minggu Proyek HP dan tugas akhir
Menambahkan animasi dan penyimpanan, membuat game brankas untuk tablet, lalu merancang gamemu sendiri.

@@ rn-animasi-simpan
# Animasi, getar, dan penyimpanan

**Tujuan:** memberi rasa pada game dan menyimpan rekor di HP.

## Animasi dengan Animated

`Animated.Value` adalah angka yang bisa berubah halus tanpa menggambar ulang komponen setiap saat. Contoh ini mengguncang brankas saat kodenya salah.

```jsx contoh rn
import { useState } from 'react'
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native'

export default function Guncang() {
  const [x] = useState(() => new Animated.Value(0))

  function guncang() {
    const ke = (toValue) =>
      Animated.timing(x, { toValue, duration: 60, useNativeDriver: Platform.OS !== 'web' })
    Animated.sequence([ke(12), ke(-12), ke(8), ke(-8), ke(0)]).start()
  }

  return (
    <View style={gaya.layar}>
      <Animated.View style={[gaya.kotak, { transform: [{ translateX: x }] }]}>
        <Text style={gaya.teks}>Brankas</Text>
      </Animated.View>
      <Pressable role="button" onPress={guncang} style={gaya.tombol}><Text>Kode salah</Text></Pressable>
    </View>
  )
}

const gaya = StyleSheet.create({
  layar: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 24 },
  kotak: { padding: 40, borderRadius: 16, backgroundColor: '#0f4a5c' },
  teks: { color: '#fff', fontSize: 22 },
  tombol: { padding: 16, borderRadius: 12, backgroundColor: '#f2b632' },
})
```

`useNativeDriver: true` menjalankan animasi di luar JavaScript, sehingga tetap halus saat aplikasi sibuk. Hanya `transform` dan `opacity` yang bisa memakainya. Di browser fitur itu tidak ada, karena itu contoh ini memeriksa `Platform.OS`.

Untuk menyeret kartu atau animasi yang mengikuti jari, pelajari [Reanimated](https://docs.swmansion.com/react-native-reanimated/) dan [tutorial gestur Expo](https://docs.expo.dev/tutorial/gestures/).

## Getar

```bash
npx expo install expo-haptics
```

```js
import * as Haptics from 'expo-haptics'
Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
```

Getar tidak terasa di browser, jadi harus dicoba di HP. Jangan jadikan getar atau suara satu-satunya tanda: sebagian perangkat dan pemain tidak merasakannya.

## AsyncStorage

Mirip `localStorage`, tetapi semua operasinya harus ditunggu.

```jsx contoh rn
import { useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Pressable, Text, View } from 'react-native'

export default function Rekor() {
  const [rekor, setRekor] = useState(null) // null = masih dimuat

  useEffect(() => {
    AsyncStorage.getItem('contoh-rekor')
      .then((teks) => setRekor(Number(teks ?? 0)))
      .catch(() => setRekor(0)) // gagal dibaca: game tetap bisa dimainkan
  }, [])

  async function tambah() {
    const baru = rekor + 1
    setRekor(baru)
    await AsyncStorage.setItem('contoh-rekor', String(baru))
  }

  if (rekor === null) return <Text>Memuat...</Text>
  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Text style={{ fontSize: 24 }}>Rekor: {rekor}</Text>
      <Pressable role="button" onPress={tambah}><Text>Tambah rekor</Text></Pressable>
    </View>
  )
}
```

Di proyek Expo, pasang dengan `npx expo install @react-native-async-storage/async-storage`.

Karena datanya datang belakangan, selalu ada saat "masih dimuat". Kalau saat itu kamu menampilkan 0, pemain akan melihat rekornya hilang sekejap.

```kuis
? Kenapa ada nilai `null` di state `rekor`?
+ Untuk membedakan "belum dimuat" dari "rekornya 0"
- Supaya hemat memori
- AsyncStorage menolak angka, sehingga harus diawali `null`
> Tanpa pembeda itu, layar menampilkan nilai yang salah sampai datanya datang.

? Properti mana yang bisa dianimasikan dengan `useNativeDriver: true`?
- `width` dan `height`
+ `transform` dan `opacity`
- Semua properti, asal nilainya angka
> Mengubah ukuran memaksa tata letak dihitung ulang, dan itu tidak didukung native driver.
```

## Latihan

Buat hook `useRekor(kunci)` yang mengembalikan `[rekor, catat]`. `rekor` bernilai `undefined` saat dimuat, `null` kalau belum ada, atau angka detik. `catat(detik)` hanya menyimpan kalau lebih cepat dari rekor lama. Tampilannya sudah disediakan.

```jsx latihan rn
import { useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Pressable, Text, View } from 'react-native'

function useRekor(kunci) {
  return [undefined, () => {}]
}

export default function Rekor() {
  const [rekor, catat] = useRekor('latihan-rekor')
  if (rekor === undefined) return <Text>Memuat...</Text>
  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Text>{rekor === null ? 'Belum ada rekor' : `Rekor: ${rekor} detik`}</Text>
      {[50, 40, 45].map((d) => (
        <Pressable key={d} role="button" onPress={() => catat(d)}><Text>{`Selesai ${d}`}</Text></Pressable>
      ))}
    </View>
  )
}
```

```cek
cek('Awalnya belum ada rekor', await sampai(() => ada('Belum ada rekor'), 2000))
await klik('Selesai 50')
cek('Rekor pertama dicatat', ada('Rekor: 50 detik'))
await klik('Selesai 40')
cek('Yang lebih cepat menggantikan', ada('Rekor: 40 detik'))
await klik('Selesai 45')
cek('Yang lebih lambat diabaikan', ada('Rekor: 40 detik'))
cek('Tersimpan di perangkat', localStorage.getItem('latihan-rekor')?.includes('40'))
```

```jsx kunci
import { useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Pressable, Text, View } from 'react-native'

function useRekor(kunci) {
  const [rekor, setRekor] = useState(undefined)

  useEffect(() => {
    AsyncStorage.getItem(kunci)
      .then((teks) => setRekor(teks === null ? null : Number(teks)))
      .catch(() => setRekor(null))
  }, [kunci])

  async function catat(detik) {
    if (rekor !== null && detik >= rekor) return
    setRekor(detik)
    await AsyncStorage.setItem(kunci, String(detik))
  }
  return [rekor, catat]
}

export default function Rekor() {
  const [rekor, catat] = useRekor('latihan-rekor')
  if (rekor === undefined) return <Text>Memuat...</Text>
  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Text>{rekor === null ? 'Belum ada rekor' : `Rekor: ${rekor} detik`}</Text>
      {[50, 40, 45].map((d) => (
        <Pressable key={d} role="button" onPress={() => catat(d)}><Text>{`Selesai ${d}`}</Text></Pressable>
      ))}
    </View>
  )
}
```

**Referensi:** [Animated](https://reactnative.dev/docs/animated), [AsyncStorage di Expo](https://docs.expo.dev/versions/latest/sdk/async-storage/), [Haptics](https://docs.expo.dev/versions/latest/sdk/haptics/).

@@ proyek-rn
# Proyek HP: Brankas Toko Jam

Game tablet untuk melengkapi kotak fisik berisi puzzle. Tim menemukan kode dan warna kabel di dalam kotak, lalu memasukkannya ke tablet sebelum waktu habis.

## Aturan

1. Layar pembuka: judul, rekor ("Belum ada rekor" atau "Rekor: 40 detik"), dan tombol "Mulai".
2. Waktu 60 detik, tampil sebagai "Sisa 60".
3. Tahap 1, kode 4 angka lewat papan angka (`4719`). "OK" dengan kode salah mengurangi 10 detik dan mengosongkan isian. "OK" yang belum lengkap diabaikan.
4. Tahap 2, pilih kabel: Merah, Biru, Kuning, Hijau. Yang benar Biru. Salah mengurangi 10 detik.
5. Menang: tampil "Brankas terbuka" dan "Selesai dalam N detik", termasuk penalti. Rekor tercepat disimpan dengan AsyncStorage, kunci `brankas-rekor`.
6. Waktu habis: tampil "Waktu habis". Kedua akhir punya tombol "Main lagi" ke layar pembuka.

## Tahapan

1. Reducer dengan fase `pembuka`, `kode`, `kabel`, `menang`, `habis`.
2. Papan angka dari tugas 7.
3. Tahap kabel. Tulis nama warnanya, jangan hanya warnanya.
4. Timer dengan waktu selesai.
5. Rekor dengan `useRekor`.
6. Animasi guncang saat salah (tambahan, tidak diperiksa).

```jsx latihan rn
import { useEffect, useReducer, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Pressable, StyleSheet, Text, View } from 'react-native'

const KONTEN = {
  judul: 'Brankas Toko Jam',
  detik: 60,
  kode: '4719',
  kabel: ['Merah', 'Biru', 'Kuning', 'Hijau'],
  kabelBenar: 'Biru',
}

export default function Game() {
  return <View style={gaya.layar}><Text style={gaya.judul}>{KONTEN.judul}</Text></View>
}

const gaya = StyleSheet.create({
  layar: { flex: 1, padding: 24, justifyContent: 'center', gap: 16, backgroundColor: '#14323b' },
  judul: { fontSize: 28, color: '#f2b632', textAlign: 'center' },
})
```

```cek
const sisa = () => Number(teks().match(/Sisa (\d+)/)?.[1])
const tekan = async (t) => { for (const x of t) await klik(x) }
cek('Pembuka tanpa rekor', await sampai(() => ada('Belum ada rekor'), 2000))
await klik('Mulai')
cek('Waktu mulai dari 60', sisa() >= 58 && sisa() <= 60)
await tekan(['1', '2', 'OK'])
cek('Kode belum lengkap diabaikan', sisa() >= 57)
await tekan(['3', '4', 'OK'])
cek('Kode salah mengurangi 10 detik', sisa() >= 46 && sisa() <= 50)
await tekan(['4', '7', '1', '9', 'OK'])
cek('Masuk tahap kabel', ada('Merah') && ada('Hijau'))
await klik('Merah')
cek('Kabel salah mengurangi 10 detik', sisa() >= 35 && sisa() <= 40)
await klik('Biru')
const detik = Number(teks().match(/Selesai dalam (\d+) detik/)?.[1])
cek('Menang, penalti ikut dihitung', ada('Brankas terbuka') && detik >= 20 && detik <= 25)
await klik('Main lagi')
cek('Rekor tampil di pembuka', ada(`Rekor: ${detik} detik`))
cek('Rekor tersimpan', localStorage.getItem('brankas-rekor')?.includes(String(detik)))
await klik('Mulai')
for (let i = 0; i < 6; i++) await tekan(['1', '1', '1', '1', 'OK'].filter(() => !ada('Waktu habis')))
cek('Enam kali salah menghabiskan waktu', await sampai(() => ada('Waktu habis')))
```

```jsx kunci
import { useEffect, useReducer, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Pressable, StyleSheet, Text, View } from 'react-native'

const KONTEN = {
  judul: 'Brankas Toko Jam',
  detik: 60,
  kode: '4719',
  kabel: ['Merah', 'Biru', 'Kuning', 'Hijau'],
  kabelBenar: 'Biru',
}
const TOMBOL = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Hapus', '0', 'OK']
const AWAL = { fase: 'pembuka', selesai: 0, isian: '', pesan: '', hasil: 0 }

const hukum = (s) => ({ ...s, isian: '', selesai: s.selesai - 10_000, pesan: 'Salah, waktu berkurang 10 detik' })

function reducer(s, aksi) {
  switch (aksi.type) {
    case 'mulai':
      return { ...AWAL, fase: 'kode', selesai: aksi.kini + KONTEN.detik * 1000 }
    case 'ulang':
      return AWAL
    case 'habis':
      return s.fase === 'kode' || s.fase === 'kabel' ? { ...s, fase: 'habis' } : s
    case 'tombol':
      if (s.fase !== 'kode') return s
      if (aksi.tombol === 'Hapus') return { ...s, isian: s.isian.slice(0, -1) }
      if (aksi.tombol !== 'OK') return s.isian.length < 4 ? { ...s, isian: s.isian + aksi.tombol } : s
      if (s.isian.length < 4) return s
      return s.isian === KONTEN.kode ? { ...s, fase: 'kabel', pesan: 'Kode benar. Pilih kabel.' } : hukum(s)
    case 'kabel': {
      if (s.fase !== 'kabel') return s
      if (aksi.kabel !== KONTEN.kabelBenar) return hukum(s)
      const sisa = Math.max(0, Math.ceil((s.selesai - aksi.kini) / 1000))
      return { ...s, fase: 'menang', hasil: KONTEN.detik - sisa }
    }
    default:
      throw new Error(`Aksi tidak dikenal: ${aksi.type}`)
  }
}

function useRekor(kunci) {
  const [rekor, setRekor] = useState(undefined)
  useEffect(() => {
    AsyncStorage.getItem(kunci)
      .then((teks) => setRekor(teks === null ? null : Number(teks)))
      .catch(() => setRekor(null))
  }, [kunci])

  function catat(detik) {
    if (rekor != null && detik >= rekor) return
    setRekor(detik)
    AsyncStorage.setItem(kunci, String(detik)).catch(() => {}) // rekor hilang tidak boleh menghentikan game
  }
  return [rekor, catat]
}

function Timer({ selesai, saatHabis }) {
  const [kini, setKini] = useState(() => Date.now())
  const sisa = Math.max(0, Math.ceil((selesai - kini) / 1000))
  const habis = sisa === 0
  useEffect(() => {
    const id = setInterval(() => setKini(Date.now()), 200)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    if (habis) saatHabis()
  }, [habis, saatHabis])
  return <Text style={gaya.waktu}>{`Sisa ${sisa}`}</Text>
}

function Tombol({ label, onPress, style }) {
  return (
    <Pressable role="button" onPress={onPress} style={({ pressed }) => [gaya.tombol, style, pressed && gaya.ditekan]}>
      <Text style={gaya.teksTombol}>{label}</Text>
    </Pressable>
  )
}

export default function Game() {
  const [s, kirim] = useReducer(reducer, AWAL)
  const [rekor, catat] = useRekor('brankas-rekor')

  function pilihKabel(kabel) {
    const aksi = { type: 'kabel', kabel, kini: Date.now() }
    const berikut = reducer(s, aksi) // reducer murni, jadi hasilnya boleh dilihat dulu
    if (berikut.fase === 'menang') catat(berikut.hasil)
    kirim(aksi)
  }

  if (s.fase === 'pembuka')
    return (
      <View style={gaya.layar}>
        <Text style={gaya.judul}>{KONTEN.judul}</Text>
        <Text style={gaya.teks}>
          {rekor === undefined ? 'Memuat rekor...' : rekor === null ? 'Belum ada rekor' : `Rekor: ${rekor} detik`}
        </Text>
        <Tombol label="Mulai" onPress={() => kirim({ type: 'mulai', kini: Date.now() })} />
      </View>
    )

  if (s.fase === 'menang' || s.fase === 'habis')
    return (
      <View style={gaya.layar}>
        <Text style={gaya.judul}>{s.fase === 'menang' ? 'Brankas terbuka' : 'Waktu habis'}</Text>
        {s.fase === 'menang' && <Text style={gaya.teks}>{`Selesai dalam ${s.hasil} detik`}</Text>}
        <Tombol label="Main lagi" onPress={() => kirim({ type: 'ulang' })} />
      </View>
    )

  return (
    <View style={gaya.layar}>
      <Timer selesai={s.selesai} saatHabis={() => kirim({ type: 'habis' })} />
      <Text aria-live="polite" style={gaya.teks}>{s.pesan}</Text>
      {s.fase === 'kode' ? (
        <>
          <Text style={gaya.kode}>{s.isian.padEnd(4, '_').split('').join(' ')}</Text>
          <View style={gaya.papan}>
            {TOMBOL.map((t) => (
              <Tombol key={t} label={t} style={gaya.angka} onPress={() => kirim({ type: 'tombol', tombol: t })} />
            ))}
          </View>
        </>
      ) : (
        KONTEN.kabel.map((k) => <Tombol key={k} label={k} onPress={() => pilihKabel(k)} />)
      )}
    </View>
  )
}

const gaya = StyleSheet.create({
  layar: { flex: 1, padding: 24, justifyContent: 'center', gap: 14, backgroundColor: '#14323b' },
  judul: { fontSize: 28, color: '#f2b632', textAlign: 'center' },
  waktu: { fontSize: 24, color: '#fff', textAlign: 'center' },
  teks: { color: '#fff', textAlign: 'center' },
  kode: { fontSize: 36, color: '#f2b632', textAlign: 'center' },
  papan: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  angka: { flexBasis: '30%', flexGrow: 1 },
  tombol: { minHeight: 50, borderRadius: 12, backgroundColor: '#d9e8e4', justifyContent: 'center', alignItems: 'center' },
  ditekan: { opacity: 0.6 },
  teksTombol: { fontSize: 18, color: '#14323b' },
})
```

## Pindahkan ke perangkat

- [ ] Buat proyek dengan `npx create-expo-app@latest brankas --template blank`.
- [ ] Pasang penyimpanan dengan `npx expo install @react-native-async-storage/async-storage`.
- [ ] Ganti isi `App.js` dengan kodemu, lalu jalankan `npx expo start`.
- [ ] Mainkan di HP atau tablet sungguhan, bukan hanya di browser.
- [ ] Coba saat layar diputar dan saat aplikasi ditinggal sebentar.
- [ ] Buat berkas APK dengan [EAS Build](https://docs.expo.dev/build/introduction/) kalau ingin memasangnya di tablet lain.

## Penilaian

| Bagian | Bobot | Dianggap baik kalau |
|---|---|---|
| Aturan game | 40 | Semua pemeriksaan lolos |
| Berjalan di perangkat asli | 25 | Tombol mudah ditekan, tidak ada isi yang tertutup |
| Struktur | 20 | Konten terpisah, reducer murni |
| Umpan balik | 15 | Salah dan benar terasa jelas tanpa bergantung pada warna |

**Pembahasan:** waktu memakai jam sistem, jadi tetap benar saat aplikasi ditinggal lalu dibuka lagi. Kelemahannya, orang yang mengubah jam perangkat bisa menambah waktu. Untuk acara yang dipandu host, itu biasanya bisa diterima.

@@ tugas-akhir
# Tugas akhir: game buatanmu

Sekarang giliranmu merancang. Pilih satu topik training, misalnya keamanan data, pelayanan pelanggan, atau keselamatan kerja, lalu buat game kartunya.

## Bagian 1: rancangan

Jawab dulu di kertas:

1. Siapa pemainnya, dan apa yang harus mereka **lakukan berbeda** setelah bermain?
2. Keputusan sulit apa yang mereka hadapi di dalam game?
3. Untuk tiap puzzle: petunjuk apa yang dibutuhkan, dan di kartu mana letaknya?
4. Apa yang ditanyakan di refleksi?

> Puzzle yang baik menguji hal yang ingin diajarkan. Kalau kodenya bisa ditebak tanpa memahami materinya, puzzle itu hanya hiasan.

Bacaan pendukung: [Room2Educ8](https://www.mdpi.com/2227-7102/12/11/768), kerangka merancang escape room pendidikan dari tujuan belajar sampai refleksi, dan [Merancang puzzle dari tujuan belajar](https://pmc.ncbi.nlm.nih.gov/articles/PMC10664428). Keduanya berbahasa Inggris.

## Bagian 2: konten yang bisa dimenangkan

Tulis kontenmu dengan bentuk data dari [proyek web](#/proyek-web). Pemeriksa di bawah memainkan kontenmu secara otomatis. Syaratnya: ada `pembuka` dan `menit`, minimal 8 kartu, 3 gembok (salah satunya `akhir: true`), 1 gabungan antara benda dan gembok, 3 petunjuk dan `membuka` di tiap gembok (boleh `[]`), tidak ada kartu buntu, dan bisa dimenangkan.

```jsx latihan
export const KONTEN = {
  judul: '',
  pembuka: '',
  menit: 15,
  mulai: [1],
  kartu: [
    { nomor: 1, jenis: 'tempat', judul: 'Tempat awal', isi: '', terlihat: [] },
  ],
  gabungan: [],
}
```

```cek
const { judul, pembuka, menit, mulai, kartu, gabungan } = modul.KONTEN
const nomor = kartu.map((k) => k.nomor)
const gembok = kartu.filter((k) => k.jenis === 'gembok')
const terbuka = new Set(mulai), terpecahkan = new Set()
for (let berubah = true; berubah; ) {
  const sebelum = terbuka.size + terpecahkan.size
  for (const n of terbuka) {
    const k = kartu.find((k) => k.nomor === n)
    k?.terlihat?.forEach((x) => terbuka.add(x))
    const bisa = k?.jenis === 'gembok' && (k.kode || gabungan.some((g) => g.kartu.includes(n) && g.kartu.every((x) => terbuka.has(x))))
    if (bisa) { terpecahkan.add(n); k.membuka?.forEach((x) => terbuka.add(x)) }
  }
  berubah = terbuka.size + terpecahkan.size > sebelum
}
cek('Ada pembuka, dan menit berupa angka di atas 0', pembuka && typeof menit === 'number' && menit > 0)
cek('Ada judul, dan semua kartu punya judul dan isi', judul && kartu.every((k) => k.judul && k.isi))
cek('Minimal 8 kartu dengan nomor unik', nomor.length >= 8 && new Set(nomor).size === nomor.length)
cek('Minimal 3 gembok dan 1 gabungan', gembok.length >= 3 && gabungan.length >= 1)
const jenis = (n) => kartu.find((k) => k.nomor === n)?.jenis
cek('Tiap gabungan berisi satu benda dan satu gembok', gabungan.length > 0 && gabungan.every((g) => g.kartu.map(jenis).sort().join() === 'benda,gembok'))
cek('Tiap gembok punya membuka, walaupun kosong', gembok.length > 0 && gembok.every((k) => Array.isArray(k.membuka)))
cek('Tepat satu gembok akhir', gembok.filter((k) => k.akhir).length === 1)
cek('Kode berupa teks 4 angka', gembok.length > 0 && gembok.every((k) => k.kode === undefined || (typeof k.kode === 'string' && /^\d{4}$/.test(k.kode))))
cek('Tiap gembok punya 3 petunjuk', gembok.length > 0 && gembok.every((k) => k.petunjuk?.length === 3))
cek('Semua nomor yang ditunjuk ada kartunya', [...terbuka].every((n) => nomor.includes(n)))
cek('Tidak ada kartu buntu', nomor.length >= 8 && nomor.every((n) => terbuka.has(n)))
cek('Game bisa dimenangkan', gembok.some((k) => k.akhir && terpecahkan.has(k.nomor)))
```

```jsx kunci
// Contoh jawaban. Topik: keamanan data. Jawabanmu pasti berbeda.
export const KONTEN = {
  judul: 'Email yang Mencurigakan',
  menit: 15,
  pembuka: 'Seseorang mengirim email atas nama direktur. Temukan buktinya sebelum uang dikirim.',
  mulai: [1],
  kartu: [
    { nomor: 1, jenis: 'tempat', judul: 'Meja keuangan', isi: 'Laptop menampilkan email (5). Di meja ada daftar kontak (8), komputer kantor yang terkunci (14), dan lemari arsip (20).', terlihat: [5, 8, 14, 20] },
    { nomor: 5, jenis: 'info', judul: 'Email mendesak', isi: 'Transfer hari ini juga, jangan telepon saya. Pengirim: direktur@kant0r.example. Nomor telepon di bawah email: ekstensi 9999.' },
    { nomor: 8, jenis: 'info', judul: 'Daftar kontak resmi', isi: 'Direktur: ekstensi 4021. Bagian TI: ekstensi 3107. Domain resmi: kantor.example.' },
    { nomor: 14, jenis: 'gembok', judul: 'Verifikasi pengirim', isi: 'Hubungi direktur lewat jalur yang benar. Masukkan ekstensinya.', kode: '4021', membuka: [17, 23],
      petunjuk: ['Ada dua nomor telepon. Mana yang bisa dipercaya?', 'Jangan memakai nomor dari email yang dicurigai.', '4021'] },
    { nomor: 17, jenis: 'benda', judul: 'Kartu akses', isi: 'Direktur menjawab: "Saya tidak mengirim apa pun. Pakai kartu ini untuk arsip."' },
    { nomor: 20, jenis: 'gembok', judul: 'Lemari arsip', isi: 'Hanya terbuka dengan kartu akses.', membuka: [26],
      petunjuk: ['Lemari ini tidak memakai angka.', 'Direktur memberimu sesuatu.', 'Pakai kartu akses pada lemari.'] },
    { nomor: 23, jenis: 'info', judul: 'Prosedur insiden', isi: 'Urutan: 1. Hentikan transfer. 2. Hubungi TI. 3. Simpan emailnya sebagai bukti. Jangan dihapus.' },
    { nomor: 26, jenis: 'tempat', judul: 'Formulir laporan', isi: 'Kode laporan adalah ekstensi bagian yang harus dihubungi. Isi di mesin laporan (30).', terlihat: [30] },
    { nomor: 30, jenis: 'gembok', judul: 'Mesin laporan', isi: 'Masukkan kode laporan.', kode: '3107', akhir: true, membuka: [],
      petunjuk: ['Baca prosedur insiden.', 'Cari ekstensi bagian TI di daftar kontak resmi.', '3107'] },
  ],
  gabungan: [{ kartu: [17, 20] }],
}
```

**Kenapa contoh ini mengajar, bukan hanya menghibur:** pemain yang tergesa-gesa akan memasukkan 9999 dari email palsu dan kena penalti. Itu persis kesalahan yang terjadi di dunia nyata. Pertanyaan refleksinya: "Kenapa kalian memilih nomor itu?"

## Bagian 3: mainkan

- [ ] Tempel kontenmu ke proyek web, tanpa mengubah komponen dan reducer.
- [ ] Tambahkan layar refleksi berisi dua pertanyaan.
- [ ] Pasang online.
- [ ] Amati dua orang bermain tanpa membantu. Catat kapan mereka berhenti dan membaca ulang.
- [ ] Ubah **satu** hal berdasarkan catatan itu, lalu uji lagi.

## Ujian pemahaman

```kuis
? Data mana yang pantas menjadi state?
- Judul kartu yang tidak pernah berubah
+ Nomor kartu yang sudah terbuka
- Jumlah kartu terbuka
> Judul adalah konstanta, dan jumlah bisa dihitung dari daftarnya.

? Klik tidak mengubah layar. Kodenya `game.salah++; setGame(game)`. Apa perbaikannya?
+ `setGame({ ...game, salah: game.salah + 1 })`
- `setGame(game.salah + 1)`
- `setGame(game)` dipanggil dua kali supaya pasti terbaca
> Object baru diperlukan supaya React melihat perubahan.

? Di mana `Date.now()` dibaca saat memulai game?
- Di dalam reducer
+ Di fungsi event, lalu dikirim lewat aksi
- Di berkas konten, supaya bisa diatur penulisnya
> Reducer harus murni, jadi nilai dari luar masuk lewat aksi.

? Bagaimana membuat timer yang tetap benar setelah HP terkunci 5 menit?
- Interval yang lebih cepat
+ Menyimpan waktu selesai dan menghitung dari jam
- Menyimpan sisa detik di context supaya tidak hilang saat terkunci
> Interval bisa diperlambat atau dihentikan, tetapi jam tetap berjalan.

? Kapan `useEffect` tidak diperlukan?
- Memasang interval
- Mendengarkan papan ketik
+ Menghitung jumlah kartu terbuka
> Nilai yang bisa dihitung dari state cukup dihitung saat menggambar.

? Dua klien memesan game yang sama dengan cerita berbeda. Mana yang paling mudah dirawat?
- Salin proyeknya dan ubah teksnya
+ Satu mesin dengan dua berkas konten
- Satu komponen dengan `if` untuk setiap klien
> Perbaikan bug di mesin langsung berlaku untuk keduanya.

? Padanan `<button onClick>` di React Native?
+ `<Pressable onPress>`
- `<View onClick>`
- `<Text onChangeText>`
> `Pressable` menangani sentuhan, dan peristiwanya bernama `onPress`.
```

Kalau ada yang salah, kembali ke materinya: [state](#/state-dan-event), [reducer](#/reducer), [timer](#/effect-dan-timer), atau [konten sebagai data](#/konten-sebagai-data).

@@ referensi
# Referensi dan langkah berikutnya

## Contekan

```js
const [nilai, setNilai] = useState(awal)          // nilai yang berubah
setNilai((lama) => lama + 1)                      // berdasarkan nilai lama
const [game, kirim] = useReducer(reducer, AWAL)   // banyak aturan
useEffect(() => { mulai(); return berhenti }, []) // hubungan ke luar React
const kotak = useRef(null)                        // elemen atau nilai tanpa gambar ulang
const nilai = useContext(NamaContext)             // nilai bersama

[...daftar, baru]                                 // tambah
daftar.filter((x) => x.id !== id)                 // hapus
daftar.map((x) => x.id === id ? { ...x, a: 1 } : x) // ubah
```

## Referensi utama

| Sumber | Dipakai untuk | Bahasa |
|---|---|---|
| [React: Learn](https://react.dev/learn) | Rujukan utama. Baca halaman yang disebut di tiap materi | Inggris |
| [React versi Indonesia](https://id.react.dev/learn) | Pendamping. Sebagian halaman mungkin belum diterjemahkan | Indonesia |
| [Tutorial tic-tac-toe](https://react.dev/learn/tutorial-tic-tac-toe) | Game pertama dari tim React, cocok di minggu 3 | Inggris |
| [javascript.info](https://javascript.info/) | Memperdalam JavaScript minggu 1 | Inggris, sebagian Indonesia |
| [React Native](https://reactnative.dev/docs/getting-started) | Rujukan komponen HP | Inggris |
| [Tutorial Expo](https://docs.expo.dev/tutorial/introduction/) | Membuat aplikasi HP pertama, cocok di minggu 7 | Inggris |

## Latihan tambahan

- [W3Schools React](https://www.w3schools.com/react/): penjelasan pendek dengan contoh yang bisa dicoba.
- [freeCodeCamp: memory card game](https://www.freecodecamp.org/news/how-to-build-a-memory-card-game-using-react/): pembanding untuk tugas 5.
- [DEV: game memori dengan animasi balik dan timer](https://dev.to/shaishav_patel_271fdcd61a/building-a-memory-card-game-in-react-flip-animation-match-detection-and-timer-4ph0): menggabungkan tugas 5 dengan materi gerak.
- [The Odin Project: memory card](https://www.theodinproject.com/lessons/react-new-memory-card): proyek dengan contoh solusi siswa lain.
- [Full Stack Open](https://fullstackopen.com/en/): kursus gratis yang lebih dalam, termasuk server.
- [Dicoding: Belajar Membuat Aplikasi Web dengan React](https://www.dicoding.com/academies/403): kelas berbahasa Indonesia. Periksa harga dan syaratnya di sana.
- [Expo: membuat game HP](https://expo.dev/blog/mobile-game-development-with-expo): studi kasus game sungguhan, untuk setelah minggu 8.

## Setelah selesai

1. **Bekal kerja.** Tes komponen, menahan error, dan menyeret kartu ada di [minggu 9](#/tes-komponen).
2. **TypeScript.** Situs ini memakai JavaScript, tetapi banyak tim, dan templat bawaan Expo, memakai TypeScript. Mulailah dengan membaca: `type Kartu = { nomor: number; judul: string }` hanya menjelaskan bentuk data yang sudah kamu kenal. Panduannya ada di [React dengan TypeScript](https://react.dev/learn/typescript).
3. **Navigasi antar layar di HP** dengan [Expo Router](https://docs.expo.dev/router/introduction/).
4. **Permainan banyak perangkat**, misalnya layar besar dan HP peserta, membutuhkan server waktu nyata. Reducer yang sudah kamu pisahkan bisa dipindah ke server.
5. **Membaca kode orang lain.** Buka satu proyek game di tempatmu bekerja dan cari: di mana kontennya, di mana aturannya, di mana timernya.
