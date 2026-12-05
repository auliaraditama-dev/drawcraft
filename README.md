# DrawCraft

DrawCraft adalah editor diagram berbasis SVG dan generator ERD yang berjalan langsung di browser.

## Menjalankan

Buka `index.html` melalui browser modern. Tidak diperlukan proses build atau server backend. Google Fonts dan Lucide dimuat melalui CDN, sehingga koneksi internet diperlukan untuk font dan ikon.

## Struktur Proyek

```text
drawcraft/
├── index.html
├── README.md
├── FIXES.md
└── assets/
    ├── css/
    │   └── style.css
    └── js/
        └── app.js
```

- `index.html` berisi struktur antarmuka.
- `assets/css/style.css` berisi tema, komponen, layout, dan aturan responsif.
- `assets/js/app.js` berisi state editor, pustaka bentuk, rendering SVG, interaksi kanvas, halaman, inspector, scratchpad, parser database, serta fungsi impor dan ekspor.

## Fitur

- Kanvas SVG dengan zoom, pan, dot grid, snap grid, smart guides, selection, multi-selection, resize, dan inline text editing. Gunakan alat Teks lalu klik kanvas untuk langsung mengetik; klik ganda objek atau tekan `F2` untuk mengedit teks/mengganti nama objek terpilih.
- Pustaka bentuk flowchart, UML, jaringan, bentuk umum, tabel ERD, dan scratchpad.
- Konektor ortogonal, lurus, dan melengkung dengan panah satu arah, dua arah, tanpa panah, serta notasi ERD.
- Inspector untuk gaya, teks, susunan, kolom ERD, dan referensi foreign key.
- Lima template: Flowchart Login, Microservices, Mind Map Produk, Bagan Organisasi, dan ERD E-Commerce.
- Multi-page, Undo/Redo, Copy/Paste, Duplicate, context menu, shortcut keyboard, tema gelap/terang, dan penyimpanan lokal.
- Generator ERD dari SQL DDL dan DBML dengan preset E-Commerce, Akademik, POS, dan SaaS.
- Ekspor PNG resolusi 2x, SVG, JSON, dan SQL DDL.

## Format Database

Parser mengenali pola umum `CREATE TABLE` SQL dan definisi `Table`/`Ref` DBML. Dukungan mencakup tipe data berparameter, `DECIMAL(10, 2)`, enum, nama tabel dengan schema, opsi akhir tabel MySQL seperti `ENGINE=InnoDB`, primary key composite, foreign key kolom dan table-level, relasi self-reference, serta unique constraint composite.

Ekspor SQL DDL menggunakan identifier ber-backtick dan ditujukan untuk DDL bergaya MySQL. Parser diagram bukan validator lengkap seluruh dialek SQL. Klausa vendor-spesifik atau constraint yang tidak direpresentasikan oleh model diagram, seperti sebagian ekspresi `CHECK` dan ekspresi `DEFAULT` kompleks, tidak dijamin dipertahankan.

## Penyimpanan dan Impor

Proyek disimpan di `localStorage` browser. Gunakan ekspor JSON secara berkala untuk membuat cadangan atau memindahkan proyek ke browser/perangkat lain.

Impor JSON memvalidasi struktur sebelum memuat data. Batas yang sama juga diterapkan saat menambah halaman, bentuk, konektor, kolom, serta saat membuat ERD dari SQL/DBML:

- Maksimal ukuran file 10 MB.
- Maksimal 100 halaman.
- Maksimal 2.000 bentuk/tabel per halaman.
- Maksimal 5.000 konektor per halaman.
- Maksimal 500 kolom per tabel.

Data teks proyek dipertahankan sebagai teks dan di-escape saat dirender ke SVG/HTML. ID, tipe bentuk, warna, font, ukuran, schema, dan referensi konektor dinormalisasi saat impor. Jika proyek lokal tidak dapat dinormalisasi, aplikasi mencoba menyimpan salinan pemulihan terpisah sebelum membuat workspace baru.

## Shortcut Utama

- `V`: alat pilih.
- `H`: alat geser.
- `T`: tambah teks.
- `C`: alat konektor.
- `Ctrl/Cmd + Z`: Undo.
- `Ctrl/Cmd + Y`: Redo.
- `Ctrl/Cmd + D`: Duplicate.
- `Ctrl/Cmd + C`: Copy.
- `Ctrl/Cmd + V`: Paste.
- `Ctrl/Cmd + A`: pilih semua.
- `Delete`: hapus pilihan.
- `F2`: edit teks atau ganti nama objek yang dipilih.
- Klik ganda objek: edit teks atau ganti nama objek ERD.
- `Space` sambil drag: geser kanvas.

## Dependensi Eksternal

- Plus Jakarta Sans, JetBrains Mono, dan Architects Daughter melalui Google Fonts.
- Lucide Icons `0.468.0` melalui unpkg CDN.
