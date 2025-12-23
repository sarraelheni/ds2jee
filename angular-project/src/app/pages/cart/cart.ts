import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { CartService } from '../../services/cart.service';
import { CartItem } from '../../models/order.model';

@Component({
  selector: 'app-cart',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart implements OnInit {
  cartItems: CartItem[] = [];
  subtotal: number = 0;
  shipping: number = 0;
  tax: number = 0;
  total: number = 0;
  isSubmitting: boolean = false;
  errorMessage: string = '';

  constructor(
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cartService.cartItems$.subscribe(items => {
      this.cartItems = items;
      this.updateTotals();
    });
  }

  updateTotals(): void {
    this.subtotal = this.cartService.getSubtotal();
    this.shipping = this.cartService.getShipping();
    this.tax = this.cartService.getTax();
    this.total = this.cartService.getTotal();
  }

  increaseQuantity(index: number): void {
    this.cartService.updateQuantity(index, this.cartItems[index].quantity + 1);
  }

  decreaseQuantity(index: number): void {
    this.cartService.updateQuantity(index, this.cartItems[index].quantity - 1);
  }

  removeItem(index: number): void {
    this.cartService.removeFromCart(index);
  }

  clearCart(): void {
    if (confirm('Êtes-vous sûr de vouloir vider votre panier ?')) {
      this.cartService.clearCart();
    }
  }

  // Create order and go directly to payment
  proceedToPayment(): void {
    // Debug: log cart items
    console.log('Cart items:', this.cartItems);
    console.log('Cart items with variantId:', this.cartItems.map(item => ({
      productId: item.product.id,
      productName: item.product.name,
      variantId: item.variantId,
      quantity: item.quantity
    })));

    // Check if all items have variantId
    const itemsWithoutVariant = this.cartItems.filter(item => !item.variantId);
    if (itemsWithoutVariant.length > 0) {
      this.errorMessage = 'Certains articles n\'ont pas de variante. Veuillez les supprimer du panier.';
      console.error('Items without variant:', itemsWithoutVariant);
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    // Create order via API
    const userId = 3;
    console.log('Creating order for userId:', userId);
    this.cartService.createOrderAPI(userId).subscribe({
      next: (order) => {
        console.log('Order created:', order);
        this.isSubmitting = false;
        // Go directly to payment
        this.router.navigate(['/payment', order.id]);
      },
      error: (err) => {
        console.error('Error creating order:', err);
        this.isSubmitting = false;
        this.errorMessage = err.error?.message || 'Erreur lors de la création de la commande.';
      }
    });
  }
}
