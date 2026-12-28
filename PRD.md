# PRD: AGAY × MICA Pocket Atelier (NO. 27 / 4)

**Versi** 2.0, Artisan Edition · **Dari** Agay · **Untuk** Mica · **Target** GitHub Pages dan Netlify Drop

## Visi
Kado interaktif kelas kolektor: perpaduan vintage café scrapbook, artisan vinyl pocket book dan blind-box showcase. Luxury, calm, cute, cool; never cheap. Tanpa neon, bayangan keras, animasi memantul berlebihan, atau banjir emoji.

## Tema
| Tema | Shell | Paper | Aksen | Brass | Tinta |
| --- | --- | --- | --- | --- | --- |
| Oat Latte (default) | `#EFE5D8` | `#FAF6F0` | `#DE8336` | `#C5A059` | `#33241D` |
| Campfire Night | `#241C18` | `#312620` | `#EDA152` | `#D6B472` | `#F4EADC` |
| Matcha Atelier | `#DDE2D6` | `#F6F7F2` | `#AD794E` | `#BFA05E` | `#293026` |

Serif editorial untuk judul, sans humanis untuk isi, monospace untuk label katalog. Semua font sistem. Kontras teks minimal 4.5:1.

## Modul
0. **Parcel**: geser pita atau tap bintang; sekaligus membuka izin audio iOS. Disusul Collector's Certificate.
1. **CORNER.BEAR**: jendela kafe mengikuti jam HP, usap kepala (+6), sajian, enam properti. Affection 100% membuka Secret Polaroid.
2. **BLIND.BOX**: mesin capit `requestAnimationFrame` (dt ≤ 0.05 s), berhasil dalam 1–2 drop. Enam kartu foil yang bisa dibalik ke Voucher Pass dan distempel, Archive Shelf, dan NO. 07.
3. **CAFE.RECEIPT**: empat pilihan, struk bergerigi, PNG 3× via canvas, lampirkan ke diary.
4. **SECRET.DESK**: radio (102.7 FM), kartu gosok (≥ 45%), torch meter dan KEEP OUT.
5. **VINYL.BLEND**: Side A turntable yang mengikuti player YouTube (*What More Can I Say*, The Notations) dengan cadangan synth; Side B QR Spotify Blend asli, salin link, simpan tiket.
6. **DIARY.LOG**: lima mood, catatan, lampiran, arsip lokal, kirim ke WhatsApp.
7. **Easter egg**: bintang flanel 5× membuka NO. 07 Golden Hibiscus dan surat tersegel.

## Aset
Potongan lossless tanpa resize dan tanpa JPEG; latar dihapus dengan flood fill dari tepi; watermark tidak ikut. Hanya file yang ada masuk manifest.

## Kriteria lulus
Sintaks JS bersih · nol path absolut · nol 404 · QR cocok byte-for-byte dengan config · tanpa horizontal scroll di 390×844 dan 360×800 pada tiga tema · input user hanya lewat `textContent`, storage dan audio dibungkus `try/catch`.
