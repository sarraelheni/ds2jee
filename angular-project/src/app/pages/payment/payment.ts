import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { Order, Address, PaymentMethod } from '../../models/order.model';
import { OrderService } from '../../services/order.service';
import { PaymentService } from '../../services/payment.service';

@Component({
  selector: 'app-payment',
  imports: [RouterLink, FormsModule, CurrencyPipe],
  templateUrl: './payment.html',
  styleUrl: './payment.css',
})
export class Payment implements OnInit {
  order: Order | undefined;
  shippingAddress: Address | undefined;
  paymentMethod: 'card' | 'paypal' | 'bank_transfer' = 'card';

  cardNumber: string = '';
  cardHolder: string = '';
  expiry: string = '';
  cvv: string = '';

  isProcessing: boolean = false;
  isLoading: boolean = true;
  errorMessage: string = '';

  constructor(
    private orderService: OrderService,
    private paymentService: PaymentService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Load shipping address from localStorage
    const addressJson = localStorage.getItem('shopzone_shipping_address');
    if (addressJson) {
      this.shippingAddress = JSON.parse(addressJson);
    }

    this.route.params.subscribe(params => {
      const orderId = +params['orderId']; // Convert to number
      this.loadOrder(orderId);
    });
  }

  loadOrder(orderId: number): void {
    this.isLoading = true;
    this.orderService.getOrderById(orderId).subscribe({
      next: (order) => {
        this.order = order;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading order:', err);
        this.isLoading = false;
        this.router.navigate(['/cart']);
      }
    });
  }

  formatCardNumber(event: Event): void {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');
    value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    this.cardNumber = value.substring(0, 19);
  }

  formatExpiry(event: Event): void {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');
    if (value.length >= 2) {
      value = value.substring(0, 2) + '/' + value.substring(2);
    }
    this.expiry = value.substring(0, 5);
  }

  // Map local payment method to API PaymentMethod
  getApiPaymentMethod(): PaymentMethod {
    switch (this.paymentMethod) {
      case 'card': return 'CREDIT_CARD';
      case 'paypal': return 'PAYPAL';
      case 'bank_transfer': return 'BANK_TRANSFER';
      default: return 'CREDIT_CARD';
    }
  }

  processPayment(): void {
    if (!this.order || !this.order.id) return;

    this.isProcessing = true;
    this.errorMessage = '';

    // Step 1: Create payment via API
    this.paymentService.createPayment(this.order.id, this.getApiPaymentMethod()).subscribe({
      next: (payment) => {
        console.log('Payment created:', payment);

        // Step 2: Process/validate the payment
        const transactionRef = 'TXN-' + Date.now();
        this.paymentService.processPayment(payment.id!, transactionRef).subscribe({
          next: (processedPayment) => {
            console.log('Payment processed:', processedPayment);
            this.isProcessing = false;
            this.router.navigate(['/order-success', this.order!.id]);
          },
          error: (err) => {
            console.error('Error processing payment:', err);
            this.isProcessing = false;
            this.errorMessage = err.error?.error || 'Erreur lors du traitement du paiement.';
          }
        });
      },
      error: (err) => {
        console.error('Error creating payment:', err);
        this.isProcessing = false;
        this.errorMessage = err.error?.error || 'Erreur lors du paiement. Veuillez réessayer.';
      }
    });
  }

  getItemsCount(): number {
    return this.order?.orderItems?.length || 0;
  }
}
