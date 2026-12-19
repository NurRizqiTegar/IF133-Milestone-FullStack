import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Observable, finalize } from 'rxjs';
import { ProductService } from '../../../core/product.service';
import { ProductRequest } from '../../../shared/models/product.model';
import { extractErrors } from '../../../shared/utils/api-error';

@Component({
  selector: 'app-product-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './product-form.component.html'
})
export class ProductFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(ProductService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // Aturan validasi selaras dengan CreateProductDto dan UpdateProductDto di backend
  form = this.fb.nonNullable.group({
    code: ['', [Validators.required, Validators.maxLength(20)]],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    price: [0, [Validators.required, Validators.min(0.01)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    isActive: [true]
  });

  id: number | null = null;
  submitted = false;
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
          next: p => this.form.patchValue({
            code: p.code, name: p.name, price: p.price, stock: p.stock, isActive: p.isActive
          }),
          error: err => this.errors.set(extractErrors(err))
        });
    }
  }

  invalid(name: 'code' | 'name' | 'price' | 'stock') {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.submitted);
  }

  save() {
    this.submitted = true;
    this.errors.set([]);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = this.form.getRawValue() as ProductRequest;
    this.saving.set(true);

    const request$: Observable<unknown> = this.isEdit
      ? this.service.update(this.id!, payload)
      : this.service.create(payload);

    request$
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => this.router.navigate(['/products'], {
          state: { notice: this.isEdit ? 'Produk berhasil diperbarui.' : 'Produk berhasil ditambahkan.' }
        }),
        error: err => this.errors.set(extractErrors(err))
      });
  }
}
