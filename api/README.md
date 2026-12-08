# Inventory Product API

REST API sederhana untuk mengelola data produk pada inventori toko, dibangun dengan **ASP.NET Core Web API**, **Entity Framework Core**, dan **SQLite**.

Project ini dikerjakan untuk **Ujian Tengah Semester Pemrograman .NET (IF133)**, Program Studi Informatika, Institut Teknologi Tangerang Selatan, Semester Gasal TA 2026/2027.

![.NET](https://img.shields.io/badge/.NET-10.0-512BD4?logo=dotnet&logoColor=white)
![EF Core](https://img.shields.io/badge/EF%20Core-10.0-512BD4)
![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)
![Swagger](https://img.shields.io/badge/Swagger-OpenAPI-85EA2D?logo=swagger&logoColor=black)

## Identitas

| | |
|---|---|
| **Nama** | Nur Rizqi Tegar Wibawa |
| **NIM** | 1003240021 |
| **Mata Kuliah** | Pemrograman .NET (IF133) |
| **Dosen Pengampu** | Taufik Iqbal Ramdhani, S.Kom., M.Sc. |

## Fitur

- CRUD produk lengkap (list, detail, tambah, ubah, hapus)
- Akses database asynchronous (`async/await`) dengan Entity Framework Core
- Database SQLite dengan migration EF Core
- Validasi request menggunakan DTO dan data annotation
- Kode produk unik, duplikat ditolak dengan status `409 Conflict`
- Global exception handler dengan respons `ProblemDetails` yang aman (tanpa stack trace)
- Dokumentasi dan pengujian interaktif melalui Swagger UI

## Teknologi

| Komponen | Versi |
|---|---|
| .NET SDK | 10.0 |
| ASP.NET Core Web API (controller) | 10.0 |
| Microsoft.EntityFrameworkCore.Sqlite | 10.0.x |
| Microsoft.EntityFrameworkCore.Design | 10.0.x |
| Swashbuckle.AspNetCore | 10.3.1 |

## Struktur Project

```
UTS_IF133_1003240021/
├── Controllers/
│   └── ProductsController.cs      # Endpoint CRUD
├── Data/
│   └── AppDbContext.cs            # DbContext EF Core
├── Dtos/
│   └── CreateProductDto.cs        # Kontrak request + validasi
├── Middleware/
│   └── GlobalExceptionHandler.cs  # Penanganan exception terpusat
├── Migrations/                    # Hasil migration EF Core
├── Models/
│   └── Product.cs                 # Entity
├── Properties/
│   └── launchSettings.json
├── appsettings.json               # Connection string
├── inventory.db                   # Database SQLite hasil migration
└── Program.cs                     # Konfigurasi service dan pipeline
```

## Cara Menjalankan

### Prasyarat

- [.NET SDK 10](https://dotnet.microsoft.com/download)
- `dotnet-ef` (hanya jika ingin menjalankan migration sendiri)

  ```bash
  dotnet tool install --global dotnet-ef
  ```

### Langkah

```bash
git clone https://github.com/NurRizqiTegar/UTS_IF133_1003240021.git
cd UTS_IF133_1003240021

dotnet build
dotnet ef database update    # opsional, inventory.db sudah disertakan
dotnet run
```

Aplikasi berjalan di `http://localhost:5274`. Buka Swagger UI di:

```
http://localhost:5274/swagger
```

> Swagger hanya aktif pada environment **Development**, yaitu bawaan perintah `dotnet run`.

## Model Data

Entity `Product`:

| Properti | Tipe | Keterangan |
|---|---|---|
| `Id` | `int` | Primary key, auto increment |
| `Code` | `string` | Wajib, maksimal 20 karakter, **unik** |
| `Name` | `string` | Wajib, maksimal 100 karakter |
| `Price` | `decimal` | Presisi (18,2) |
| `Stock` | `int` | Jumlah stok |
| `IsActive` | `bool` | Status aktif |

## Endpoint API

Base URL: `http://localhost:5274`

| Method | Endpoint | Deskripsi | Respons |
|---|---|---|---|
| `GET` | `/api/products` | Ambil seluruh produk | `200 OK` |
| `GET` | `/api/products/{id}` | Ambil satu produk | `200 OK`, `404 Not Found` |
| `POST` | `/api/products` | Tambah produk | `201 Created`, `400 Bad Request`, `409 Conflict` |
| `PUT` | `/api/products/{id}` | Perbarui produk | `204 No Content`, `404 Not Found` |
| `DELETE` | `/api/products/{id}` | Hapus produk | `204 No Content`, `404 Not Found` |

Setiap respons `201 Created` menyertakan header `Location` yang mengarah ke resource baru.

### Contoh request

**POST** `/api/products`

```json
{
  "code": "PRD-001",
  "name": "Keyboard Mechanical",
  "price": 750000,
  "stock": 12,
  "isActive": true
}
```

**Respons** `201 Created`

```json
{
  "id": 1,
  "code": "PRD-001",
  "name": "Keyboard Mechanical",
  "price": 750000,
  "stock": 12,
  "isActive": true
}
```

**Atau lewat curl**

```bash
curl -X POST http://localhost:5274/api/products \
  -H "Content-Type: application/json" \
  -d '{"code":"PRD-001","name":"Keyboard Mechanical","price":750000,"stock":12,"isActive":true}'

curl http://localhost:5274/api/products
curl http://localhost:5274/api/products/1
```

## Validasi

`CreateProductDto` memisahkan kontrak API dari entity database. Aturannya:

| Properti | Aturan |
|---|---|
| `Code` | Wajib, maksimal 20 karakter |
| `Name` | Wajib, maksimal 100 karakter |
| `Price` | Harus lebih besar dari 0 |
| `Stock` | Tidak boleh negatif |

Data yang tidak memenuhi aturan dijawab `400 Bad Request` dengan daftar kesalahan per field.

## Status Code

| Skenario | Status | Alasan |
|---|---|---|
| Payload tidak valid | `400 Bad Request` | Data request melanggar aturan validasi |
| Produk tidak ditemukan | `404 Not Found` | Id tidak ada di database |
| Produk berhasil dibuat | `201 Created` | Resource baru dibuat, header `Location` disertakan |
| Code produk duplikat | `409 Conflict` | Request valid tetapi bentrok dengan data yang sudah ada |
| Exception tak terduga | `500 Internal Server Error` | Kegagalan di sisi server |

## Error Handling dan Logging

Semua exception yang tidak tertangani diproses oleh `GlobalExceptionHandler` (`IExceptionHandler`) dan dikembalikan dalam format **ProblemDetails**:

```json
{
  "status": 500,
  "title": "Terjadi kesalahan pada server.",
  "detail": "Silakan coba lagi atau hubungi administrator.",
  "traceId": "0HN..."
}
```

- Detail lengkap exception **hanya dicatat di log server** bersama `traceId`.
- Klien hanya menerima `traceId`, sehingga laporan error dapat dicocokkan dengan log.
- Tidak pernah diekspos ke klien: stack trace, nama class atau path internal, connection string dan secret, pesan exception database mentah, serta versi library atau server.

## Migration

```bash
# membuat migration baru
dotnet ef migrations add NamaMigration

# menerapkan ke database
dotnet ef database update
```

Migration awal: `InitialCreate` (tabel `Products` dengan unique index pada `Code`).

## Pengujian

Pengujian dilakukan manual melalui **Swagger UI** dengan skenario berikut:

| Endpoint | Berhasil | Gagal |
|---|---|---|
| `GET /api/products` | `200` | - |
| `GET /api/products/{id}` | `200` | `404` |
| `POST /api/products` | `201` | `400` (validasi), `409` (duplikat) |
| `PUT /api/products/{id}` | `204` | `404` |
| `DELETE /api/products/{id}` | `204` | `404` |
| Exception tak terduga | - | `500` dengan ProblemDetails aman |

Bukti pengujian lengkap (screenshot) ada pada laporan PDF yang dikumpulkan bersama project ini.

## Catatan Pengembangan

- `inventory.db` disertakan di repository sebagai bukti hasil migration.
- File bantu SQLite (`*.db-wal`, `*.db-shm`), `bin/`, dan `obj/` diabaikan lewat `.gitignore`.
- Connection string dikonfigurasi di `appsettings.json` pada kunci `ConnectionStrings:DefaultConnection`.

## Lisensi

Project ini dibuat untuk keperluan akademik (UTS IF133).
