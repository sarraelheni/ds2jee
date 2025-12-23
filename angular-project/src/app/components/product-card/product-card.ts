import { Component, Input, OnInit, OnChanges, SimpleChanges, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe, SlicePipe, CommonModule } from '@angular/common';
import { Product, ProductVariant } from '../../models/product.model';
import { VariantService } from '../../services/variant.service';
import { CartService } from '../../services/cart.service';
import { Subscription, timeout } from 'rxjs';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, CurrencyPipe, SlicePipe, CommonModule],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css',
})
export class ProductCard implements OnInit, OnChanges, OnDestroy {
  @Input() product!: Product;
  @Input() showVariants: boolean = false; // Désactivé par défaut pour la performance

  variants: ProductVariant[] = [];
  isLoadingVariants = false;
  variantsLoaded = false;
  addedToCart = false;
  private variantSubscription?: Subscription;

  constructor(
    private variantService: VariantService,
    private cartService: CartService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnDestroy(): void {
    this.variantSubscription?.unsubscribe();
  }

  ngOnInit(): void {
    console.log(`[ProductCard] ngOnInit - product=${this.product?.id}, showVariants=${this.showVariants}`);
    // Delay to ensure inputs are bound
    setTimeout(() => {
      console.log(`[ProductCard] ngOnInit setTimeout - product=${this.product?.id}, showVariants=${this.showVariants}`);
      if (this.showVariants && this.product?.id && !this.variantsLoaded) {
        this.loadVariants();
      }
    }, 0);
  }

  ngOnChanges(changes: SimpleChanges): void {
    console.log('[ProductCard] ngOnChanges:', Object.keys(changes));

    // Handle product changes
    if (changes['product'] && changes['product'].currentValue) {
      // Reset when product changes
      if (changes['product'].previousValue?.id !== changes['product'].currentValue?.id) {
        this.variantsLoaded = false;
        this.variants = [];
        this.isLoadingVariants = false;
        this.variantSubscription?.unsubscribe();
      }
    }

    // Load variants if showVariants is true and we have a product
    if (this.showVariants && this.product?.id && !this.variantsLoaded && !this.isLoadingVariants) {
      console.log('[ProductCard] ngOnChanges triggering loadVariants');
      this.loadVariants();
    }
  }

  loadVariants(): void {
    console.log(`[ProductCard] loadVariants called for product ${this.product?.id}, showVariants=${this.showVariants}, variantsLoaded=${this.variantsLoaded}`);

    // Ne pas charger si showVariants est désactivé
    if (!this.showVariants || !this.product?.id || this.variantsLoaded) {
      console.log(`[ProductCard] Skipping load: showVariants=${this.showVariants}, productId=${this.product?.id}, variantsLoaded=${this.variantsLoaded}`);
      return;
    }

    // Si le produit a déjà des variantes embarquées, les utiliser directement
    if (this.product.variants && Array.isArray(this.product.variants) && this.product.variants.length > 0) {
      console.log(`[ProductCard] Using embedded variants:`, this.product.variants);
      this.variants = this.product.variants;
      this.variantsLoaded = true;
      this.isLoadingVariants = false;
      return;
    }

    // Sinon, charger depuis l'API avec un timeout de 3 secondes
    console.log(`[ProductCard] Fetching variants from API for product ${this.product.id}`);
    this.isLoadingVariants = true;
    this.variantSubscription?.unsubscribe();
    this.variantSubscription = this.variantService.getVariantsByProductId(this.product.id)
      .pipe(timeout(3000))
      .subscribe({
        next: (variants) => {
          console.log(`[ProductCard] Variants received for product ${this.product.id}:`, variants);
          this.variants = Array.isArray(variants) ? variants : [];
          this.isLoadingVariants = false;
          this.variantsLoaded = true;
          this.cdr.detectChanges(); // Force Angular to update the view
        },
        error: (err) => {
          console.error(`[ProductCard] Error loading variants for product ${this.product.id}:`, err);
          this.variants = [];
          this.isLoadingVariants = false;
          this.variantsLoaded = true;
          this.cdr.detectChanges(); // Force Angular to update the view
        }
      });
  }

  trackByVariantId(index: number, variant: ProductVariant): number {
    return variant.id ?? index;
  }

  getProductImage(): string {
    return this.product.image || this.product.imageUrl || 'assets/placeholder.svg';
  }

  getProductName(): string {
    return this.product.name || this.product.title || 'Produit';
  }

  getCategoryName(): string {
    const category = (this.product as any).category;
    if (!category) return '';
    if (typeof category === 'string') return category;
    if (typeof category === 'object' && category.name) return category.name;
    return '';
  }

  // Get unique colors from variants
  getVariantColors(): string[] {
    const colors = this.variants
      .map(v => v.color)
      .filter((color): color is string => !!color);
    return [...new Set(colors)];
  }

  // Get unique sizes from variants
  getVariantSizes(): string[] {
    const sizes = this.variants
      .map(v => v.size)
      .filter((size): size is string => !!size);
    return [...new Set(sizes)];
  }

  // Get min price from variants
  getMinVariantPrice(): number | null {
    const prices = this.variants
      .map(v => v.price)
      .filter((price): price is number => price !== undefined && price !== null);
    return prices.length > 0 ? Math.min(...prices) : null;
  }

  // Get max price from variants
  getMaxVariantPrice(): number | null {
    const prices = this.variants
      .map(v => v.price)
      .filter((price): price is number => price !== undefined && price !== null);
    return prices.length > 0 ? Math.max(...prices) : null;
  }

  // Get total stock from all variants
  getTotalVariantStock(): number {
    return this.variants.reduce((total, v: any) => {
      const stock = v.stockQty ?? v.stockQuantity ?? v.stock ?? 0;
      return total + stock;
    }, 0);
  }

  // Check if any variant is in stock
  hasVariantInStock(): boolean {
    return this.variants.some((v: any) => {
      const stock = v.stockQty ?? v.stockQuantity ?? v.stock ?? 0;
      return stock > 0;
    });
  }

  // Get stock for a single variant
  getVariantStock(variant: any): number {
    return variant.stockQty ?? variant.stockQuantity ?? variant.stock ?? 0;
  }

  isInStock(): boolean {
    // If variants are loaded and exist, check variant stock
    if (this.showVariants && this.variants.length > 0) {
      return this.hasVariantInStock();
    }
    // Otherwise check product stock
    if (this.product.stock !== undefined && this.product.stock !== null) {
      return this.product.stock > 0;
    }
    return this.product.inStock ?? true;
  }

  // Get display price (show range if variants have different prices)
  getDisplayPrice(): { min: number; max: number | null } {
    // Only use variant prices if showVariants is enabled and variants are loaded
    if (this.showVariants && this.variants.length > 0) {
      const minVariant = this.getMinVariantPrice();
      const maxVariant = this.getMaxVariantPrice();

      if (minVariant !== null && maxVariant !== null && minVariant !== maxVariant) {
        return { min: minVariant, max: maxVariant };
      }

      if (minVariant !== null) {
        return { min: minVariant, max: null };
      }
    }

    return { min: this.product.price, max: null };
  }

  getDiscountPercent(): number {
    if (this.product.originalPrice) {
      return Math.round((1 - this.product.price / this.product.originalPrice) * 100);
    }
    return 0;
  }

  // Add product to cart
  addToCart(event: Event): void {
    event.stopPropagation();
    event.preventDefault();

    if (!this.isInStock()) {
      return;
    }

    // Get the first variant if available, otherwise use product directly
    let variantId: number | undefined;
    if (this.variants.length > 0) {
      // Find a variant that is in stock
      const availableVariant = this.variants.find(v => this.getVariantStock(v) > 0);
      variantId = availableVariant?.id;
    }

    // Add to cart
    this.cartService.addToCart(
      this.product,
      1,
      undefined, // color
      undefined, // size
      variantId
    );

    // Show feedback
    this.addedToCart = true;
    setTimeout(() => {
      this.addedToCart = false;
      this.cdr.detectChanges();
    }, 2000);
  }
}
