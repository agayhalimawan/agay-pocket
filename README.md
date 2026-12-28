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
| Player Spotify di Side A | `SPOTIFY_TRACK_ID` (kode setelah `/track/`) |
| Inside joke di radio | `DESK.radio.note` |
| Janji di kartu gosok | `DESK.foil.note` |
| Voucher | `BOX.cards` → `voucher`, `terms` |
| Surat rahasia (bintang 5×) | `LETTER.body` |

**Cek ejaan artis.** Tertulis "The Nantions" sesuai permintaan. Grup soul yang punya lagu *What More Can I Say* setahuku bernama **The Notations**; kalau itu maksudnya, ganti `FAVORITE_SONG_ARTIST`.

**Link Blend berubah?** Ganti `SPOTIFY_BLEND_URL`, lalu buat ulang QR-nya: `pip install segno` dan `python3 tools/extract_assets.py --qr`. Mengganti link saja tidak mengubah gambar QR.

## Ganti foto

Timpa file di `assets/characters/` atau `assets/stickers/` dengan nama yang sama (latar transparan). Kalau ekstensinya beda, sesuaikan path di `js/asset-manifest.js`. Gambar yang tidak ada di manifest otomatis diganti ilustrasi vektor.

Untuk memotong ulang dari foto asli, lihat `assets/raw/README.txt`.

## Pakai MP3 sendiri (opsional)

Lihat `assets/audio/README.txt`. Tanpa MP3, turntable memutar melodi orisinal buatan app.

## Catatan

- iPhone: kalau tidak ada suara, cek saklar silent di samping HP.
- Progres Mica (kartu, catatan, tema) tersimpan di browser HP-nya sendiri. Ganti HP atau hapus data browser berarti mulai dari awal.
