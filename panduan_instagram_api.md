# Panduan Setup Instagram API untuk Autopost checkurfacts.

## Persyaratan

Untuk bisa benar-benar memposting konten ke Instagram dari aplikasi checkurfacts, kamu membutuhkan:

1. **Akun Instagram Business** atau **Creator**
2. **Facebook Page** yang terhubung ke akun Instagram tersebut
3. **Facebook Developer App** dengan permissions yang tepat
4. **Long-Lived Access Token**

---

## Langkah 1: Konversi Akun Instagram ke Business/Creator

1. Buka **Instagram App** di HP.
2. Pergi ke **Settings > Account > Switch to Professional Account**.
3. Pilih **Business** atau **Creator**.
4. Ikuti langkah-langkah hingga selesai.

> [!TIP]
> Pilih **Creator** jika akun ini untuk personal brand. Pilih **Business** jika untuk organisasi/brand checkurfacts.

---

## Langkah 2: Buat Facebook Page dan Hubungkan ke Instagram

1. Buka [Facebook](https://www.facebook.com) di browser.
2. Klik menu → **Pages** → **Create New Page**.
3. Beri nama page (misalnya: "checkurfacts").
4. Setelah page dibuat, pergi ke **Page Settings > Instagram**.
5. Klik **Connect Account** dan login ke akun Instagram Business kamu.

---

## Langkah 3: Buat Facebook Developer App

1. Buka [Facebook for Developers](https://developers.facebook.com/).
2. Klik **My Apps** → **Create App**.
3. Pilih tipe app **Business** atau **None** (untuk testing).
4. Beri nama app (misalnya: "checkurfacts autopost").
5. Setelah app dibuat, pergi ke **App Dashboard**.

### Tambahkan Products:
1. Di sidebar, klik **Add Product**.
2. Cari dan tambahkan **Instagram Graph API**.
3. Cari dan tambahkan **Facebook Login for Business** (opsional, untuk OAuth flow).

### Set Permissions:
1. Pergi ke **App Review > Permissions and Features**.
2. Request permissions berikut:
   - `instagram_basic`
   - `instagram_content_publish`
   - `pages_read_engagement`
   - `pages_show_list`

> [!IMPORTANT]
> Untuk **testing/development**, kamu bisa langsung menggunakan permissions ini tanpa perlu App Review. Tapi untuk **production** (app dipublish), kamu harus submit App Review ke Facebook.

---

## Langkah 4: Generate Access Token

### Cara Cepat (untuk Development):

1. Buka [Graph API Explorer](https://developers.facebook.com/tools/explorer/).
2. Di bagian atas, pilih **App** kamu (yang baru dibuat).
3. Klik **Generate Access Token**.
4. Centang permissions: `instagram_basic`, `instagram_content_publish`, `pages_read_engagement`, `pages_show_list`.
5. Klik **Generate Access Token** dan login.
6. Copy token yang dihasilkan.

### Extend Token (Jadi Long-Lived ~ 60 hari):

1. Buka [Access Token Debugger](https://developers.facebook.com/tools/debug/accesstoken/).
2. Paste token kamu dan klik **Debug**.
3. Klik **Extend Access Token** di bagian bawah.
4. Copy token baru yang dihasilkan (berlaku ~60 hari).

> [!WARNING]
> Token ini akan expired setelah ~60 hari. Kamu perlu meng-generate ulang secara berkala. Untuk solusi permanen, implementasikan OAuth flow di aplikasi.

---

## Langkah 5: Dapatkan Instagram Account ID

1. Di [Graph API Explorer](https://developers.facebook.com/tools/explorer/), masukkan query:
   ```
   me/accounts
   ```
2. Klik **Submit**. Ini akan menampilkan daftar Facebook Pages kamu.
3. Catat **Page ID** dari page yang terhubung ke Instagram.
4. Lalu query:
   ```
   {PAGE_ID}?fields=instagram_business_account
   ```
5. Hasilnya akan menampilkan `instagram_business_account.id`. Itulah **Instagram Account ID** kamu.

---

## Langkah 6: Konfigurasi di checkurfacts

Buka file `.env` di project checkurfacts dan isi:

```env
INSTAGRAM_ACCESS_TOKEN=paste_token_kamu_di_sini
INSTAGRAM_ACCOUNT_ID=paste_ig_account_id_di_sini
```

Lalu restart server:
```bash
npm run dev
```

Sekarang tombol **"Post to Instagram Now"** dan **Autopost Scheduler** akan benar-benar memposting ke Instagram! 🎉

---

## Troubleshooting

| Masalah | Solusi |
|---------|--------|
| `OAuthException: Invalid access token` | Token sudah expired. Generate ulang di Graph API Explorer. |
| `Unsupported post request` | Pastikan permissions `instagram_content_publish` sudah di-approve. |
| `Instagram account is not linked` | Hubungkan kembali Instagram di Facebook Page Settings. |
| `The image could not be downloaded` | Pastikan URL gambar bisa diakses secara publik (bukan localhost). |

> [!NOTE]
> Untuk **deployment production** (agar Instagram bisa menerima gambar), kamu perlu hosting server checkurfacts di domain publik (misalnya menggunakan Railway, Render, atau VPS). Instagram Graph API membutuhkan URL gambar yang bisa diakses dari internet.
