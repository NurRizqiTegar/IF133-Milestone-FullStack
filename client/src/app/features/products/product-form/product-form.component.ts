import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Observable, finalize } from 'rxjs';
import { ProductService } from '../../../core/product.service';
import { ProductRequest } from '../../../shared/models/product.model';
import { extractErrors } from '../../../shared/utils/api-error';

@Component({
  selector: 'app-product-form',
  imports: [FormsModule, RouterLink],
  templateUrl: './product-form.component.html'
})
export class ProductFormComponent implements OnInit {
  private service = inject(ProductService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  id: number | null = null;
  model: ProductRequest = { code: '', name: '', price: 0, stock: 0, isActive: true };

  loading = signal(false);
  saving = signal(false);
  errors = signal<string[]>([]);

  get isEdit() {
    return this.id !== null;
  }

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.id = Number(idParam);
      this.loading.set(true);
      this.service.getById(this.id)
        .pipe(finalize(() => this.loading.set(false)))
        .subscribe({
          next: p => (this.model = {
            code: p.code, name: p.name, price: p.price, stock: p.stock, isActive: p.isActive
          }),
          error: err => this.errors.set(extractErrors(err))
        });
    }
  }

  save() {
    this.errors.set([]);
    this.saving.set(true);

    const request$: Observable<unknown> = this.isEdit
      ? this.service.update(this.id!, this.model)
      : this.service.create(this.model);

    request$
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => this.router.navigate(['/products']),
        error: err => this.errors.set(extractErrors(err))
      });
  }
}
