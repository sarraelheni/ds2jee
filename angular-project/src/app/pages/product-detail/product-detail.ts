import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe, CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { ProductService } from '../../services/product.service';
import { VariantService } from '../../services/variant.service';
import { CartService } from '../../services/cart.service';
import { ProductCard } from '../../components/product-card/product-card';
import { Product, ProductVariant } from '../../models/product.model';

@Component({
  selector: 'app-product-detail',
  imports: [RouterLink, FormsModule, CurrencyPipe, ProductCard, CommonModule],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css',
})
export class ProductDetail implements OnInit {
  product: Product | undefined;
  variants: ProductVariant[] = [];
  relatedProducts: Product[] = [];
  selectedImage: string = '';
  selectedColor: string = '';
  selectedSize: string = '';
  quantity: number = 1;
  isLoading: boolean = false;
  selectedVariant: ProductVariant | null = null;

  constructor(
    private productService: ProductService,
    private variantService: VariantService,
    private cartService: CartService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const productId = +params['id'];
      this.loadProductWithVariants(productId);
    });
  }

  /**
   * Load product and variants in parallel for optimal performance
   * Uses forkJoin (equivalent to Promise.all) to execute both requests simultaneously
   * This approach optimizes response time and provides a smooth user experience
   */
  loadProductWithVariants(productId: number): void {
    this.isLoading = true;

    // Parallel loading: GET /api/products/{id} and GET /api/variants/product/{productId}
    forkJoin({
      product: this.productService.getProductById(productId),
      variants: this.variantService.getVariantsByProductId(productId)
    }).subscribe({
      next: ({ product, variants }) => {
        this.product = product;
        this.variants = variants;

        // Initialize UI state
        this.selectedImage = product.images?.[0] || product.image || product.imageUrl || '';

        // Extract unique colors and sizes from variants
        const colors = this.getUniqueColors();
        const sizes = this.getUniqueSizes();

        this.selectedColor = colors[0] || product.colors?.[0] || '';
        this.selectedSize = sizes[0] || product.sizes?.[0] || '';
        this.quantity = 1;

        // Update selected variant based on color/size selection
        this.updateSelectedVariant();

        // Load related products
        this.loadRelatedProducts(productId, product.categoryId);

        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading product:', err);
        this.isLoading = false;
      }
    });
  }

  /**
   * Load related products from the same category
   */
  loadRelatedProducts(currentProductId: number, categoryId: number): void {
    this.productService.getProductsByCategory(categoryId).subscribe({
      next: (products) => {
        this.relatedProducts = products
          .filter(p => p.id !== currentProductId)
          .slice(0, 4);
      },
      error: (err) => {
        console.error('Error loading related products:', err);
      }
    });
  }

  /**
   * Get unique colors from variants
   */
  getUniqueColors(): string[] {
    const colors = this.variants
      .map(v => v.color)
      .filter((color): color is string => !!color);
    return [...new Set(colors)];
  }

  /**
   * Get unique sizes from variants
   */
  getUniqueSizes(): string[] {
    const sizes = this.variants
      .map(v => v.size)
      .filter((size): size is string => !!size);
    return [...new Set(sizes)];
  }

  /**
   * Get available colors (use variants if available, otherwise product colors)
   */
  getAvailableColors(): string[] {
    const variantColors = this.getUniqueColors();
    return variantColors.length > 0 ? variantColors : (this.product?.colors || []);
  }

  /**
   * Get available sizes (use variants if available, otherwise product sizes)
   */
  getAvailableSizes(): string[] {
    const variantSizes = this.getUniqueSizes();
    return variantSizes.length > 0 ? variantSizes : (this.product?.sizes || []);
  }

  /**
   * Update selected variant based on current color/size selection
   */
  updateSelectedVariant(): void {
    if (this.variants.length === 0) {
      this.selectedVariant = null;
      return;
    }

    // Find variant matching selected color and size
    this.selectedVariant = this.variants.find(v => {
      const colorMatch = !v.color || v.color === this.selectedColor;
      const sizeMatch = !v.size || v.size === this.selectedSize;
      return colorMatch && sizeMatch;
    }) || null;
  }

  /**
   * Handle color selection change
   */
  onColorChange(color: string): void {
    this.selectedColor = color;
    this.updateSelectedVariant();
  }

  /**
   * Handle size selection change
   */
  onSizeChange(size: string): void {
    this.selectedSize = size;
    this.updateSelectedVariant();
  }

  /**
   * Get current price (variant price if selected, otherwise product price)
   */
  getCurrentPrice(): number {
    if (this.selectedVariant?.price) {
      return this.selectedVariant.price;
    }
    return this.product?.price || 0;
  }

  /**
   * Get current stock (variant stock if selected, otherwise product stock)
   */
  getCurrentStock(): number {
    if (this.selectedVariant) {
      return this.selectedVariant.stockQty ?? this.selectedVariant.stockQuantity ?? this.selectedVariant.stock ?? 0;
    }
    return this.product?.stock || 0;
  }

  /**
   * Check if current selection is in stock
   */
  isInStock(): boolean {
    if (this.selectedVariant) {
      const stock = this.selectedVariant.stockQty ?? this.selectedVariant.stockQuantity ?? this.selectedVariant.stock ?? 0;
      return stock > 0;
    }
    return this.product?.inStock || false;
  }

  getDiscountPercent(): number {
    if (this.product?.originalPrice) {
      const currentPrice = this.getCurrentPrice();
      return Math.round((1 - currentPrice / this.product.originalPrice) * 100);
    }
    return 0;
  }

  increaseQuantity(): void {
    const maxStock = this.getCurrentStock();
    if (this.quantity < Math.min(99, maxStock || 99)) {
      this.quantity++;
    }
  }

  decreaseQuantity(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  addToCart(): void {
    if (this.product) {
      this.cartService.addToCart(
        this.product,
        this.quantity,
        this.selectedColor,
        this.selectedSize
      );
      alert(`${this.product.name || this.product.title} ajouté au panier !`);
    }
  }

  buyNow(): void {
    this.addToCart();
    this.router.navigate(['/cart']);
  }
}
