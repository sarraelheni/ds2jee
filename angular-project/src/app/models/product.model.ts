export interface Product {
  id: number;
  name: string;
  title?: string;
  description: string;
  price: number;
  basePrice?: number;
  originalPrice?: number;
  image: string;
  imageUrl?: string;
  images?: string[];
  category: string;
  categoryId: number;
  brand: string;
  rating: number;
  reviews: number;
  inStock: boolean;
  stock?: number;
  sku?: string;
  weight?: number;
  dimensions?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'DRAFT';
  variants?: ProductVariant[];
  colors?: string[];
  sizes?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductVariant {
  id?: number;
  productId?: number;
  name?: string;
  sku?: string;
  color?: string;
  size?: string;
  price?: number;
  stock?: number;
  stockQty?: number;
  stockQuantity?: number;
  attributes?: string;
  imageUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateProductRequest {
  name: string;
  description: string;
  brand?: string;
  basePrice: number;
  status?: 'ACTIVE' | 'INACTIVE' | 'DRAFT';
  categoryId?: number;
}

export interface CreateVariantRequest {
  sku?: string;
  color?: string;
  size?: string;
  price: number;
  stockQuantity: number;
}

export interface Category {
  id: number;
  name: string;
  icon: string;
  image: string;
  productCount: number;
  description?: string;
}
