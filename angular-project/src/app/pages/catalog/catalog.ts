import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { of } from 'rxjs';
import { timeout, catchError } from 'rxjs/operators';
import { ProductService } from '../../services/product.service';
import { ProductCard } from '../../components/product-card/product-card';
import { Product, Category } from '../../models/product.model';

@Component({
  selector: 'app-catalog',
  imports: [RouterLink, FormsModule, ProductCard, CommonModule],
  templateUrl: './catalog.html',
  styleUrl: './catalog.css',
})
export class Catalog implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  categories: Category[] = [];
  brands: string[] = [];
  viewMode: 'grid' | 'list' = 'grid';
  sortBy: string = 'popular';
  isLoading: boolean = false;
  loadError: string = '';

  filters = {
    search: '',
    categoryId: null as number | null,
    minPrice: null as number | null,
    maxPrice: null as number | null,
    brand: null as string | null
  };

  constructor(
    private productService: ProductService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // First check for search query param
    this.route.queryParams.subscribe(params => {
      if (params['search']) {
        this.filters.search = params['search'];
      }
      if (params['category']) {
        this.filters.categoryId = +params['category'];
      }
    });

    // Then load data (will apply filters after loading)
    this.loadCatalogData();
  }

  /**
   * Load products, categories, and brands with timeout
   */
  loadCatalogData(): void {
    this.isLoading = true;
    this.loadError = '';

    // Charger les produits avec timeout de 5 secondes
    this.productService.getProducts()
      .pipe(
        timeout(5000),
        catchError(err => {
          console.error('Error loading products:', err);
          this.loadError = 'Erreur de chargement. Vérifiez que le serveur est démarré.';
          return of([]);
        })
      )
      .subscribe(products => {
        this.products = products;
        this.applyFilters(); // Apply any pre-set filters from URL
        this.isLoading = false;
      });

    // Charger les catégories séparément
    this.productService.getCategories()
      .pipe(
        timeout(5000),
        catchError(() => of([]))
      )
      .subscribe(categories => {
        this.categories = categories.map(cat => ({
          ...cat,
          icon: cat.icon || 'fas fa-tag',
          productCount: cat.productCount || 0
        }));
      });

    // Charger les marques séparément
    this.productService.getBrands()
      .pipe(
        timeout(5000),
        catchError(() => of([]))
      )
      .subscribe(brands => {
        this.brands = brands;
      });
  }

  applyFilters(): void {
    this.filteredProducts = this.products.filter(product => {
      // Search in name and description
      if (this.filters.search) {
        const searchLower = this.filters.search.toLowerCase();
        const productName = (product.name || product.title || '').toLowerCase();
        const productDesc = (product.description || '').toLowerCase();
        const productBrand = (product.brand || '').toLowerCase();
        if (!productName.includes(searchLower) && !productDesc.includes(searchLower) && !productBrand.includes(searchLower)) {
          return false;
        }
      }
      // Category filter
      if (this.filters.categoryId && product.categoryId !== this.filters.categoryId) {
        return false;
      }
      // Price filters
      if (this.filters.minPrice !== null && product.price < this.filters.minPrice) {
        return false;
      }
      if (this.filters.maxPrice !== null && product.price > this.filters.maxPrice) {
        return false;
      }
      // Brand filter
      if (this.filters.brand && product.brand !== this.filters.brand) {
        return false;
      }
      return true;
    });
    this.sortProducts();
  }

  getActiveFiltersCount(): number {
    let count = 0;
    if (this.filters.search) count++;
    if (this.filters.categoryId) count++;
    if (this.filters.minPrice !== null || this.filters.maxPrice !== null) count++;
    if (this.filters.brand) count++;
    return count;
  }

  clearFilters(): void {
    this.filters = {
      search: '',
      categoryId: null,
      minPrice: null,
      maxPrice: null,
      brand: null
    };
    this.filteredProducts = [...this.products];
    this.sortProducts();
  }

  setPriceRange(min: number, max: number): void {
    this.filters.minPrice = min;
    this.filters.maxPrice = max;
    this.applyFilters();
  }

  sortProducts(): void {
    switch (this.sortBy) {
      case 'price-asc':
        this.filteredProducts.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        this.filteredProducts.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        this.filteredProducts.sort((a, b) => {
          const nameA = a.name || a.title || '';
          const nameB = b.name || b.title || '';
          return nameA.localeCompare(nameB);
        });
        break;
      case 'rating':
        this.filteredProducts.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      default:
        this.filteredProducts.sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
    }
  }
}
