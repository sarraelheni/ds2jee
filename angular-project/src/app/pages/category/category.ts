import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ProductService } from '../../services/product.service';
import { ProductCard } from '../../components/product-card/product-card';
import { Product, Category as CategoryModel } from '../../models/product.model';

@Component({
  selector: 'app-category',
  imports: [RouterLink, FormsModule, ProductCard],
  templateUrl: './category.html',
  styleUrl: './category.css',
})
export class Category implements OnInit {
  category: CategoryModel | undefined;
  products: Product[] = [];
  otherCategories: CategoryModel[] = [];
  viewMode: 'grid' | 'list' = 'grid';
  sortBy: string = 'popular';
  isLoading: boolean = false;

  constructor(
    private productService: ProductService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const categoryId = +params['id'];
      this.loadCategory(categoryId);
    });
  }

  /**
   * Load category info, products, and other categories in parallel
   */
  loadCategory(categoryId: number): void {
    this.isLoading = true;

    forkJoin({
      category: this.productService.getCategoryById(categoryId),
      products: this.productService.getProductsByCategory(categoryId),
      allCategories: this.productService.getCategories()
    }).subscribe({
      next: ({ category, products, allCategories }) => {
        this.category = category;
        this.products = products;
        this.otherCategories = allCategories
          .filter(c => c.id !== categoryId)
          .slice(0, 5);
        this.sortProducts();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading category data:', err);
        this.isLoading = false;
      }
    });
  }

  sortProducts(): void {
    switch (this.sortBy) {
      case 'price-asc':
        this.products.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        this.products.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        this.products.sort((a, b) => {
          const nameA = a.name || a.title || '';
          const nameB = b.name || b.title || '';
          return nameA.localeCompare(nameB);
        });
        break;
      case 'rating':
        this.products.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      default:
        this.products.sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
    }
  }
}
