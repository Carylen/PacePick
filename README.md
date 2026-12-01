# Pacepick

Pembanding harga sepatu lari: quiz personalisasi → rekomendasi → detail produk dengan perbandingan harga antar toko.

Status: **rebuild dari mockup.** Belum ada kode aplikasi.

## Mulai dari mana

| Mau apa | Lihat |
| --- | --- |
| Paham produk & alur layar | `docs/PRD.md` |
| Kontrak API & auth | `docs/API_CONTRACT.md` |
| Aturan agent di repo ini | `AGENTS.md` |
| Referensi visual asli | `assets-reference/` |
| Mockup yang dijalankan | `legacy-mockup/` |

## Menjalankan mockup lama

Mockup asli bersifat statis dan butuh server, bukan `file://`.

```bash
cd legacy-mockup
python -m http.server 8731
```

Lalu buka `http://127.0.0.1:8731/Main.dc.html`.
