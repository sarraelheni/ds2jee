import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { Product, CreateVariantRequest } from '../../../models/product.model';
import { VariantService } from '../../../services/variant.service';

interface VariantInput {
  sku: string;
  color: string;
  size: string;
  price: number;
  stockQuantity: number;
}

@Component({
  selector: 'app-admin-product-form',
  imports: [FormsModule, RouterLink, CommonModule],
  templateUrl: './admin-product-form.html',
  styleUrl: './admin-product-form.css'
})
export class AdminProductForm implements OnInit {
  isEditMode: boolean = false;
  productId: number | null = null;
  categories: any[] = [];
  isLoading: boolean = false;
  selectedFile: File | null = null;
  imagePreview: string | null = null;

  // Product fields matching backend API
  product = {
    name: '',
    description: '',
    brand: '',
    basePrice: 0,
    status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE' | 'DRAFT',
    categoryId: null as number | null,
    imageUrl: ''
  };

  // Variants to be created with the product
  variantsToCreate: VariantInput[] = [];
  showVariantForm: boolean = false;
  newVariant: VariantInput = {
    sku: '',
    color: '',
    size: '',
    price: 0,
    stockQuantity: 0
  };

  constructor(
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute,
    private variantService: VariantService
  ) {}

  ngOnInit(): void {
    this.loadCategories();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.productId = +id;
      this.loadProduct(this.productId);
    }
  }

  loadCategories(): void {
    this.http.get<any[]>('/api/categories').subscribe({
      next: (categories) => {
        this.categories = categories;
        console.log('Categories loaded:', categories);
      },
      error: (err) => {
        console.error('Error loading categories:', err);
      }
    });
  }

  loadProduct(id: number): void {
    this.http.get<any>(`/api/products/${id}`).subscribe(product => {
      this.product = {
        name: product.name || product.title || '',
        description: product.description || '',
        brand: product.brand || '',
        basePrice: product.basePrice || product.price || 0,
        status: product.status || 'ACTIVE',
        categoryId: product.categoryId || null,
        imageUrl: product.image || product.imageUrl || ''
      };
      if (product.image || product.imageUrl) {
        this.imagePreview = product.image || product.imageUrl;
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];

      // Verify size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('L\'image ne doit pas dépasser 5MB');
        return;
      }

      this.selectedFile = file;

      // Create image preview
      const reader = new FileReader();
      reader.onload = (e: ProgressEvent<FileReader>) => {
        this.imagePreview = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(event: Event): void {
    event.stopPropagation();
    this.selectedFile = null;
    this.imagePreview = null;
    this.product.imageUrl = '';
  }

  // Variant management methods
  openVariantForm(): void {
    this.newVariant = {
      sku: '',
      color: '',
      size: '',
      price: this.product.basePrice || 0,
      stockQuantity: 0
    };
    this.showVariantForm = true;
  }

  closeVariantForm(): void {
    this.showVariantForm = false;
  }

  addVariant(): void {
    if (this.newVariant.stockQuantity >= 0 && this.newVariant.price >= 0) {
      this.variantsToCreate.push({ ...this.newVariant });
      this.closeVariantForm();
    }
  }

  removeVariant(index: number): void {
    this.variantsToCreate.splice(index, 1);
  }

  onSubmit(): void {
    this.isLoading = true;

    // Use direct backend URL to bypass Angular proxy size limit
    const backendUrl = 'http://localhost:8081';

    // Use FormData to send both product data and image file
    const formData = new FormData();

    // Store product title for variant SKU generation
    const productTitle = this.product.name;

    // Add product fields to FormData
    formData.append('title', productTitle);
    formData.append('description', this.product.description || '');
    formData.append('brand', this.product.brand || '');
    formData.append('status', this.product.status);
    formData.append('basePrice', this.product.basePrice.toString());
    if (this.product.categoryId) {
      formData.append('categoryId', this.product.categoryId.toString());
    }

    // Add image file if selected
    if (this.selectedFile) {
      formData.append('image', this.selectedFile, this.selectedFile.name);
      console.log('Image file added to FormData:', this.selectedFile.name, 'Size:', this.selectedFile.size);
    }

    // Debug: Log all FormData entries
    console.log('FormData contents:');
    formData.forEach((value, key) => {
      if (value instanceof File) {
        console.log(`  ${key}: File - ${value.name} (${value.size} bytes, ${value.type})`);
      } else {
        console.log(`  ${key}: ${value}`);
      }
    });

    // Note: Do NOT set Content-Type header - browser will set it automatically with boundary for multipart/form-data
    let request$;

    if (this.isEditMode && this.productId) {
      request$ = this.http.put<Product>(`${backendUrl}/api/products/${this.productId}`, formData);
    } else {
      request$ = this.http.post<Product>(`${backendUrl}/api/products`, formData);
    }

    if (this.isEditMode) {
      // UPDATE existing product
      request$.subscribe({
        next: () => {
          this.router.navigate(['/admin/products']);
        },
        error: (err) => {
          console.error('Error updating product:', err);
          console.error('Error details:', err.error);
          alert('Erreur lors de la mise à jour du produit: ' + (err.error?.message || err.message));
          this.isLoading = false;
        }
      });
    } else {
      // CREATE new product then variants
      request$.pipe(
        switchMap((createdProduct: Product) => {
          console.log('Product created:', createdProduct);
          console.log('Product image URL from backend:', createdProduct.image || createdProduct.imageUrl || 'NO IMAGE RETURNED');
          const productId = createdProduct.id;

          // If variants exist, create them in parallel
          if (this.variantsToCreate.length > 0) {
            // Map frontend variant fields to backend ProductVariant entity fields
            // Backend expects: sku (required, unique), price, stockQty
            const variantRequests = this.variantsToCreate.map((v, index) => ({
              sku: v.sku || `${productTitle}-${Date.now()}-${index}`,  // Generate SKU if empty
              price: v.price,
              stockQty: v.stockQuantity  // Backend uses stockQty, not stockQuantity
            }));

            return this.variantService.createVariantsInParallel(productId, variantRequests as any);
          }

          return of([]);
        })
      ).subscribe({
        next: (variants) => {
          console.log('Variants created:', variants);
          this.router.navigate(['/admin/products']);
        },
        error: (err) => {
          console.error('Error creating product or variants:', err);
          console.error('Error details:', err.error);
          console.error('Full error body:', JSON.stringify(err.error, null, 2));
          alert('Erreur lors de la création du produit: ' + (err.error?.message || err.error?.error || err.message));
          this.isLoading = false;
        }
      });
    }
  }
}
