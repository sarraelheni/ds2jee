import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { ProductVariant, CreateVariantRequest } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class VariantService {
  private apiUrl = '/api/variants';

  constructor(private http: HttpClient) {}

  /**
   * Get all variants for a specific product
   * GET /api/variants/product/{productId}
   */
  getVariantsByProductId(productId: number): Observable<ProductVariant[]> {
    return this.http.get<any>(`${this.apiUrl}/product/${productId}`).pipe(
      map(response => {
        // Handle different response formats
        if (Array.isArray(response)) {
          return response;
        }
        if (response && response.data && Array.isArray(response.data)) {
          return response.data;
        }
        if (response && response.variants && Array.isArray(response.variants)) {
          return response.variants;
        }
        if (response && response.content && Array.isArray(response.content)) {
          return response.content;
        }
        console.warn('Unexpected variants response format:', response);
        return [];
      }),
      catchError(error => {
        console.error('Error fetching variants:', error);
        return of([]);
      })
    );
  }

  /**
   * Get a single variant by ID
   * GET /api/variants/{id}
   */
  getVariantById(id: number): Observable<ProductVariant> {
    return this.http.get<ProductVariant>(`${this.apiUrl}/${id}`);
  }

  /**
   * Create a single variant for a product
   * POST /api/variants/product/{productId}
   *
   * Request body:
   * {
   *   "sku": "IPH15-BLK-128",
   *   "color": "Black",
   *   "size": "128GB",
   *   "price": 999.99,
   *   "stockQuantity": 100
   * }
   */
  createVariant(productId: number, variant: CreateVariantRequest): Observable<ProductVariant> {
    return this.http.post<ProductVariant>(`${this.apiUrl}/product/${productId}`, variant);
  }

  /**
   * Create multiple variants for a product in parallel using Promise.all()
   * Optimizes performance by launching all requests simultaneously
   */
  createVariantsInParallel(productId: number, variants: CreateVariantRequest[]): Observable<ProductVariant[]> {
    const requests = variants.map(variant =>
      this.http.post<ProductVariant>(`${this.apiUrl}/product/${productId}`, variant)
    );
    return forkJoin(requests);
  }

  /**
   * Update an existing variant
   * PUT /api/variants/{id}
   */
  updateVariant(id: number, variant: Partial<CreateVariantRequest>): Observable<ProductVariant> {
    return this.http.put<ProductVariant>(`${this.apiUrl}/${id}`, variant);
  }

  /**
   * Delete a variant
   * DELETE /api/variants/{id}
   */
  deleteVariant(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  /**
   * Delete all variants for a product
   * DELETE /api/variants/product/{productId}
   */
  deleteVariantsByProductId(productId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/product/${productId}`);
  }
}
