# IF133 Inventory - Milestone Integrasi Full-Stack

Aplikasi manajemen inventori produk dengan **Angular** sebagai frontend, **ASP.NET Core Web API** sebagai backend, **SQLite** sebagai database, dan **JWT** untuk authentication dan authorization.

Dibuat untuk **Tugas 5 - Presentasi Milestone Integrasi Full-Stack**, mata kuliah Pemrograman .NET (IF133), Informatika, Institut Teknologi Tangerang Selatan, Semester Gasal 2026/2027.

![.NET](https://img.shields.io/badge/.NET-10.0-512BD4?logo=dotnet&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?logo=jsonwebtokens&logoColor=white)

## Identitas Kelompok

| | |
|---|---|
| **Kelompok** | Kelompok 7 |
| **Kelas** | Reguler |
| **Dosen Pengampu** | Taufik Iqbal Ramdhani, S.Kom., M.Sc. |

| Anggota | NIM | Tanggung jawab | Bukti commit/PR | Bagian demo |
|---|---|---|---|---|
| Nur Rizqi Tegar Wibawa | 1003240021 | Backend (API, EF Core, JWT, CORS), frontend Angular, dokumentasi, dan repository | Seluruh commit pada repository ini (`api/`, `client/`, `docs/`) | Arsitektur, data model, API contract, frontend, authentication, dan live demo |
| Hammam Abdul Muqsith | 1003240042 | Pengujian (skenario uji dan verifikasi hasil) | Belum ada commit; kontribusi berupa pengujian manual | Testing dan skenario gagal |


## 1. Project Overview

**Tujuan:** menyediakan aplikasi sederhana untuk mengelola data produk pada inventori toko.

**Pengguna utama:**

- **Pengunjung (belum login):** melihat daftar produk.
- **User:** login, menambah, dan mengubah produk.
- **Admin:** semua hak User, ditambah menghapus produk.

**Fitur pada milestone ini:**

- Daftar produk dari database (publik)
- Login dengan token JWT dan logout
- Tambah dan ubah produk (harus login)
- Halaman detail produk dan form reactive dengan validasi per field
- Pesan sukses (tambah, ubah, hapus) serta state loading, kosong, dan error
- Hapus produk (hanya Admin)
- Validasi input di frontend dan backend
- Penanganan error yang konsisten (ProblemDetails) tanpa membocorkan detail internal
- Route guard pada halaman yang dilindungi

## 2. Architecture

```mermaid
flowchart LR
    U[Browser] --> A[Angular Client - port 4200]
    A -->|HTTP JSON dan Bearer JWT| B[ASP.NET Core Web API - port 5274]
    B --> E[Entity Framework Core]
    E --> D[(SQLite inventory.db)]
```

**Alur request (contoh: menambah produk):**

1. Pengguna mengisi form; Angular memvalidasi input.
2. `ProductService` mengirim `POST /api/products` lewat `HttpClient`; `authInterceptor` menyisipkan header `Authorization: Bearer <token>`.
3. Backend memverifikasi token (JWT Bearer), lalu `ProductsController` memvalidasi `CreateProductDto`.
4. EF Core menyimpan data ke SQLite.
5. Backend membalas `201 Created`; Angular kembali ke daftar dan memuat ulang data.

**Keputusan desain:**

- Frontend, backend, dan database dipisah agar masing-masing dapat dikembangkan dan diuji sendiri, dan hanya terhubung lewat API contract.
- Frontend mengikuti **DTO/API contract**, bukan struktur tabel, sehingga skema database dapat berubah tanpa merusak client.
- Aturan akses dipaksa di **backend**; penyembunyian tombol di UI hanya untuk kenyamanan.
- CORS hanya mengizinkan origin yang terdaftar di konfigurasi (bukan semua origin).
- Key JWT disimpan di luar repository (user-secrets).

### Struktur repository

```
.
├── api/                         # ASP.NET Core Web API
│   ├── Controllers/             # AuthController, ProductsController
│   ├── Data/                    # AppDbContext, DbSeeder
│   ├── Dtos/                    # Create/UpdateProductDto, LoginRequest/Response
│   ├── Middleware/              # GlobalExceptionHandler
│   ├── Migrations/              # Migration EF Core
│   ├── Models/                  # Product, AppUser
│   ├── Services/                # TokenService (JWT)
│   └── Program.cs
├── client/                      # Angular
│   └── src/app/
│       ├── core/                # auth service, interceptor, guard, product service
│       ├── features/            # auth/login, products/list, form, detail
│       └── shared/              # models, utils
└── docs/screenshots/            # Bukti pengujian
```

## 3. Data Model

```mermaid
erDiagram
    PRODUCTS {
        int Id PK
        string Code UK
        string Name
        decimal Price
        int Stock
        bool IsActive
    }
    USERS {
        int Id PK
        string Username UK
        string PasswordHash
        string Role
    }
```

- `Products.Code` memiliki unique index; duplikat ditolak dengan `409 Conflict`.
- `Users.Username` memiliki unique index. Password disimpan sebagai **hash** (`PasswordHasher`), bukan teks asli.
- Pada milestone ini kedua tabel belum berelasi.

## 4. Prerequisites

| Kebutuhan | Versi yang dipakai |
|---|---|
| .NET SDK | 10.0 |
| Node.js | 24.x |
| npm | 11.x |
| Angular CLI | 22.x (dipanggil lewat `npx ng`, tidak perlu instalasi global) |
| `dotnet-ef` (opsional) | 10.0.x |
| Database | SQLite (file lokal, tanpa instalasi server) |

## 5. Run Backend

```bash
cd api

# 1. Atur key JWT (sekali saja, disimpan di user-secrets, TIDAK masuk repo)
dotnet user-secrets init
dotnet user-secrets set "Jwt:Key" "$(openssl rand -base64 48)"
dotnet user-secrets set "Seed:AdminPassword" "<password-admin-min-8-karakter>"
dotnet user-secrets set "Seed:UserPassword" "<password-user-min-8-karakter>"

# 2. Restore, build, jalankan
dotnet restore
dotnet build
dotnet run
```

- API berjalan di `http://localhost:5274`, Swagger di `http://localhost:5274/swagger` (hanya environment Development).
- Saat start, aplikasi **menerapkan migration otomatis** dan mengisi data awal (5 produk contoh dan 2 akun demo). Tidak perlu menjalankan `dotnet ef database update`.
- Password akun demo (`admin` dan `user`) **tidak disimpan di repository**; diatur sendiri lewat `Seed:AdminPassword` dan `Seed:UserPassword` (user-secrets). Aplikasi menolak start bila belum diatur.
- Aplikasi menolak start bila `Jwt:Key` belum diatur (minimal 32 karakter).
- Connection string: `api/appsettings.json` (`ConnectionStrings:DefaultConnection`).

## 6. Run Frontend

```bash
cd client
npm install
npx ng serve
```

Buka `http://localhost:4200`. URL API diatur di `client/src/environments/environment.ts` (`apiBaseUrl`).

Build production:

```bash
npx ng build
```

## 7. API / Auth

Base URL: `http://localhost:5274/api`

| Method | Endpoint | Akses | Respons sukses | Respons gagal |
|---|---|---|---|---|
| `POST` | `/auth/login` | Publik | `200` + token | `400` validasi, `401` kredensial salah |
| `GET` | `/products` | Publik | `200` | - |
| `GET` | `/products/{id}` | Publik | `200` | `404` |
| `POST` | `/products` | Login | `201` + header `Location` | `400`, `401`, `409` |
| `PUT` | `/products/{id}` | Login | `204` | `400`, `401`, `404`, `409` |
| `DELETE` | `/products/{id}` | **Admin** | `204` | `401`, `403`, `404` |

**Alur login dan request terproteksi:**

1. Client mengirim `POST /api/auth/login` dengan username dan password.
2. Backend memverifikasi password (hash), lalu mengembalikan JWT beserta role dan waktu kedaluwarsa.
3. Client menyimpan sesi; `authInterceptor` menyisipkan `Authorization: Bearer <token>` pada setiap request ke API.
4. Backend memvalidasi token. Tanpa token atau token salah: `401`. Token valid tetapi role tidak cukup: `403`.
5. Logout menghapus sesi di client; token yang kedaluwarsa otomatis membuat client logout.

**Contoh request** (`POST /api/products`):

```json
{
  "code": "PRD-006",
  "name": "Flashdisk 64GB",
  "price": 95000,
  "stock": 40,
  "isActive": true
}
```

**Format error (ProblemDetails):**

```json
{
  "status": 409,
  "title": "Code produk sudah digunakan.",
  "detail": "Produk dengan Code 'PRD-001' sudah ada."
}
```

Error `500` hanya mengembalikan pesan umum dan `traceId`; detail exception dicatat di log server.

## 8. Testing

| Skenario | Hasil yang diharapkan | Status |
|---|---|---|
| Daftar produk tanpa login | `200`, data dari database tampil | Lulus |
| Login dengan password salah | `401`, pesan error di UI | Lulus |
| Login sebagai Admin | Token diterima, tombol kelola muncul | Lulus |
| Tambah produk | `201`, produk muncul di daftar | Lulus |
| Tambah produk dengan input tidak valid | Ditolak validasi form (tanpa request) | Lulus |
| Tambah produk dengan Code duplikat | `409`, pesan error di UI | Lulus |
| Ubah produk | `204`, perubahan terlihat | Lulus |
| Hapus produk sebagai Admin | `204`, produk hilang | Lulus |
| Hapus produk sebagai User | Tombol Hapus tidak tampil; API membalas `403` | Lulus |
| Akses halaman terproteksi tanpa login | Dialihkan ke halaman login | Lulus |
| Pesan sukses setelah tambah dan ubah | Kotak hijau tampil sekali, hilang setelah refresh | Lulus |
| Halaman detail produk | Data produk tampil; id tidak ada menampilkan pesan error | Lulus |
| Backend dimatikan lalu refresh daftar | Pesan koneksi gagal tampil di UI | Lulus |
| `POST` tanpa token | `401` | Lulus |
| CORS preflight dari `localhost:4200` | `204` dengan `Access-Control-Allow-Origin` | Lulus |
| Build backend dan frontend | Berhasil | Lulus |


Bukti pengujian (screenshot) ada di [`docs/screenshots/`](docs/screenshots/):

| Berkas | Isi |
|---|---|
| `T5_01_auth_curl_test.png` | Uji auth lewat curl (200, 401, 201, 403, 204, CORS) |
| `T5_02_ui_list_publik.png` | Daftar produk dari API (status 200) |
| `T5_03_ui_login_gagal.png` | Login gagal (401) |
| `T5_04_ui_login_admin.png` | Login berhasil sebagai Admin |
| `T5_05_ui_create.png` | Tambah produk (201) |
| `T5_06_ui_validasi.png` | Validasi form |
| `T5_07_ui_duplikat_409.png` | Code duplikat (409) |
| `T5_08_ui_update.png` | Ubah produk (204) |
| `T5_09_ui_delete.png` | Hapus produk sebagai Admin (204) |
| `T5_10_ui_role_user.png` | Role User tanpa tombol Hapus |
| `T5_11_ui_guard_redirect.png` | Route guard mengalihkan ke login |
| `T5_12_db_setelah_crud.png` | Data di database setelah CRUD |
| `T5_13_build_backend.png` | Build backend berhasil |
| `T5_14_build_frontend.png` | Build frontend berhasil |
| `T5_15_ui_success_create.png` | Pesan sukses setelah tambah produk |
| `T5_16_ui_success_update.png` | Pesan sukses setelah ubah produk |
| `T5_17_ui_detail.png` | Halaman detail produk |
| `T5_18_ui_error_backend_mati.png` | Pesan error saat backend mati |

## 9. Known Issues

| Isu | Severity | Dampak | Rencana |
|---|---|---|---|
| Belum ada automated test (unit/integration) | Sedang | Regresi hanya terdeteksi lewat uji manual | Tambah test API dan komponen |
| Token disimpan di `localStorage` | Sedang | Rentan bila terjadi XSS | Pertimbangkan cookie `HttpOnly` dan refresh token |
| Bundle awal 554 kB melebihi budget 500 kB | Rendah | Hanya warning pada build; ukuran CSS Bootstrap | Impor Bootstrap secara selektif |
| Daftar produk tanpa pagination dan pencarian | Rendah | Kurang nyaman bila data banyak | Tambah paginasi dan filter |
| Akun demo dibuat otomatis oleh seeder | Rendah | Hanya untuk pengembangan | Nonaktifkan seeder di production |
| CORS hanya `localhost:4200` | Rendah | Perlu diubah saat deployment | Atur origin lewat konfigurasi environment |

## 10. Next Milestone (menuju UAS)

Tiga prioritas:

1. **Pengujian otomatis** untuk endpoint utama dan alur login.
2. **Penyempurnaan fitur:** pagination, pencarian, dan manajemen pengguna.
3. **Penguatan keamanan dan kesiapan deployment:** penyimpanan token, konfigurasi per environment, dan dokumentasi.

## 11. Exit Ticket (Hands-on Pertemuan 11)

Exit ticket individu: **Nur Rizqi Tegar Wibawa (1003240021)**

**1. Satu bug frontend yang ditemukan dan cara memperbaikinya**

Saat menjalankan `ng build`, proses gagal dengan error `TS2554: Expected 0 arguments, but got 1` pada pemanggilan `.pipe(finalize(...))` di `ProductFormComponent`. Dua error lain (`TS2349` dan `TS7006`) hanya akibat turunannya. Penyebabnya adalah variabel `request$` yang diisi dengan operator ternary: mode edit memanggil `update()` yang mengembalikan `Observable<void>` (PUT dibalas 204 tanpa isi), sedangkan mode tambah memanggil `create()` yang mengembalikan `Observable<Product>`. TypeScript menyimpulkannya sebagai tipe gabungan, dan tipe itu tidak bisa dipanggil `.pipe()` atau `.subscribe()` dengan benar. Perbaikannya dengan memberi tipe eksplisit `Observable<unknown>` pada `request$`, karena form hanya perlu tahu bahwa permintaan selesai atau gagal, bukan isi balasannya. Setelah itu build berhasil.

**2. Satu keputusan UI/UX dan alasannya**

Tombol **Hapus** hanya ditampilkan untuk pengguna dengan role Admin, dan penghapusan selalu meminta konfirmasi lebih dulu. Alasannya: User biasa tidak punya hak menghapus, sehingga tombol yang pasti ditolak server (403) hanya membingungkan, dan konfirmasi mencegah data hilang karena salah klik. Aturan akses tetap ditegakkan di backend (`[Authorize(Roles = "Admin")]`), karena menyembunyikan tombol hanya soal kenyamanan dan tidak melindungi API dari request langsung. Hal ini dibuktikan dengan menjalankan DELETE memakai token User lewat curl, dengan hasil 403 (lihat `T5_01_auth_curl_test.png`).

**3. Satu risiko integrasi yang perlu diselesaikan sebelum UAS**

Token JWT saat ini disimpan di `localStorage`, sehingga bisa dibaca oleh skrip berbahaya bila terjadi celah XSS. Rencananya, sebelum UAS penyimpanan token dievaluasi ulang dengan cookie `HttpOnly` beserta refresh token. Risiko pendukungnya: belum ada pengujian otomatis, sehingga perubahan pada satu bagian (misalnya validasi di frontend yang harus selaras dengan DTO backend) baru ketahuan salah lewat uji manual.

## Catatan Keamanan Repository

- Key JWT **tidak** disimpan di repository; gunakan `dotnet user-secrets` atau environment variable.
- File database (`inventory.db*`), `bin/`, `obj/`, `node_modules/`, dan `dist/` diabaikan lewat `.gitignore`.
