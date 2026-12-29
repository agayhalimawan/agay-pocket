# AGAY × MICA · Pocket Atelier (NO. 27 / 4)

Kado digital untuk Mica. HTML, CSS dan JavaScript biasa: tidak ada build, tidak ada install.

## Online-kan

**GitHub Pages:** merge ke `main` → **Settings → Pages** → *Deploy from a branch* → `main` / `(root)` → Save. Link muncul dalam 1–2 menit.

**Netlify Drop:** download repo sebagai ZIP, ekstrak, tarik foldernya ke app.netlify.com/drop.

> **Soal privasi.** `noindex` cuma meminta mesin pencari untuk tidak menampilkan halaman ini. Siapa pun yang punya link tetap bisa membukanya, dan nomor WhatsApp kamu terbaca di `js/config.js`. Kalau repo-nya publik, kodenya juga publik.

## Ganti kata-kata: `js/config.js`

Semua teks, link dan saklar ada di satu file ini.

| Mau ganti | Cari |
| --- | --- |
| Nama, nomor WA (awali `62`, angka saja) | `MY_NAME`, `HER_NAME`, `WHATSAPP_NUMBER` |
| Lagu | `FAVORITE_SONG_TITLE`, `FAVORITE_SONG_ARTIST`, `FAVORITE_SONG_SPOTIFY_URL` |
| Video YouTube di Side A | `YOUTUBE_VIDEO_ID` (11 karakter setelah `v=`) |
| Tombol WhatsApp, atau mode salin saja | `DIRECT_WHATSAPP_ENABLED` (`true` / `false`) |
| Sertifikat pembuka | `PARCEL.certificate` |
| Player Spotify tambahan di Side A | `SPOTIFY_TRACK_ID` (kode setelah `/track/`) |
| Inside joke di radio | `DESK.radio.note` |
| Janji di kartu gosok | `DESK.foil.note` |
| Voucher | `BOX.cards` → `voucher`, `terms` |
| Surat rahasia (bintang 5×) | `LETTER.body` |

**Link Blend berubah?** Ganti `SPOTIFY_BLEND_URL`, lalu buat ulang QR-nya: `pip install segno` dan `python3 tools/extract_assets.py --qr`. Mengganti link saja tidak mengubah gambar QR.

## Ganti foto

Timpa file di `assets/characters/` atau `assets/stickers/` dengan nama yang sama (latar transparan). Kalau ekstensinya beda, sesuaikan path di `js/asset-manifest.js`. Gambar yang tidak ada di manifest otomatis diganti ilustrasi vektor.

Untuk memotong ulang dari foto asli, lihat `assets/raw/README.txt`.

## Mode laptop

Di layar 900px ke atas, app terbuka sebagai meja lebar: beruang, koleksi, tema, dan lagu di kiri, modul di kanan. Tombol **DESK WIDE / POCKET VIEW** di kanan atas mengganti tampilan dan pilihannya diingat. Default dan teksnya ada di `ATELIER` di `js/config.js`.

Keyboard: `1`–`6` buka modul, `0` atau `H` ke Home, `T` ganti tema, `M` suara (bukan suara video YouTube), `Esc` tutup jendela. Di BLIND.BOX: panah menggerakkan capit, `Space` atau `Enter` menjatuhkannya.

## Musik

Side A memutar video YouTube lewat player resminya. Player harus tetap terlihat, jadi lagunya otomatis pause saat sleeve dibalik atau pindah halaman. Kalau YouTube tidak bisa dimuat, muncul tombol melodi ambient buatan app.

Mau ambience-nya memakai MP3 sendiri? Lihat `assets/audio/README.txt`.

## Efek suara

Semua efek suara dibuat sendiri dengan physical modeling (kayu, kuningan, kertas, porselen), jadi tidak ada yang perlu dicari atau dilisensi. Hasilnya ada di `assets/sfx/`. Tombol speaker membuka tiga pilihan: `ATELIER FULL`, `SOFT NIGHT` dan `MUTED`. Pilihan terakhir diingat; pilihan awalnya `SOUND_DEFAULT_MODE`.

- Buat ulang semua suara: `pip install numpy scipy`, pasang `ffmpeg`, lalu `python3 tools/make_sfx.py`. Cek saja tanpa membuat ulang: tambahkan `--check`.
- Ganti satu suara: timpa filenya, atau ubah path di `SFX_OVERRIDES` (paling bawah `js/config.js`). Hanya path lokal `./` yang dibaca.
- File hilang atau gagal dimuat? Versi synth bawaan otomatis dipakai.

## Gerakan

`MOTION_INTENSITY: "soft"` di `js/config.js` mengecilkan kemiringan kartu dan jumlah partikel. Kalau HP-nya memakai "Reduce Motion", semua gerakan jadi fade tenang dan semua fitur tetap jalan.

## Reset data tes

- **Satu perangkat:** buka link dengan `?reset=1` di belakangnya. Jangan kirim link itu ke Mica.
- **Semua perangkat:** ganti nilai `STATE_EPOCH` di `js/config.js`. **Jangan diubah lagi setelah link dikirim ke Mica**, karena progresnya ikut terhapus.
- Sebelum menghapus, simpanan terakhir disalin ke `localStorage` dengan nama `agay-mica-pocket:backup` di browser itu.

## Catatan

- iPhone: kalau tidak ada suara, cek saklar silent di samping HP.
- Progres Mica (kartu, stempel voucher, catatan, tema) tersimpan di browser HP-nya sendiri. Ganti HP atau hapus data browser berarti mulai dari awal.
