# Belajar React dengan membuat game

Delapan minggu, 5 sampai 7 jam per minggu, dari JavaScript sampai escape room kartu di web dan brankas di HP. Minggu kesembilan adalah tambahan untuk bekal kerja di tim. Semua kode bisa diubah dan dijalankan di halaman ini.

<div class="ajakan"></div>

Coba buka gembok di bawah. Kodenya ada di dalam programnya. Setelah terbuka, ganti kodenya dengan angka pilihanmu lalu tekan Jalankan.

```jsx contoh
import { useState } from 'react'

const KODE = '1945'

export default function Gembok() {
  const [isian, setIsian] = useState('')
  const terbuka = isian === KODE

  return (
    <div>
      <h2>{terbuka ? 'Terbuka!' : 'Gembok toko jam'}</h2>
      <label>
        Kode 4 angka:{' '}
        <input
          value={isian}
          onChange={(e) => setIsian(e.target.value)}
          maxLength={4}
          inputMode="numeric"
        />
      </label>
      {terbuka && <p className="ok">Di dalam laci ada kartu nomor 27.</p>}
    </div>
  )
}
```

## Cara belajar di sini

1. Baca materi, lalu ubah contoh kodenya. Tebak dulu hasilnya sebelum menekan Jalankan.
2. Kerjakan latihan dan tekan **Cek jawaban**. Buka kunci setelah mencoba minimal 15 menit.
3. Di akhir minggu, kerjakan tugasnya (kartu kuning). Tugas menggabungkan semua materi minggu itu.

Kode dan tanda selesai tersimpan di browser ini saja, jadi tidak ikut pindah ke perangkat lain. Pintasan menjalankan kode: Ctrl+Enter. Untuk keluar dari editor dengan keyboard, tekan Esc lalu Tab.

> Hindari loop yang tidak pernah berhenti, seperti `while (true)`. Halaman akan macet. Kalau terjadi, tutup tab lalu buka lagi: kode yang sudah kamu ubah tidak dijalankan otomatis.

Pembagian waktu yang disarankan tiap minggu: 3 jam materi dan contoh, 1,5 jam latihan, 2 jam tugas. Daftar bacaan lengkap ada di [Referensi dan langkah berikutnya](#/referensi).
