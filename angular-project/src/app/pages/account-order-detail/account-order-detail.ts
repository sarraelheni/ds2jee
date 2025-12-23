import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { LocalOrder, LocalPayment } from '../../models/order.model';

@Component({
  selector: 'app-account-order-detail',
  imports: [RouterLink, CommonModule],
  templateUrl: './account-order-detail.html',
  styleUrl: './account-order-detail.css',
})
export class AccountOrderDetail implements OnInit {
  order: LocalOrder | null = null;
  payment: LocalPayment | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (!user) {
      this.router.navigate(['/login']);
      return;
    }

    const orderId = this.route.snapshot.paramMap.get('id');
    if (orderId) {
      this.loadOrder(orderId);
    }
  }

  loadOrder(orderId: string): void {
    this.order = this.cartService.getOrderByIdLocal(orderId) ?? null;
    if (this.order) {
      this.payment = this.cartService.getPaymentByOrderId(orderId) ?? null;
    } else {
      this.router.navigate(['/account/orders']);
    }
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'pending': 'En attente',
      'confirmed': 'Confirmée',
      'shipped': 'Expédiée',
      'delivered': 'Livrée',
      'cancelled': 'Annulée'
    };
    return labels[status] || status;
  }

  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'pending': 'status-pending',
      'confirmed': 'status-confirmed',
      'shipped': 'status-shipped',
      'delivered': 'status-delivered',
      'cancelled': 'status-cancelled'
    };
    return classes[status] || '';
  }

  getPaymentStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'pending': 'En attente',
      'completed': 'Payé',
      'failed': 'Échoué',
      'refunded': 'Remboursé'
    };
    return labels[status] || status;
  }

  getPaymentMethodLabel(method: string): string {
    const labels: { [key: string]: string } = {
      'card': 'Carte bancaire',
      'cash': 'Paiement à la livraison',
      'bank_transfer': 'Virement bancaire'
    };
    return labels[method] || method;
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getProgressSteps(): { label: string; icon: string; completed: boolean; active: boolean }[] {
    const statusOrder = ['pending', 'confirmed', 'shipped', 'delivered'];
    const currentIndex = statusOrder.indexOf(this.order?.status || 'pending');

    return [
      { label: 'Commande passée', icon: 'fas fa-shopping-cart', completed: currentIndex >= 0, active: currentIndex === 0 },
      { label: 'Confirmée', icon: 'fas fa-check-circle', completed: currentIndex >= 1, active: currentIndex === 1 },
      { label: 'Expédiée', icon: 'fas fa-truck', completed: currentIndex >= 2, active: currentIndex === 2 },
      { label: 'Livrée', icon: 'fas fa-home', completed: currentIndex >= 3, active: currentIndex === 3 }
    ];
  }

  getProgressWidth(): string {
    const steps = this.getProgressSteps();
    const completedCount = steps.filter(s => s.completed).length;
    return ((completedCount - 1) * 33.33) + '%';
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
