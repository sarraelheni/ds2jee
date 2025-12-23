import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of, map } from 'rxjs';
import { Product, Category, ProductVariant } from '../models/product.model';

export interface ProductWithVariants {
  product: Product;
  variants: ProductVariant[];
}

export interface ProductFilters {
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  brand?: string;
  search?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = '/api/products';
  private categoriesUrl = '/api/categories';
  private variantsUrl = '/api/variants';

  constructor(private http: HttpClient) {}

  // ==================== CATEGORY METHODS ====================

  /**
   * Get all categories from the API
   * GET /api/categories
   */
  getCategories(): Observable<Category[]> {
    return this.http.get<any[]>(this.categoriesUrl).pipe(
      map(categories => categories.map(c => this.transformCategory(c)))
    );
  }

  /**
   * Transform backend category to frontend model
   */
  private transformCategory(c: any): Category {
    return {
      id: c.id,
      name: c.name,
      icon: c.icon || 'fas fa-tag',
      image: c.imageUrl || c.image || 'https://via.placeholder.com/300',
      productCount: c.productCount || 0,
      description: c.description
    };
  }

  /**
   * Get a single category by ID
   * GET /api/categories/{id}
   */
  getCategoryById(id: number): Observable<Category> {
    return this.http.get<any>(`${this.categoriesUrl}/${id}`).pipe(
      map(c => this.transformCategory(c))
    );
  }

  // ==================== PRODUCT METHODS ====================

  /**
   * Get all products from the API
   * GET /api/products
   */
  getProducts(): Observable<Product[]> {
    return this.http.get<any[]>(this.apiUrl).pipe(
      map(products => products.map(p => this.transformProduct(p)))
    );
  }

  /**
   * Transform backend product to frontend model
   */
  private transformProduct(p: any): Product {
    return {
      id: p.id,
      name: p.title || p.name,
      title: p.title,
      description: p.description,
      price: p.price || 0,
      basePrice: p.basePrice,
      originalPrice: p.originalPrice,
      image: p.image || p.imageUrl,
      imageUrl: p.imageUrl || p.image,
      category: p.category?.name || '',
      categoryId: p.category?.id || p.categoryId,
      brand: p.brand || '',
      rating: p.rating || 4.5,
      reviews: p.reviews || Math.floor(Math.random() * 100) + 10,
      inStock: p.totalStock > 0 || p.inStock || true,
      stock: p.totalStock || p.stock,
      status: p.status,
      variants: p.variants
    };
  }

  /**
   * Get a single product by ID
   * GET /api/products/{id}
   */
  getProductById(id: number): Observable<Product> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(p => this.transformProduct(p))
    );
  }

  /**
   * Get products by category
   * GET /api/products/category/{categoryId}
   */
  getProductsByCategory(categoryId: number): Observable<Product[]> {
    return this.http.get<any[]>(`${this.apiUrl}/category/${categoryId}`).pipe(
      map(products => products.map(p => this.transformProduct(p)))
    );
  }

  /**
   * Get popular products (returns first 8 products)
   * GET /api/products
   */
  getPopularProducts(): Observable<Product[]> {
    return this.getProducts().pipe(
      map(products => products.slice(0, 8))
    );
  }

  /**
   * Create a new product
   * POST /api/products
   * Returns the created product with its ID
   */
  createProduct(productData: FormData): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, productData);
  }

  /**
   * Update an existing product
   * PUT /api/products/{id}
   */
  updateProduct(id: number, productData: FormData): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/${id}`, productData);
  }

  /**
   * Delete a product
   * DELETE /api/products/{id}
   */
  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // ==================== COMBINED LOADING (PARALLEL) ====================

  /**
   * Load product and its variants in parallel for optimal performance
   * Uses forkJoin to execute both requests simultaneously
   *
   * Example usage:
   * productService.getProductWithVariants(123).subscribe(({ product, variants }) => {
   *   console.log('Product:', product);
   *   console.log('Variants:', variants);
   * });
   */
  getProductWithVariants(productId: number): Observable<ProductWithVariants> {
    return forkJoin({
      product: this.http.get<Product>(`${this.apiUrl}/${productId}`),
      variants: this.http.get<ProductVariant[]>(`${this.variantsUrl}/product/${productId}`)
    });
  }

  /**
   * Load multiple products with their variants in parallel
   * Useful for loading related products with full details
   */
  getProductsWithVariants(productIds: number[]): Observable<ProductWithVariants[]> {
    if (productIds.length === 0) {
      return of([]);
    }

    const requests = productIds.map(id => this.getProductWithVariants(id));
    return forkJoin(requests);
  }

  // ==================== FILTERING METHODS ====================

  /**
   * Get all unique brands from products
   */
  getBrands(): Observable<string[]> {
    return this.getProducts().pipe(
      map(products => [...new Set(products.map(p => p.brand).filter(Boolean))])
    );
  }

  /**
   * Filter products based on multiple criteria
   * Can be done server-side or client-side depending on API support
   */
  filterProducts(filters: ProductFilters): Observable<Product[]> {
    // Build query params for server-side filtering if API supports it
    const params = new URLSearchParams();
    if (filters.categoryId) params.append('categoryId', filters.categoryId.toString());
    if (filters.minPrice) params.append('minPrice', filters.minPrice.toString());
    if (filters.maxPrice) params.append('maxPrice', filters.maxPrice.toString());
    if (filters.brand) params.append('brand', filters.brand);
    if (filters.search) params.append('search', filters.search);

    const queryString = params.toString();
    const url = queryString ? `${this.apiUrl}?${queryString}` : this.apiUrl;

    return this.http.get<any[]>(url).pipe(
      map(products => products.map(p => this.transformProduct(p))),
      // Client-side filtering fallback if API doesn't support all filters
      map(products => products.filter(p => {
        if (filters.categoryId && p.categoryId !== filters.categoryId) return false;
        if (filters.minPrice && (p.price || 0) < filters.minPrice) return false;
        if (filters.maxPrice && (p.price || 0) > filters.maxPrice) return false;
        if (filters.brand && p.brand !== filters.brand) return false;
        if (filters.search && !(p.name || '').toLowerCase().includes(filters.search.toLowerCase())) return false;
        return true;
      }))
    );
  }
}
