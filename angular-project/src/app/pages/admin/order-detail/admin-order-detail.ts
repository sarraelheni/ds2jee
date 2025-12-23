import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { DecimalPipe, DatePipe } from '@angular/common';

@Component({
  selector: 'app-admin-order-detail',
  imports: [RouterLink, FormsModule, DecimalPipe, DatePipe],
  templateUrl: './admin-order-detail.html',
  styleUrl: './admin-order-detail.css'
})
export class AdminOrderDetail implements OnInit {
  order: any = null;
  orderItems: any[] = [];
  isLoading: boolean = false;

  statusOptions = [
    { value: 'PENDING', label: 'En attente' },
    { value: 'CONFIRMED', label: 'Confirmée' },
    { value: 'SHIPPED', label: 'Expédiée' },
    { value: 'DELIVERED', label: 'Livrée' },
    { value: 'CANCELLED', label: 'Annulée' }
  ];

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadOrder(+id);
    }
  }

  loadOrder(id: number): void {
    this.http.get<any>(`/api/orders/${id}`).subscribe(order => {
      this.order = order;
      this.orderItems = order.orderItems || [];
    });
  }

  updateStatus(newStatus: string): void {
    if (!this.order) return;

    this.isLoading = true;
    this.http.patch(`/api/orders/${this.order.id}/status?status=${newStatus}`, {}).subscribe({
      next: () => {
        this.order.status = newStatus;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  getStatusLabel(status: string): string {
    return this.statusOptions.find(s => s.value === status)?.label || status;
  }

  getNextStatus(): string | null {
    const statusFlow = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];
    const currentIndex = statusFlow.indexOf(this.order?.status);
    if (currentIndex >= 0 && currentIndex < statusFlow.length - 1) {
      return statusFlow[currentIndex + 1];
    }
    return null;
  }
}
