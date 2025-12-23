import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule, DecimalPipe } from '@angular/common';
import { forkJoin, of } from 'rxjs';
import { timeout, catchError } from 'rxjs/operators';
import { ProductService } from '../../../services/product.service';
import { Product, Category } from '../../../models/product.model';

@Component({
  selector: 'app-admin-products',
  imports: [RouterLink, FormsModule, DecimalPipe, CommonModule],
  templateUrl: './admin-products.html',
  styleUrl: './admin-products.css'
})
export class AdminProducts implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  searchQuery: string = '';
  categories: Category[] = [];
  selectedCategory: string = '';
  isLoading: boolean = false;
  loadError: string = '';

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.loadData();
  }

  /**
   * Load products and categories in parallel for optimal performance
   */
  loadData(): void {
    this.isLoading = true;
    this.loadError = '';

    // Load products and categories in parallel using forkJoin
    forkJoin({
      products: this.productService.getProducts().pipe(
        timeout(5000),
        catchError(err => {
          console.error('Error loading products:', err);
          this.loadError = 'Erreur de chargement des produits. Vérifiez que le serveur est démarré.';
          return of([]);
        })
      ),
      categories: this.productService.getCategories().pipe(
        timeout(5000),
        catchError(err => {
          console.error('Error loading categories:', err);
          return of([]);
        })
      )
    }).subscribe({
      next: ({ products, categories }) => {
        console.log('Products loaded:', products);
        console.log('Categories loaded:', categories);

        // Map products with proper category name
        this.products = products.map((p: any) => {
          // Handle different possible category ID fields and types
          const productCategoryId = p.categoryId ?? p.category_id ?? p.category?.id;

          // Find category from loaded categories
          const foundCategory = categories.find((c: any) =>
            c.id == productCategoryId
          );

          // Extract category name from various formats
          let categoryName = '-';
          if (foundCategory?.name) {
            categoryName = foundCategory.name;
          } else if (typeof p.category === 'string') {
            categoryName = p.category;
          } else if (p.category?.name) {
            categoryName = p.category.name;
          }

          return {
            ...p,
            name: p.title || p.name || 'Sans nom',
            imageUrl: p.image || p.imageUrl || 'assets/placeholder.svg',
            category: categoryName,
            categoryId: productCategoryId,
            stock: p.totalStock ?? p.stock ?? 0,
            status: p.status || 'ACTIVE'
          };
        });
        this.filteredProducts = this.products;
        this.categories = categories;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading data:', err);
        this.loadError = 'Erreur de chargement. Vérifiez que le serveur est démarré.';
        this.isLoading = false;
      }
    });
  }

  filterProducts(): void {
    if (!this.products || this.products.length === 0) {
      this.filteredProducts = [];
      return;
    }

    this.filteredProducts = this.products.filter(product => {
      // Search filter
      const productName = (product.name || product.title || '').toLowerCase();
      const productDescription = (product.description || '').toLowerCase();
      const searchLower = this.searchQuery.toLowerCase();
      const matchesSearch = !this.searchQuery || 
                          productName.includes(searchLower) || 
                          productDescription.includes(searchLower);

      // Category filter
      const matchesCategory = !this.selectedCategory || 
                            product.categoryId === +this.selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }

  getCategoryName(product: any): string {
    const category = product.category;
    if (!category) return '-';
    if (typeof category === 'string') return category;
    if (typeof category === 'object' && category.name) return category.name;
    return '-';
  }

  deleteProduct(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
      this.productService.deleteProduct(id).subscribe({
        next: () => {
          this.products = this.products.filter(p => p.id !== id);
          this.filterProducts();
        },
        error: (err) => {
          console.error('Error deleting product:', err);
          alert('Erreur lors de la suppression du produit');
        }
      });
    }
  }
}
