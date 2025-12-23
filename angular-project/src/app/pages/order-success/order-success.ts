import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Order, Payment, Address } from '../../models/order.model';
import { OrderService } from '../../services/order.service';
import { PaymentService } from '../../services/payment.service';

@Component({
  selector: 'app-order-success',
  imports: [RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './order-success.html',
  styleUrl: './order-success.css',
})
export class OrderSuccess implements OnInit {
  order: Order | undefined;
  payment: Payment | undefined;
  shippingAddress: Address | undefined;
  isLoading: boolean = true;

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
      const orderId = +params['orderId'];
      this.loadOrderAndPayment(orderId);
    });
  }

  loadOrderAndPayment(orderId: number): void {
    this.isLoading = true;

    // Load order
    this.orderService.getOrderById(orderId).subscribe({
      next: (order) => {
        this.order = order;
        // Payment might be included in order response
        if (order.payment) {
          this.payment = order.payment;
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading order:', err);
        this.isLoading = false;
      }
    });
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'PENDING': 'En attente',
      'CONFIRMED': 'Confirmée',
      'PROCESSING': 'En cours de traitement',
      'SHIPPED': 'Expédiée',
      'DELIVERED': 'Livrée',
      'CANCELLED': 'Annulée'
    };
    return labels[status] || status;
  }

  getPaymentStatusLabel(status: string | undefined): string {
    if (!status) return 'En attente';
    const labels: Record<string, string> = {
      'PENDING': 'En attente',
      'COMPLETED': 'Payé',
      'FAILED': 'Échoué',
      'REFUNDED': 'Remboursé'
    };
    return labels[status] || status;
  }

  getPaymentMethodLabel(method: string | undefined): string {
    if (!method) return '-';
    const labels: Record<string, string> = {
      'CREDIT_CARD': 'Carte bancaire',
      'DEBIT_CARD': 'Carte de débit',
      'PAYPAL': 'PayPal',
      'BANK_TRANSFER': 'Virement bancaire',
      'CASH_ON_DELIVERY': 'Paiement à la livraison'
    };
    return labels[method] || method;
  }
}
