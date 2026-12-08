# Panduan Storytelling Dashboard

Panduan ini menerjemahkan 6 langkah *Storytelling with Data* (Cole Nussbaumer Knaflic) menjadi aturan kerja untuk dashboard. Berlaku untuk Power BI dan HTML/CSS/JS.

Urutan kerja WAJIB: Konteks → Pilih visual → Buang clutter → Arahkan fokus → Rapikan desain → Susun narasi → Review.
Jangan mulai dari "grafik apa yang mau dibuat". Mulai dari "untuk siapa, dan apa yang harus mereka pahami atau lakukan".

---

## Langkah 0 — Tulis Design Brief dulu (sebelum menyentuh tool)

Buat file `DASHBOARD_BRIEF.md` dan minta persetujuan user sebelum membangun. Isinya:

1. **WHO**: audiens spesifik (bukan "manajemen"). Contoh: "Direktur Operasional jaringan minimarket, membuka dashboard tiap Senin, 5 menit." Tulis juga hubungan pembuat dengan audiens dan istilah yang mereka pahami.
2. **WHAT**:
   - *Action*: apa yang harus mereka ketahui atau lakukan setelah melihat dashboard.
   - *Mechanism*: dibaca sendiri (laporan tertulis/dashboard) atau dipresentasikan langsung.
   - *Tone*: waspada, optimis, netral, dll.
3. **HOW**: data apa yang menjadi bukti. Daftar metrik inti (maks. 5–7) dan sumber kolomnya.
4. **Big Idea**: SATU kalimat lengkap yang menyatakan sudut pandang dan apa taruhannya.
   Contoh: "Penjualan same-store sudah pulih 24% di atas level 2008, tapi pertumbuhan bertumpu pada sembako dan musim Lebaran, sehingga ekspansi 2013 perlu mengutamakan kota tujuan mudik."
5. **Cerita 3 menit**: ringkasan yang bisa diceritakan tanpa slide.
6. **Pertanyaan bisnis**: 5–8 pertanyaan yang harus terjawab dashboard.
7. **Storyboard**: daftar halaman atau bagian beserta pesan utama masing-masing, berurutan (lihat Langkah 6).

Bedakan dua mode:
- **Eksploratori**: kamu (agent) menganalisis data untuk mencari pola. Lakukan ini dulu, di notebook atau skrip, BUKAN di dashboard final.
- **Eksplanatori**: dashboard menyampaikan temuan terpilih. Hanya masukkan yang mendukung Big Idea. Temuan menarik yang tidak relevan → simpan di halaman "Detail/Eksplorasi" atau catatan, jangan di halaman utama.

---

## Langkah 1 — Pilih visual yang tepat (form follows function)

Tentukan dulu *hubungan data* yang mau ditunjukkan, baru pilih bentuk:

| Hubungan / kebutuhan | Visual | Catatan |
| --- | --- | --- |
| 1–2 angka kunci | Teks besar (KPI card) | Angka besar + konteks singkat (vs periode lalu/target). Jangan dijadikan grafik |
| Detail angka lintas satuan, untuk dibaca | Tabel | Garis tipis/tanpa border, latar tidak dominan. Hindari di presentasi langsung |
| Tabel yang perlu ditandai tinggi/rendah | Heatmap | Satu hue, intensitas bertingkat |
| Tren waktu kontinu | Line chart | Pilihan utama untuk time series dan musiman |
| Perubahan antara 2 titik waktu / 2 kondisi | Slopegraph | Before vs after, mis. 2008 vs 2012 per kategori |
| Perbandingan kategori | Bar chart | Horizontal jika label panjang. Urutkan dari besar ke kecil (kecuali ada urutan alami) |
| Komposisi bagian dari total | Stacked bar / 100% stacked bar | Sedikit segmen saja. Segmen yang penting diletakkan di baseline |
| Penambahan & pengurangan dari awal ke akhir | Waterfall | Mis. jembatan omzet 2011 → 2012 per kategori |
| Hubungan 2 variabel kontinu | Scatterplot | Mis. harga vs volume |
| Proporsi dengan skala sangat berbeda | Square area / waffle | Alternatif pie |

Aturan keras:
- Bar chart WAJIB mulai dari nol. Tidak ada pengecualian.
- DILARANG: pie/donut untuk membandingkan banyak kategori, grafik 3D, sumbu Y ganda yang membingungkan, gauge dekoratif.
- Garis yang menghubungkan titik harus masuk akal (data kontinu, biasanya waktu). Jangan pakai line chart untuk kategori.
- Satu visual = satu pesan. Jika butuh dua pesan, buat dua visual.

---

## Langkah 2 — Identifikasi dan buang clutter

Clutter = elemen yang memakan ruang tapi tidak menambah pemahaman. Setiap elemen menambah beban kognitif audiens.

Hapus secara default:
- Border chart, latar berwarna/bergradasi, bayangan, efek 3D.
- Gridline (atau buat sangat tipis dan abu-abu muda jika benar-benar perlu).
- Sumbu yang redundan jika nilai sudah dilabel langsung (pilih label ATAU sumbu, jangan keduanya).
- Legend terpisah → ganti dengan label langsung di ujung garis/batang.
- Desimal dan digit berlebih → format ringkas (Rp 12,4 M; 3,2 jt; 18%).
- Label sumbu miring → ganti bar horizontal atau singkat labelnya.
- Ikon, logo, ornamen yang tidak membawa informasi.

Terapkan prinsip Gestalt:
- **Proximity**: letakkan label tepat di sebelah datanya. Kelompokkan visual yang berkaitan berdekatan.
- **Similarity**: elemen dengan warna/bentuk sama dibaca sebagai satu kelompok. Kategori yang sama = warna sama di SEMUA visual.
- **Enclosure**: pakai bayangan abu-abu halus untuk menandai periode (mis. periode krisis Q4 2008 – Q2 2010) atau mengelompokkan KPI.
- **Closure**: kotak/border pembatas chart tidak perlu. Chart tetap terbaca sebagai satu kesatuan.
- **Continuity**: garis sumbu vertikal pada bar chart bisa dihapus. Mata tetap melihat batang sejajar.
- **Connection**: hubungkan titik dengan garis hanya jika ada keteraturan yang ingin ditunjukkan.

---

## Langkah 3 — Arahkan fokus audiens

Otak memproses visual dalam 3 tahap: iconic memory (sepersekian detik, menangkap atribut preattentive), short-term memory (hanya ±4 potong informasi sekaligus), lalu long-term memory (yang ingin kita capai lewat cerita).

Konsekuensi:
- Maksimal ±4 hal yang harus dicerna per visual. Maksimal 5–6 visual per halaman dashboard.
- Gunakan **atribut preattentive** untuk menandai yang penting: warna, ukuran, intensitas, tebal huruf, posisi, enclosure.
- **Highlight paling banyak ±10% dari keseluruhan desain.** Jika semuanya disorot, tidak ada yang tersorot.

Aturan warna (strategi "abu-abu dulu"):
1. Semua data mulai dari abu-abu netral.
2. Beri SATU warna aksen pada hal yang dibahas judul (mis. satu garis kategori, satu batang cabang).
3. Untuk baik vs buruk: **biru = positif, oranye = negatif**. JANGAN pakai merah-hijau berdampingan (±8% laki-laki buta warna).
4. Warna punya arti yang konsisten di seluruh dashboard. Warna yang sama tidak boleh berarti hal berbeda di halaman lain.
5. Maksimal 1 aksen + 1 warna kontras per visual; palet kategori hanya jika kategorinya memang beda jenis.

Aturan teks sebagai alat fokus:
- **Judul = temuan, bukan topik.** Salah: "Penjualan per Bulan". Benar: "Penjualan turun 16% selama krisis dan baru pulih akhir 2010".
- Warnai kata kunci di judul dengan warna yang sama dengan data yang disorot (judul sekaligus berfungsi sebagai legend).
- Tambahkan anotasi singkat langsung di grafik pada titik penting (puncak Lebaran, titik terendah krisis, kenaikan harga BBM).

Posisi:
- Mata membaca pola Z: kiri atas → kanan atas → kiri bawah → kanan bawah.
- Kiri atas = informasi paling penting (Big Idea + KPI utama). Detail dan filter di bawah atau di samping kanan.

---

## Langkah 4 — Berpikir seperti desainer

**Affordance** (jelas cara pakainya):
- Hierarki visual: judul halaman > judul visual > label > catatan sumber, dibedakan lewat ukuran dan tebal.
- Elemen interaktif (filter, slicer, tombol) harus terlihat bisa diklik dan dikelompokkan di satu area.
- Jika ada interaksi (drill-down, tooltip, cross-filter), beri petunjuk singkat.

**Accessibility** (bisa dipakai orang dengan kemampuan teknis beragam):
- Terbaca: ukuran font minimum 11–12 px untuk label, 14+ untuk teks isi, kontras teks memenuhi WCAG AA (≥ 4.5:1).
- Bersih, bahasa sederhana: "Omzet" bukan "SUM(subtotal)"; jelaskan singkatan sekali.
- Hilangkan kompleksitas yang tidak perlu: tidak terlalu sederhana sampai kehilangan makna, tidak terlalu rumit.
- Sertakan alt text pada visual (Power BI: Alt text; HTML: `aria-label` / `<title>`).

**Aesthetics** (desain yang enak dilihat dianggap lebih mudah dipakai):
- Warna dipakai secara cerdas dan hemat (lihat Langkah 3).
- Rata (alignment) pada grid yang konsisten; tepi visual sejajar.
- Manfaatkan white space; jangan memenuhi setiap piksel.
- Konsisten: satu jenis font (maks. 2 bobot), satu palet, format angka seragam, jarak antar elemen seragam.

**Acceptance** (diterima audiens):
- Jelaskan manfaat desain baru dibanding versi lama.
- Jika memungkinkan, tunjukkan perbandingan sebelum-sesudah atau tawarkan 2 alternatif layout, lalu minta masukan user.

---

## Langkah 5 — Susun narasi

Data storytelling = data + visual + narasi. Audiens jauh lebih mudah mengingat cerita daripada statistik lepas.

Gunakan **narrative arc**:
- **Awal**: perkenalkan konteks dan alasan audiens perlu peduli (mis. KPI utama dan gambaran 5 tahun).
- **Tengah**: konflik dan bukti (mis. krisis 2009, kategori yang turun, ketergantungan pada musim Lebaran). Tunjukkan apa yang terjadi jika tidak ada tindakan.
- **Akhir**: resolusi dan *call to action* yang eksplisit (rekomendasi).

Pilih alur:
- **Kronologis**: masalah → data → analisis → temuan → rekomendasi. Cocok untuk audiens analitis.
- **Lead with the ending**: rekomendasi dulu → bukti 1 → bukti 2. Cocok untuk eksekutif yang sibuk. DEFAULT untuk dashboard eksekutif.

Sesuaikan dengan medium:
- **Dashboard/laporan dibaca sendiri**: narasi tertulis harus ada di halaman (judul temuan, teks ringkas, anotasi) karena tidak ada presenter yang menjelaskan "so what".
- **Presentasi langsung**: teks di layar minimal; presenter yang bercerita, visual memperkuat.

**Pengulangan (Bing–Bang–Bongo)**: halaman ringkasan di awal (apa yang akan dibahas), detail di tengah, rangkuman/rekomendasi di akhir.

Tulis teks singkat: kalimat < 25 kata, poin utama saja, hindari paragraf panjang di dashboard.

---

## Langkah 6 — Struktur halaman yang disarankan

Untuk dashboard multi-halaman (Power BI) atau satu halaman scroll (HTML):

1. **Ringkasan eksekutif**: Big Idea sebagai judul, 3–5 KPI card (omzet, laba, margin, jumlah struk, rata-rata belanja per struk; masing-masing dengan pembanding), 1 grafik utama (tren), 2–3 poin temuan.
2. **Halaman bukti per pertanyaan bisnis**: satu halaman per tema (tren & krisis, kategori, cabang & wilayah, musiman & hari raya, jam ramai & keranjang). Setiap halaman: judul temuan + 2–4 visual + anotasi.
3. **Rekomendasi / call to action**.
4. **Halaman eksplorasi/detail** (opsional, di akhir): tabel dan filter lengkap untuk yang ingin menggali.

---

## Implementasi: Power BI

- Buat **theme JSON** sekali: font tunggal (mis. Segoe UI), palet abu-abu + 1 aksen biru + oranye untuk negatif, ukuran teks default, tanpa border/latar/bayangan visual. Terapkan ke semua halaman.
- Matikan gridline, border, dan background visual secara default; pakai data label alih-alih sumbu bila nilainya sedikit.
- Highlight dengan **conditional formatting berbasis measure** (mis. warna aksen hanya untuk kategori/cabang terpilih atau terbesar), bukan memberi warna berbeda ke setiap batang.
- Judul dinamis berbasis measure DAX agar judul temuan ikut berubah saat filter berubah (mis. `"Omzet " & [Tahun Terpilih] & " naik " & FORMAT([YoY %], "0%")`).
- Gunakan shape/rectangle abu-abu muda sebagai enclosure periode krisis, atau constant line/error band pada line chart.
- Slicer dikumpulkan di satu panel (atas atau kiri), konsisten di semua halaman; gunakan *sync slicers*.
- Gunakan **bookmark + tombol navigasi** untuk alur cerita berurutan.
- Isi Alt text setiap visual; atur urutan tab.
- Kanvas 16:9 (1280×720), grid dan snap to grid aktif, margin seragam.

## Implementasi: HTML/CSS/JS lokal

- Data besar (jutaan baris) JANGAN dimuat ke browser. Pra-agregasi di Python (pandas/duckdb) ke JSON kecil per kebutuhan visual (per bulan, per kategori-tahun, per cabang, per jam-hari).
- Library: ECharts atau Chart.js untuk chart standar; D3 untuk slopegraph/waterfall/anotasi custom. Matikan default yang menambah clutter (legend, gridline tebal, animasi berlebihan, tooltip ramai).
- Definisikan design token di CSS variables: `--color-data` (abu-abu), `--color-accent` (biru), `--color-negative` (oranye), `--color-text`, `--color-muted`, skala spasi (4/8/16/24/32 px), skala font.
- Layout dengan CSS Grid 12 kolom, max-width ±1200 px, white space cukup antar kartu.
- Responsif: di layar sempit, visual tersusun vertikal mengikuti urutan cerita.
- Aksesibilitas: HTML semantik (`<header>`, `<main>`, `<section>`, heading berurutan), `aria-label` pada setiap chart, kontras AA, fokus keyboard terlihat pada filter.
- Sertakan sumber data dan tanggal data di footer kecil.

---

## Langkah 7 — Review sebelum menyerahkan

Jalankan checklist ini dan laporkan hasilnya ke user:

- [ ] Brief (WHO/WHAT/HOW/Big Idea) ada dan dashboard menjawab semua pertanyaan bisnis di brief.
- [ ] Setiap visual punya judul berupa temuan, dan bisa menjawab "so what?" dalam satu kalimat.
- [ ] Jenis visual sesuai hubungan data (tabel Langkah 1); tidak ada pie banyak kategori, 3D, atau bar yang tidak mulai dari nol.
- [ ] Clutter dihapus: tanpa border/latar/gridline tebal, legend diganti label langsung, angka diformat ringkas.
- [ ] Highlight ≤ ±10% elemen; data lain abu-abu; tidak ada merah-hijau berdampingan.
- [ ] Warna dan istilah konsisten di semua halaman.
- [ ] **Tes mata**: bayangkan melihat halaman sekilas. Ke mana mata pertama kali tertuju? Harus ke Big Idea/KPI utama, bukan ke elemen dekoratif. Jika tidak, perbaiki.
- [ ] Alur halaman mengikuti narrative arc dan diakhiri call to action.
- [ ] Font terbaca, kontras AA, alt text terisi.
- [ ] Angka di dashboard sudah dicek ulang terhadap data sumber (minimal total omzet per tahun).

Jika ada poin yang gagal, perbaiki dulu sebelum menyatakan selesai. Bila bisa membuat screenshot (HTML: Playwright; Power BI: export PDF/PNG), lihat hasil render dan nilai ulang dengan checklist ini.
