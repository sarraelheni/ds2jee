import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink, DecimalPipe],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css'
})
export class AdminDashboard implements OnInit {
  stats = {
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    lowStockProducts: 0
  };

  recentOrders: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadStats();
    this.loadRecentOrders();
  }

  loadStats(): void {
    this.http.get<any[]>('/api/products').subscribe(products => {
      this.stats.totalProducts = products.length;
      this.stats.lowStockProducts = products.filter((p: any) => (p.totalStock || 0) < 10).length;
    });

    this.http.get<any[]>('/api/orders').subscribe(orders => {
      this.stats.totalOrders = orders.length;
      this.stats.pendingOrders = orders.filter((o: any) => o.status === 'PENDING').length;
      this.stats.totalRevenue = orders
        .filter((o: any) => o.status === 'DELIVERED')
        .reduce((sum: number, o: any) => sum + (o.total || 0), 0);
    });

    this.http.get<any[]>('/api/users').subscribe(users => {
      this.stats.totalUsers = users.length;
    });
  }

  loadRecentOrders(): void {
    this.http.get<any[]>('/api/orders').subscribe(orders => {
      this.recentOrders = orders.slice(-5).reverse();
    });
  }
}
