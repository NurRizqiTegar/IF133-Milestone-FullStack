import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { Product, ProductRequest } from '../shared/models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  private api = `${environment.apiBaseUrl}/products`;

  getAll() {
    return this.http.get<Product[]>(this.api);
  }

  getById(id: number) {
    return this.http.get<Product>(`${this.api}/${id}`);
  }

  create(payload: ProductRequest) {
    return this.http.post<Product>(this.api, payload);
  }

  update(id: number, payload: ProductRequest) {
    return this.http.put<void>(`${this.api}/${id}`, payload);
  }

  delete(id: number) {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
