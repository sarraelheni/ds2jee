import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule, DecimalPipe } from '@angular/common';
import { forkJoin, of } from 'rxjs';
import { timeout, catchError } from 'rxjs/operators';
import { ProductService } from '../../../services/product.service';
import { VariantService } from '../../../services/variant.service';
import { Product, ProductVariant, CreateVariantRequest } from '../../../models/product.model';

@Component({
  selector: 'app-admin-product-variants',
  imports: [RouterLink, FormsModule, DecimalPipe, CommonModule],
  templateUrl: './admin-product-variants.html',
  styleUrl: './admin-product-variants.css'
})
export class AdminProductVariants implements OnInit {
  productId: number = 0;
  product: Product | null = null;
  variants: ProductVariant[] = [];
  showForm: boolean = false;
  editingVariant: ProductVariant | null = null;
  isLoading: boolean = false;
  loadError: string = '';

  newVariant: CreateVariantRequest = {
    sku: '',
    color: '',
    size: '',
    price: 0,
    stockQuantity: 0
  };

  constructor(
    private productService: ProductService,
    private variantService: VariantService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.productId = +id;
      this.loadProductAndVariants();
    }
  }

  /**
   * Load product and variants in parallel for optimal performance
   */
  loadProductAndVariants(): void {
    this.isLoading = true;
    this.loadError = '';

    // Load product and variants in parallel using forkJoin
    forkJoin({
      product: this.productService.getProductById(this.productId).pipe(
        timeout(5000),
        catchError(err => {
          console.error('Error loading product:', err);
          this.loadError = 'Produit non trouvé ou serveur non disponible.';
          return of(null);
        })
      ),
      variants: this.variantService.getVariantsByProductId(this.productId).pipe(
        timeout(5000),
        catchError(err => {
          console.error('Error loading variants:', err);
          return of([]);
        })
      )
    }).subscribe({
      next: ({ product, variants }) => {
        this.product = product;
        // Normalize variants data to ensure all fields have default values
        this.variants = variants.map(v => ({
          ...v,
          id: v.id || 0,
          sku: v.sku || 'Sans SKU',
          color: v.color || '',
          size: v.size || '',
          price: v.price ?? 0,
          stockQuantity: v.stockQuantity ?? v.stock ?? 0,
          stock: v.stock ?? v.stockQuantity ?? 0
        }));
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading product and variants:', err);
        this.loadError = 'Erreur de chargement. Vérifiez que le serveur est démarré.';
        this.isLoading = false;
      }
    });
  }

  openAddForm(): void {
    this.editingVariant = null;
    this.newVariant = {
      sku: '',
      color: '',
      size: '',
      price: this.product?.basePrice || this.product?.price || 0,
      stockQuantity: 0
    };
    this.showForm = true;
  }

  openEditForm(variant: ProductVariant): void {
    this.editingVariant = variant;
    this.newVariant = {
      sku: variant.sku || '',
      color: variant.color || '',
      size: variant.size || '',
      price: variant.price ?? 0,
      stockQuantity: variant.stockQuantity ?? variant.stock ?? 0
    };
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingVariant = null;
  }

  saveVariant(): void {
    if (this.editingVariant && this.editingVariant.id) {
      // Update existing variant
      // PUT /api/variants/{id}
      this.variantService.updateVariant(this.editingVariant.id, this.newVariant).subscribe({
        next: () => {
          this.loadProductAndVariants();
          this.closeForm();
        },
        error: (err) => {
          console.error('Error updating variant:', err);
          alert('Erreur lors de la mise à jour de la variante');
        }
      });
    } else {
      // Create new variant
      // POST /api/variants/product/{productId}
      this.variantService.createVariant(this.productId, this.newVariant).subscribe({
        next: () => {
          this.loadProductAndVariants();
          this.closeForm();
        },
        error: (err) => {
          console.error('Error creating variant:', err);
          alert('Erreur lors de la création de la variante');
        }
      });
    }
  }

  deleteVariant(id: number): void {
    if (!id) {
      alert('Impossible de supprimer cette variante : ID manquant');
      return;
    }
    
    if (confirm('Êtes-vous sûr de vouloir supprimer cette variante ?')) {
      // DELETE /api/variants/{id}
      this.variantService.deleteVariant(id).subscribe({
        next: () => {
          this.variants = this.variants.filter(v => v.id !== id);
        },
        error: (err) => {
          console.error('Error deleting variant:', err);
          alert('Erreur lors de la suppression de la variante');
        }
      });
    }
  }

  /**
   * Create multiple variants in parallel using Promise.all pattern
   * Useful for bulk variant creation
   */
  createVariantsInBulk(variantsData: CreateVariantRequest[]): void {
    this.variantService.createVariantsInParallel(this.productId, variantsData).subscribe({
      next: (createdVariants) => {
        console.log('Variants created in parallel:', createdVariants);
        this.loadProductAndVariants();
      },
      error: (err) => {
        console.error('Error creating variants:', err);
        alert('Erreur lors de la création des variantes');
      }
    });
  }
}
