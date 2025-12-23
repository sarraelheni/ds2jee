import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { DecimalPipe, DatePipe } from '@angular/common';

@Component({
  selector: 'app-admin-payments',
  imports: [RouterLink, FormsModule, DecimalPipe, DatePipe],
  templateUrl: './admin-payments.html',
  styleUrl: './admin-payments.css'
})
export class AdminPayments implements OnInit {
  payments: any[] = [];
  filteredPayments: any[] = [];
  searchQuery: string = '';
  selectedStatus: string = '';

  statusOptions = [
    { value: 'PENDING', label: 'En attente' },
    { value: 'COMPLETED', label: 'Complété' },
    { value: 'FAILED', label: 'Échoué' },
    { value: 'REFUNDED', label: 'Remboursé' }
  ];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadPayments();
  }

  loadPayments(): void {
    this.http.get<any[]>('/api/payments').subscribe(payments => {
      this.payments = payments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      this.filteredPayments = this.payments;
    });
  }

  filterPayments(): void {
    this.filteredPayments = this.payments.filter(payment => {
      const matchesSearch = !this.searchQuery ||
        payment.id.toString().includes(this.searchQuery) ||
        payment.orderId?.toString().includes(this.searchQuery) ||
        payment.transactionRef?.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchesStatus = !this.selectedStatus || payment.paymentStatus === this.selectedStatus;
      return matchesSearch && matchesStatus;
    });
  }

  getStatusLabel(status: string): string {
    return this.statusOptions.find(s => s.value === status)?.label || status;
  }

  getTotalRevenue(): number {
    return this.payments
      .filter(p => p.paymentStatus === 'COMPLETED')
      .reduce((sum, p) => sum + (p.amount || 0), 0);
  }

  getMethodIcon(method: string): string {
    const icons: { [key: string]: string } = {
      'CARD': 'fas fa-credit-card',
      'CREDIT_CARD': 'fas fa-credit-card',
      'PAYPAL': 'fab fa-paypal',
      'BANK': 'fas fa-university',
      'BANK_TRANSFER': 'fas fa-university',
      'CASH': 'fas fa-money-bill',
      'CASH_ON_DELIVERY': 'fas fa-money-bill'
    };
    return icons[method] || 'fas fa-credit-card';
  }
}
