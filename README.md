# Belajar React untuk game

Situs belajar React dan React Native dengan editor kode di browser. Statis, tanpa server.

Jalankan `npm install` dan `npx playwright install webkit` sekali, lalu:

- `npm start`: build lalu buka http://localhost:4173
- `npm test`: menjalankan semua contoh, soal, dan kunci di Chrome dan WebKit, mesin Safari (tanpa Chrome: atur `CHANNEL=msedge`)
- `npm run deploy`: tes, lalu pasang ke Firebase Hosting

Materi ada di `materi/*.md`. `@@ slug` membuka pelajaran baru. Gambar, suara, dan JSON untuk contoh ada di `public/`. Blok kode khusus: `jsx contoh`, `jsx latihan` diikuti `cek` dan `jsx kunci`, serta `kuis`. Tambahkan `rn` untuk tampilan HP. Paling banyak satu `latihan` per pelajaran, dan jangan mengganti slug: keduanya dipakai sebagai kunci simpanan pelajar.
