import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { timeout, catchError } from 'rxjs/operators';
import { ProductService } from '../../services/product.service';
import { ProductCard } from '../../components/product-card/product-card';
import { Product, Category } from '../../models/product.model';

@Component({
  selector: 'app-home',
  imports: [RouterLink, FormsModule, ProductCard],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  categories: Category[] = [];
  popularProducts: Product[] = [];
  newsletterEmail: string = '';
  isLoading: boolean = false;

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.loadHomeData();
  }

  /**
   * Load categories and popular products with timeout
   */
  loadHomeData(): void {
    this.isLoading = true;

    // Charger les produits populaires avec timeout
    this.productService.getPopularProducts()
      .pipe(
        timeout(5000),
        catchError(err => {
          console.error('Error loading products:', err);
          return of([]);
        })
      )
      .subscribe(products => {
        this.popularProducts = products;
        this.isLoading = false;
      });

    // Charger les catégories séparément
    this.productService.getCategories()
      .pipe(
        timeout(5000),
        catchError(() => of([]))
      )
      .subscribe(categories => {
        this.categories = categories;
      });
  }

  subscribeNewsletter(): void {
    if (this.newsletterEmail) {
      console.log('Newsletter subscription:', this.newsletterEmail);
      alert('Merci pour votre inscription !');
      this.newsletterEmail = '';
    }
  }
}
