// Format berkas materi: "@@ minggu Judul" membuka minggu, "@@ slug" membuka pelajaran.
export function bacaMateri(daftarBerkas) {
  return daftarBerkas.map((isi) => {
    const [kepala, ...sisa] = isi.replace(/\r/g, '').split(/^@@ /m).filter((b) => b.trim())
    const [judul, ...intro] = kepala.replace(/^minggu /, '').split('\n')
    return {
      judul,
      intro: intro.join('\n').trim(),
      pelajaran: sisa.map((b) => {
        const akhir = b.indexOf('\n')
        const md = b.slice(akhir + 1).trim()
        return { slug: b.slice(0, akhir).trim(), judul: md.match(/^# (.+)$/m)[1], md }
      }),
    }
  })
}

// Blok kode khusus: contoh, latihan (diikuti cek dan kunci), kuis.
export function ambilBlok(tokens) {
  const blok = []
  for (const t of tokens) {
    if (t.type !== 'code') continue
    const kata = (t.lang ?? '').split(' ')
    const jenis = kata.find((k) => ['contoh', 'latihan', 'cek', 'kunci', 'kuis'].includes(k))
    if (!jenis) continue
    const latihan = blok.findLast((b) => b.jenis === 'latihan')
    if (jenis === 'cek' || jenis === 'kunci') {
      latihan[jenis] = t.text
      t.lewati = true
      continue
    }
    t.blok = { jenis, kode: t.text, rn: kata.includes('rn'), galat: kata.includes('galat') }
    blok.push(t.blok)
  }
  return blok
}

export function bacaKuis(teks) {
  return teks.split(/\n\s*\n/).map((satu) => {
    const baris = satu.trim().split('\n')
    return {
      tanya: baris[0].replace(/^\? /, ''),
      opsi: baris.filter((b) => /^[-+] /.test(b)).map((b) => ({ teks: b.slice(2), benar: b[0] === '+' })),
      alasan: baris.find((b) => b.startsWith('> '))?.slice(2) ?? '',
    }
  })
}
