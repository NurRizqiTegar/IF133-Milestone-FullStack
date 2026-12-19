import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/auth.service';
import { ProductService } from '../../../core/product.service';
import { Product } from '../../../shared/models/product.model';
import { extractErrors } from '../../../shared/utils/api-error';

@Component({
  selector: 'app-product-list',
  imports: [RouterLink],
  templateUrl: './product-list.component.html'
})
export class ProductListComponent implements OnInit {
  private service = inject(ProductService);
  auth = inject(AuthService);

  products = signal<Product[]>([]);
  loading = signal(false);
  error = signal('');
  notice = signal('');

  private rupiah = new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', maximumFractionDigits: 0
  });

  ngOnInit() {
    // Pesan sukses dari halaman form (tambah/ubah), ditampilkan sekali
    const flash = history.state?.notice as string | undefined;
    if (flash) {
      this.notice.set(flash);
      history.replaceState({ ...history.state, notice: undefined }, '');
    }
    this.load();
  }

  load() {
    this.loading.set(true);
    this.error.set('');
    this.service.getAll()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: data => this.products.set(data),
        error: err => this.error.set(extractErrors(err)[0])
      });
  }

  formatPrice(value: number) {
    return this.rupiah.format(value);
  }

  remove(p: Product) {
    if (!confirm(`Hapus produk "${p.name}"?`)) return;

    this.error.set('');
    this.notice.set('');
    this.service.delete(p.id).subscribe({
      next: () => {
        this.notice.set(`Produk "${p.name}" berhasil dihapus.`);
        this.load();
      },
      error: err => this.error.set(extractErrors(err)[0])
    });
  }
}
