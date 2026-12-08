export interface Product {
  id: number;
  code: string;
  name: string;
  price: number;
  stock: number;
  isActive: boolean;
}

// Selaras dengan CreateProductDto dan UpdateProductDto di backend
export interface ProductRequest {
  code: string;
  name: string;
  price: number;
  stock: number;
  isActive: boolean;
}
