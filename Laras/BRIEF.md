# BRIEF LARAS (baca file ini di setiap tahap)

TUJUAN: prototipe tugas Design Thinking. Satu website, HTML/CSS/JavaScript
biasa. Tanpa framework, login, database, atau AI sungguhan. Data disimpan
di localStorage. Bahasa Indonesia, santai, suportif; tanpa kata "Awas"
atau "Darurat".

ATURAN KERJA UNTUK AGEN
- Kerjakan HANYA tahap yang diminta. Jangan menambah fitur di luar brief.
- Buat rencana dulu dan tunggu persetujuan sebelum menulis kode.
- Ubah hanya file yang perlu; jangan menulis ulang file utuh tanpa alasan.
- Setelah selesai, buka hasilnya di browser dan beri tangkapan layar.
- Warna, durasi, dan kapasitas koin disimpan sebagai variabel (token) di
  satu tempat, supaya mudah diganti.

PERANGKAT: laptop dulu. Di layar ponsel: panel kiri jadi laci yang dibuka
tombol, seret diganti "ketuk kegiatan, lalu ketuk sel jadwal", dan label
tab dipendekkan (Papan, Koin, Tiket, Scan).

## TATA LETAK (terinspirasi Structured: tiru pola, bukan ikon/logo/warna)
- Latar luar hitam, panel abu-abu gelap membulat.
- Atas: "Laras" di kiri, bulan-tahun di tengah, di kanan 4 tab berbentuk
  pil: Daily Activity Board | Koin Energi | Tiketing | Scan Foto.
  Tanpa ikon centang dan roda gigi.
- Kiri: kolom "Tambah kegiatan baru...", pilihan durasi (15 mnt, 30 mnt,
  1 jam, 2 jam), lalu daftar kotak kegiatan (ikon, durasi, nama, koin).
  Di bawahnya 10 ikon koin dalam satu baris dan teks "7/10".
- Tengah: papan gaya Daily Active Board: kolom jam 05.00-22.00 (gulir
  vertikal) dan 7 kolom hari Senin-Minggu. Header hari berbentuk chip
  seperti Structured (nama, tanggal, hari ini ditandai) dengan "x/10"
  koin kecil di bawah chip.
- Keadaan kosong: "Tambah kegiatan atau foto jadwalmu."
- Beri jarak (gutter) di tepi layar agar latar angkasa tetap terlihat.

## PAPAN & DRAG AND DROP
- Kegiatan baru muncul sebagai kotak di panel kiri.
- Seret kotak ke sel hari+jam: terbentuk blok, tinggi sebanding durasi
  (1 jam = 1 baris), menempel tiap 30 menit.
- Blok bisa dipindah. Tidak boleh tumpang tindih: kembali ke posisi awal
  dengan pesan ramah. Ketuk blok -> pilihan Hapus.

## KLASIFIKASI OTOMATIS (aturan kata kunci, label "Saran otomatis (demo)")
Daftar kata kunci di data-aturan.js -> kategori + beban + alasan singkat
("Belajar butuh fokus, jadi 2 koin/jam"). Pengguna boleh mengubah hasil.
Kategori: Belajar, Tugas, Istirahat, Organisasi, Lainnya.
Beban: ringan, sedang, berat.

## KOIN ENERGI (satu variabel KAPASITAS = 10 per hari)
- Biaya = durasi jam x tarif: ringan 0, sedang 1, berat 2.
- Istirahat memulihkan 1 koin/jam (usulan tim, ubah di satu variabel).
- TANPA utang koin. Jika melebihi kapasitas, blok tetap masuk; tampilkan
  "Hari ini cukup padat. Mau geser satu kegiatan?" (bukan merah/alarm).
- Panel kiri menampilkan koin untuk hari yang dipilih; chip hari
  menampilkan ringkasannya.

## SCAN FOTO (alur penuh, simulasi)
Tab Scan Foto: unggah foto -> animasi "membaca tulisanmu" +-2 detik ->
blok dari data-jadwal.js muncul di papan hari terpilih -> pindah ke tab
papan. Label "Mode demo: hasil contoh". Apa pun fotonya, hasilnya sama.

## TIKETING (dangkal)
Satu layar contoh. Kolom: nama, target mikro (satu tindakan spesifik),
durasi 20 menit, saksi (teman), status "Terselesaikan" baru bisa
dicentang setelah tombol "Tanda tangan saksi" ditekan.
Tanpa hukuman, tanpa pomodoro.

## GAYA & PALET (sudah dicek kontrasnya, semua >= 4,5:1 di atas panel)
- Luar #070A18, panel #1B1F2E, kartu #151B3A, teks #EAF0FF,
  teks redup #9AA6C7.
- Koin emas #F5C451 (HANYA untuk koin).
- Kategori (makna fungsi, bukan hiasan): Belajar #5B8DEF, Tugas #A78BFA,
  Istirahat #4FD1B5, Organisasi #F472B6, Lainnya #94A3B8.
  Setiap kategori punya ikon dan label teks, bukan hanya warna.
- Warna hiasan latar (planet jingga-bara, kabut biru-ungu, bintang
  #CFE0FF, kilau #FFE9B0) dipakai HANYA di latar luar. Jangan memakainya
  di dalam panel, supaya tidak tertukar dengan warna kategori atau koin.
- Ornamen TIDAK boleh berada di belakang tab, teks, atau tombol.
  Panel abu-abu tetap polos.

## ANIMASI (loop, pelan, tenang)
ACUAN GERAK: referensi/forest-animasi.png (halaman web Forest: kilau
empat sudut berkedip bergantian, cahaya miring bergeser pelan, objek
utama naik-turun sedikit).
ACUAN KODE: referensi/animasi-referensi.html adalah demo yang sudah diuji.
SALIN nilai token, keyframes, dan struktur dari file itu. Jangan mengubah
warna atau durasi kecuali diminta.

Latar (loop terus-menerus):
- Kabut biru-ungu bergeser sangat pelan (40 detik, bolak-balik).
- Cahaya miring dari kanan atas berayun (16 dan 22 detik).
- Bintang kecil dua lapis bergulir mulus (110 dan 180 detik).
- 7 kilau empat sudut berkedip bergantian (4,2 detik, jeda berbeda).
- Planet besar melayang naik-turun (9 detik), cincin miring, bulan
  mengorbit (28 detik). Letak: pojok kanan bawah, di dalam gutter.
- Planet kecil biru di pojok kiri atas (12 detik).
- Satu meteor tipis tiap 16 detik.
Aturan teknis: hanya animasi transform dan opacity (ringan), tanpa
video atau gambar berat, jeda saat tab browser tersembunyi, dan matikan
gerak jika prefers-reduced-motion.

Efek tombol dan interaksi (sekali putar, 140-450 ms, bukan loop):
- Tekan tombol: mengecil 0,96 + riak dari titik sentuh.
- Hover: kilau tipis di tepi. Fokus keyboard: garis tepi #FFE9B0.
- Pindah tab: penanda pil emas bergeser (260 ms).
- Koin dipakai atau pulih: koin memantul (420 ms), lalu meredup.
- Kegiatan dijatuhkan ke papan: blok mendarat halus (320 ms).
- Aksi berhasil ("Simpan ke jadwalku"): 7 percikan kecil sekali.
- Scan: garis pindai menyapu foto selama +-2 detik, lalu blok jadwal
  muncul satu per satu (jeda 80 ms).
Jangan menambah efek lain.

## DATA CONTOH (data-jadwal.js), mulai | kegiatan | kategori | beban
05.00 Bangun, sholat, olahraga lari | Lainnya | ringan
06.00 Pulang, makan, beres-beres rumah | Istirahat | ringan
07.15 Nganter orang tua kerja | Lainnya | ringan
07.45 Olahraga lagi | Lainnya | ringan
08.30 Mandi | Istirahat | ringan
09.00 Belajar materi minggu kemarin | Belajar | sedang
11.00 Belajar materi sebelum kelas | Belajar | berat
12.15 Siap-siap berangkat kelas | Lainnya | ringan
13.00 Berangkat kelas | Belajar | sedang
16.00 Pulang kelas, jemput orang tua kerja | Lainnya | ringan
17.00 [ISI SETELAH DICEK] | Lainnya | ringan
17.30 Masak | Lainnya | ringan
19.00 Makan | Istirahat | ringan
20.00 Main game | Istirahat | ringan
(selesai = mulai item berikutnya; item terakhir 1 jam)

## TAHAP
1 Kerangka + latar angkasa beranimasi (papan statis, tab, panel kiri)
2 Tambah kegiatan, drag and drop, blok mengikuti durasi, efek mendarat
3 Aturan kata kunci + koin, efek koin
4 Scan Foto, garis pindai
5 Tab Koin Energi dan Tiketing
6 Poles: efek tombol di semua komponen, uji ponsel, uji reduced-motion,
  cek performa (tidak patah-patah di laptop biasa)
