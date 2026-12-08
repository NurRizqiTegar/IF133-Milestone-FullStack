import { HttpErrorResponse } from '@angular/common/http';

// Mengubah error HTTP menjadi pesan yang ramah pengguna (tanpa detail teknis)
export function extractErrors(err: HttpErrorResponse): string[] {
  if (err.status === 0) return ['Tidak dapat terhubung ke server. Pastikan API berjalan.'];

  const body = err.error;
  if (err.status === 400 && body?.errors) {
    return Object.values(body.errors as Record<string, string[]>).flat();
  }
  if (err.status === 401) return ['Sesi tidak valid atau sudah berakhir. Silakan login kembali.'];
  if (err.status === 403) return ['Anda tidak memiliki hak akses untuk aksi ini.'];
  if (err.status === 404) return ['Data tidak ditemukan.'];
  if (err.status === 409) return [body?.title ?? 'Data bentrok dengan data yang sudah ada.'];
  return ['Terjadi kesalahan pada server. Silakan coba lagi.'];
}
