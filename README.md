# Latihan Subnetting

Soal subnetting IPv4 acak dengan tiga tingkat kesulitan. Setiap soal punya
pembahasan langkah demi langkah memakai metode kelipatan blok, cara cepat yang
tidak perlu menulis bilangan biner.

**Coba langsung:** https://khadiam.github.io/latihan-subnetting/

![Tampilan Latihan Subnetting](docs/screenshot.png)

## Jenis soal

| Jenis                 | Contoh soal                                   | Jawaban          |
| --------------------- | --------------------------------------------- | ---------------- |
| Network address       | 192.168.197.56/28                             | 192.168.197.48   |
| Broadcast address     | 172.17.151.183/25                             | 172.17.151.255   |
| Host pertama/terakhir | 10.231.58.199/18, host terakhir               | 10.231.63.254    |
| Jumlah host           | /26                                           | 62               |
| Prefix ke mask        | /26                                           | 255.255.255.192  |
| Mask ke prefix        | 255.248.0.0                                   | /13              |
| Satu subnet?          | 172.26.3.119 dan 172.26.3.123, /27            | ya               |

Tingkat kesulitan:

- **Mudah**: /24 sampai /30, alamat 192.168.x.x
- **Sedang**: /16 sampai /30, alamat 172.16.x.x sampai 172.31.x.x
- **Sulit**: /8 sampai /30, alamat 10.x.x.x

## Metode kelipatan blok

Contoh: network address dari `172.17.120.252/20`.

1. `/20` berarti subnet mask `255.255.240.0`.
2. Oktet yang "menarik" adalah oktet tempat mask bukan 255 dan bukan 0, yaitu
   oktet ketiga (240). Ukuran blok = 256 − 240 = **16**.
3. Kelipatan 16 di oktet ketiga: 0, 16, ..., 112, 128. Nilai IP di oktet itu 120,
   jadi masuk blok yang mulai di **112**.
4. Network address: `172.17.112.0` (oktet setelahnya jadi 0).
5. Broadcast address: kelipatan berikutnya (128) dikurangi 1, oktet setelahnya 255,
   jadi `172.17.127.255`.

Host pertama = network + 1, host terakhir = broadcast − 1, dan jumlah host
= 2^(32 − prefix) − 2.

Kodenya ada di [`src/lib/questions.js`](src/lib/questions.js).

## Fitur lain

- Pilih tingkat dan jenis soal.
- Skor, akurasi, dan jawaban benar beruntun tersimpan di browser.
- Tabel bantu prefix, subnet mask, ukuran blok, dan jumlah host untuk /16 sampai /30.
- Bisa dipakai sepenuhnya dengan keyboard: ketik jawaban, Enter untuk memeriksa,
  Enter lagi untuk soal berikutnya.

## Menjalankan

```bash
npm install
npm run dev     # http://localhost:5173/latihan-subnetting/
npm test        # memeriksa ribuan soal acak: jawaban, rentang prefix, dan pembahasan
npm run build
```

Setiap push ke `main` menjalankan test, build, lalu menerbitkan hasilnya ke
GitHub Pages lewat [`.github/workflows/pages.yml`](.github/workflows/pages.yml).

## Teknologi

React 19, Vite, Tailwind CSS, Vitest. Font: Source Serif 4 dan Kalam (untuk koreksi tinta merah).
