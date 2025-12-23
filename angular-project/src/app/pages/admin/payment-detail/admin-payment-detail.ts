import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { DecimalPipe, DatePipe } from '@angular/common';

@Component({
  selector: 'app-admin-payment-detail',
  imports: [RouterLink, FormsModule, DecimalPipe, DatePipe],
  templateUrl: './admin-payment-detail.html',
  styleUrl: './admin-payment-detail.css'
})
export class AdminPaymentDetail implements OnInit {
  payment: any = null;
  order: any = null;
  isLoading: boolean = false;

  statusOptions = [
    { value: 'PENDING', label: 'En attente' },
    { value: 'COMPLETED', label: 'Complété' },
    { value: 'FAILED', label: 'Échoué' },
    { value: 'REFUNDED', label: 'Remboursé' }
  ];

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadPayment(+id);
    }
  }

  loadPayment(id: number): void {
    this.http.get<any>(`/api/payments/${id}`).subscribe(payment => {
      this.payment = payment;
      if (payment.orderId) {
        this.loadOrder(payment.orderId);
      }
    });
  }

  loadOrder(orderId: number): void {
    this.http.get<any>(`/api/orders/${orderId}`).subscribe(order => {
      this.order = order;
    });
  }

  updateStatus(newStatus: string): void {
    if (!this.payment) return;

    this.isLoading = true;
    this.http.patch(`/api/payments/${this.payment.id}`, { status: newStatus }).subscribe({
      next: () => {
        this.payment.status = newStatus;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  refundPayment(): void {
    if (!this.payment || this.payment.status !== 'COMPLETED') return;

    if (confirm('Êtes-vous sûr de vouloir rembourser ce paiement ?')) {
      this.updateStatus('REFUNDED');
    }
  }

  getStatusLabel(status: string): string {
    return this.statusOptions.find(s => s.value === status)?.label || status;
  }

  getMethodIcon(method: string): string {
    const icons: { [key: string]: string } = {
      'CARD': 'fas fa-credit-card',
      'PAYPAL': 'fab fa-paypal',
      'BANK': 'fas fa-university',
      'CASH': 'fas fa-money-bill'
    };
    return icons[method] || 'fas fa-credit-card';
  }
}
