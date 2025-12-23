import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { CartService } from '../../services/cart.service';
import { CartItem, Address } from '../../models/order.model';

@Component({
  selector: 'app-checkout',
  imports: [RouterLink, FormsModule, CurrencyPipe],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout implements OnInit {
  cartItems: CartItem[] = [];
  subtotal: number = 0;
  shipping: number = 0;
  tax: number = 0;
  total: number = 0;
  isSubmitting: boolean = false;
  errorMessage: string = '';

  address: Address = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'France'
  };

  constructor(
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cartItems = this.cartService.getCartItems();
    if (this.cartItems.length === 0) {
      this.router.navigate(['/cart']);
      return;
    }
    this.updateTotals();
  }

  updateTotals(): void {
    this.subtotal = this.cartService.getSubtotal();
    this.shipping = this.cartService.getShipping();
    this.tax = this.cartService.getTax();
    this.total = this.cartService.getTotal();
  }

  submitOrder(): void {
    // Check if all items have variantId
    const itemsWithoutVariant = this.cartItems.filter(item => !item.variantId);
    if (itemsWithoutVariant.length > 0) {
      this.errorMessage = 'Certains articles n\'ont pas de variante sélectionnée. Veuillez retourner au panier.';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    // Store address in localStorage for later display
    localStorage.setItem('shopzone_shipping_address', JSON.stringify(this.address));

    // Create order via API (using userId = 1 for demo)
    const userId = 1;
    this.cartService.createOrderAPI(userId).subscribe({
      next: (order) => {
        console.log('Order created:', order);
        this.isSubmitting = false;
        // Navigate to payment page with order ID
        this.router.navigate(['/payment', order.id]);
      },
      error: (err) => {
        console.error('Error creating order:', err);
        this.isSubmitting = false;
        this.errorMessage = err.error?.message || 'Erreur lors de la création de la commande. Veuillez réessayer.';
      }
    });
  }
}
