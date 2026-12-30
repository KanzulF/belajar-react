import { basicSetup, EditorView } from 'codemirror'
import { keymap } from '@codemirror/view'
import { indentWithTab } from '@codemirror/commands'
import { javascript } from '@codemirror/lang-javascript'
import { defaultHighlightStyle, HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { marked } from 'marked'
import { ambilBlok, bacaCentang, bacaKuis, bacaMateri, KUNCI } from './materi.js'
import { jalankan } from './runner.js'
import beranda from '../materi/beranda.md'
import m1 from '../materi/minggu1.md'
import m2 from '../materi/minggu2.md'
import m3 from '../materi/minggu3.md'
import m4 from '../materi/minggu4.md'
import m5 from '../materi/minggu5.md'
import m6 from '../materi/minggu6.md'
import m7 from '../materi/minggu7.md'
import m8 from '../materi/minggu8.md'
import m9 from '../materi/minggu9.md'

const minggu = bacaMateri([m1, m2, m3, m4, m5, m6, m7, m8, m9])
const semua = minggu.flatMap((m, i) => m.pelajaran.map((p) => ({ ...p, minggu: i + 1 })))
semua.forEach((p, i) => (p.nomor = i + 1))

const MAKS_KONSOL = 200
let simpanan = { selesai: {}, kode: {}, benar: {}, centang: {} }
function muat() {
  try {
    simpanan = { ...simpanan, ...JSON.parse(localStorage.getItem(KUNCI)) }
  } catch {
    // Simpanan rusak atau diblokir browser: lanjut dengan yang ada di memori.
  }
}
// Dibaca ulang sebelum ditulis, karena tab lain mungkin sudah menyimpan sesuatu.
function ubah(perubahan) {
  muat()
  perubahan(simpanan)
  try {
    localStorage.setItem(KUNCI, JSON.stringify(simpanan))
  } catch {
    // Mode privat bisa menolak penyimpanan; belajar tetap jalan.
  }
}

muat()
// Simpanan versi 1 memakai urutan blok sebagai kunci. Pindahkan sekali ke kunci tetap.
if (simpanan.versi !== 2)
  ubah((s) => {
    const pindah = (peta, lama, baru) => {
      if (peta[lama] === undefined) return
      peta[baru] ??= peta[lama]
      delete peta[lama]
    }
    for (const { slug, md } of [{ slug: 'beranda', md: beranda }, ...semua]) {
      ambilBlok(marked.lexer(md), slug).forEach((b, i) => {
        pindah(s.kode, `${slug}/${i}`, b.id)
        pindah(s.benar, `${slug}/${i}`, b.id)
      })
      bacaCentang(md).forEach((teks, i) => pindah(s.centang, `${slug}/${i}`, `${slug}/${teks}`))
    }
    s.versi = 2
  })

const $ = (s, dari = document) => dari.querySelector(s)
const aman = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const el = (html) => {
  const t = document.createElement('template')
  t.innerHTML = html.trim()
  return t.content.firstElementChild
}

const isi = $('#isi')
const menu = $('#menu')
const tombolMenu = $('#tombol-menu')

function bukaMenu(buka) {
  menu.classList.toggle('buka', buka)
  tombolMenu.setAttribute('aria-expanded', buka)
}
$('.lewati').onclick = (e) => {
  e.preventDefault() // hash dipakai untuk alamat materi
  isi.focus()
}
tombolMenu.onclick = () => bukaMenu(!menu.classList.contains('buka'))

function gambarMenu(aktif) {
  menu.innerHTML = minggu
    .map(
      (m, i) => `<details ${m.pelajaran.some((p) => p.slug === aktif) || (!aktif && i === 0) ? 'open' : ''}>
<summary>Minggu ${i + 1}: ${aman(m.judul)}</summary><ol start="${semua.find((s) => s.slug === m.pelajaran[0].slug).nomor}">${m.pelajaran
        .map((p) => `<li><a href="#/${p.slug}" ${p.slug === aktif ? 'aria-current="page"' : ''}>${aman(p.judul)}${simpanan.selesai[p.slug] ? ' <span class="cap">selesai</span>' : ''}</a></li>`)
        .join('')}</ol></details>`,
    )
    .join('')
}

// Oranye bawaan CodeMirror (#e40) kurang kontras untuk teks kecil.
const warnaKode = HighlightStyle.define(defaultHighlightStyle.specs.map((s) => (s.color === '#e40' ? { ...s, color: '#a83200' } : s)))

function editor(blok, nama) {
  const { id } = blok
  const latihan = blok.jenis === 'latihan'
  const kotak = el(`<section class="editor" aria-label="${nama}">
<div class="alat"><strong>${nama}</strong><span class="status"></span>
<button class="jalan">Jalankan</button>${latihan ? '<button class="cek">Cek jawaban</button>' : ''}<button class="ulang">Kembalikan kode awal</button></div>
<div class="belah"><div class="kode"></div><div class="hasil"><p class="kosong">Tekan Jalankan untuk melihat hasilnya.</p></div></div>
<ul class="nilai" aria-live="polite"></ul>
<div class="konsol" hidden><strong>Console</strong><pre tabindex="0" aria-live="polite"></pre></div>
${blok.kunci ? '<details class="kunci"><summary>Kunci jawaban</summary><pre tabindex="0"><code></code></pre><button class="muat">Muat kunci ke editor</button></details>' : ''}</section>`)
  const status = $('.status', kotak)
  const nilai = $('.nilai', kotak)
  const konsol = $('.konsol', kotak)
  const tandai = () => (status.textContent = simpanan.benar[id] ? 'Sudah benar' : '')
  tandai()

  const lari = (cek) => {
    let jumlahBaris = 0
    nilai.replaceChildren()
    konsol.hidden = true
    $('pre', konsol).replaceChildren()
    jalankan($('.hasil', kotak), { kode: tampilan.state.doc.toString(), rn: blok.rn, cek }, (p) => {
      if (p.jenis === 'siap') return
      if (p.jenis === 'hasil') {
        nilai.replaceChildren(...p.isi.map((h) => el(`<li class="${h.lolos ? 'lolos' : 'gagal'}"><b>${h.lolos ? 'Benar' : 'Belum'}</b> ${aman(h.nama)}</li>`)))
        if (p.isi.every((h) => h.lolos) && tampilan.state.doc.toString() !== blok.kunci) {
          ubah((s) => (s.benar[id] = true))
          tandai()
        }
        return
      }
      if (++jumlahBaris > MAKS_KONSOL + 1) return
      konsol.hidden = false
      const baris = document.createElement('span')
      const penuh = jumlahBaris > MAKS_KONSOL
      baris.className = penuh ? 'error' : p.jenis
      baris.textContent = penuh ? `Berhenti menampilkan setelah ${MAKS_KONSOL} baris. Mungkin ada kode yang berulang terus, misalnya effect tanpa array ketergantungan.` : `${p.isi}\n`
      $('pre', konsol).append(baris)
    })
  }

  const tampilan = new EditorView({
    doc: simpanan.kode[id] ?? blok.kode,
    parent: $('.kode', kotak),
    extensions: [
      keymap.of([{ key: 'Mod-Enter', run: () => (lari(), true) }, indentWithTab]),
      basicSetup,
      syntaxHighlighting(warnaKode),
      javascript({ jsx: true }),
      EditorView.contentAttributes.of({ 'aria-label': 'Editor kode' }),
      EditorView.updateListener.of((u) => {
        if (!u.docChanged) return
        ubah((s) => (s.kode[id] = u.state.doc.toString()))
      }),
    ],
  })
  const ganti = (teks) => {
    const kini = tampilan.state.doc.toString()
    if (![blok.kode, blok.kunci, teks].includes(kini) && !confirm('Kode yang sudah kamu tulis di editor ini akan diganti. Lanjutkan?')) return false
    tampilan.dispatch({ changes: { from: 0, to: tampilan.state.doc.length, insert: teks } })
    return true
  }

  $('.jalan', kotak).onclick = () => lari()
  if (latihan) $('.cek', kotak).onclick = () => lari(blok.cek)
  $('.ulang', kotak).onclick = () => {
    if (ganti(blok.kode)) ubah((s) => delete s.kode[id])
  }
  if (blok.kunci) {
    $('.kunci code', kotak).textContent = blok.kunci
    $('.muat', kotak).onclick = () => {
      if (!ganti(blok.kunci)) return
      lari(blok.cek)
      kotak.scrollIntoView({ block: 'start' })
    }
  }

  // Kode yang sudah diubah tidak dijalankan otomatis: loop tak berujung akan mengunci halaman tiap dibuka.
  if (!latihan && simpanan.kode[id] === undefined)
    new IntersectionObserver((e, o) => {
      if (!e.some((x) => x.isIntersecting)) return
      o.disconnect()
      lari()
    }, { rootMargin: '200px' }).observe(kotak)
  return kotak
}

function kuis(teks, id) {
  const kotak = el('<section class="kuis" aria-label="Kuis"><h2>Cek pemahaman</h2></section>')
  bacaKuis(teks).forEach((q, i) => {
    const urutan = q.opsi.map((o, j) => ({ o, j, acak: Math.random() })).sort((a, b) => a.acak - b.acak)
    const soal = el(`<fieldset><legend>${marked.parseInline(q.tanya)}</legend>${urutan
      .map(({ o, j }) => `<label><input type="radio" name="${id}-${i}" value="${j}"> <span>${marked.parseInline(o.teks)}</span></label>`)
      .join('')}<p class="umpan" aria-live="polite"></p></fieldset>`)
    soal.onchange = (e) => {
      const benar = q.opsi[e.target.value].benar
      const umpan = $('.umpan', soal)
      umpan.className = `umpan ${benar ? 'lolos' : 'gagal'}`
      umpan.innerHTML = benar ? `<b>Benar.</b> ${marked.parseInline(q.alasan)}` : '<b>Belum tepat.</b> Baca lagi bagian di atas, lalu coba pilihan lain.'
    }
    kotak.append(soal)
  })
  return kotak
}

function gambarMd(md, slug) {
  const tokens = marked.lexer(md)
  ambilBlok(tokens, slug)
  const wadah = document.createDocumentFragment()
  let nomorContoh = 0
  for (const t of tokens) {
    if (t.lewati) continue
    if (t.blok) {
      wadah.append(t.blok.jenis === 'kuis' ? kuis(t.blok.kode, t.blok.id) : editor(t.blok, t.blok.jenis === 'latihan' ? 'Latihan' : `Contoh ${++nomorContoh}`))
      continue
    }
    const sementara = document.createElement('template')
    sementara.innerHTML = marked.parser([t])
    sementara.content.querySelectorAll('pre').forEach((e) => (e.tabIndex = 0)) // bisa digulir dengan keyboard
    wadah.append(sementara.content)
  }
  const centang = bacaCentang(md)
  wadah.querySelectorAll('input[type=checkbox]').forEach((c, i) => {
    const id = `${slug}/${centang[i]}`
    c.disabled = false
    c.checked = Boolean(simpanan.centang[id])
    c.setAttribute('aria-label', c.closest('li').textContent.trim())
    c.onchange = () => ubah((s) => (s.centang[id] = c.checked))
  })
  wadah.querySelectorAll('a[href^=http]').forEach((a) => {
    a.target = '_blank'
    a.rel = 'noopener'
  })
  wadah.querySelectorAll('table').forEach((t, i) => {
    const gulir = el(`<div class="tabel" tabindex="0" role="region" aria-label="Tabel ${i + 1}"></div>`)
    t.replaceWith(gulir)
    gulir.append(t)
  })
  return wadah
}

function gambarBeranda() {
  const lanjut = semua.find((p) => !simpanan.selesai[p.slug]) ?? semua.at(-1)
  const jumlah = semua.filter((p) => simpanan.selesai[p.slug]).length
  const artikel = el('<article class="beranda"></article>')
  artikel.append(gambarMd(beranda, 'beranda'))
  $('.ajakan', artikel).innerHTML = `<a class="tombol" href="#/${lanjut.slug}">${jumlah ? 'Lanjutkan' : 'Mulai'}: ${aman(lanjut.judul)}</a><span>${jumlah} dari ${semua.length} materi selesai</span>`
  minggu.forEach((m, i) =>
    artikel.append(
      el(`<section class="minggu"><div><h2>Minggu ${i + 1}: ${aman(m.judul)}</h2>${marked.parse(m.intro)}</div><ul class="dek">${semua
        .filter((p) => p.minggu === i + 1)
        .map((p) => `<li><a class="kartu-materi ${simpanan.selesai[p.slug] ? 'selesai' : ''} ${/^(tugas|proyek)/.test(p.slug) ? 'tugas' : ''}" href="#/${p.slug}"><b>${p.nomor}</b><span>${aman(p.judul)}</span>${simpanan.selesai[p.slug] ? '<i>Selesai</i>' : ''}</a></li>`)
        .join('')}</ul></section>`),
    ),
  )
  return artikel
}

function gambarPelajaran(p) {
  const artikel = el('<article></article>')
  artikel.append(gambarMd(p.md, p.slug))
  const lanjut = semua[p.nomor]
  const kaki = el(`<footer class="kaki"><button class="selesai"></button>${lanjut ? `<a class="tombol" href="#/${lanjut.slug}">Berikutnya: ${aman(lanjut.judul)}</a>` : '<a class="tombol" href="#/">Kembali ke peta belajar</a>'}</footer>`)
  const tombol = $('.selesai', kaki)
  const tulis = () => {
    tombol.textContent = simpanan.selesai[p.slug] ? 'Batalkan tanda selesai' : 'Tandai selesai'
  }
  tulis()
  tombol.onclick = () => {
    const selesai = !simpanan.selesai[p.slug]
    ubah((s) => (s.selesai[p.slug] = selesai))
    tulis()
    gambarMenu(p.slug)
  }
  artikel.append(kaki)
  return artikel
}

function gambar(fokus) {
  const p = semua.find((x) => x.slug === location.hash.slice(2))
  isi.replaceChildren(p ? gambarPelajaran(p) : gambarBeranda())
  document.title = p ? `${p.judul} | Belajar React untuk game` : 'Belajar React untuk membuat game'
  document.body.classList.toggle('di-beranda', !p)
  gambarMenu(p?.slug)
  bukaMenu(false)
  scrollTo(0, 0)
  if (fokus) isi.focus({ preventScroll: true })
}
window.addEventListener('hashchange', () => gambar(true))
gambar()

window.jalankanKode = jalankan // dipakai test.mjs
