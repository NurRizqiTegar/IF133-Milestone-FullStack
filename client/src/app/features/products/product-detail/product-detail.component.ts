import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/auth.service';
import { ProductService } from '../../../core/product.service';
import { Product } from '../../../shared/models/product.model';
import { extractErrors } from '../../../shared/utils/api-error';

@Component({
  selector: 'app-product-detail',
  imports: [RouterLink],
  templateUrl: './product-detail.component.html'
})
export class ProductDetailComponent implements OnInit {
  private service = inject(ProductService);
  private route = inject(ActivatedRoute);
  auth = inject(AuthService);

  product = signal<Product | null>(null);
  loading = signal(true);
  error = signal('');

  private rupiah = new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', maximumFractionDigits: 0
  });

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.service.getById(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: p => this.product.set(p),
        error: err => this.error.set(extractErrors(err)[0])
      });
  }

  formatPrice(value: number) {
    return this.rupiah.format(value);
  }
}
