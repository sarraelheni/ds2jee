import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Order, CreateOrderItemRequest } from '../models/order.model';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  // Use proxy to avoid CORS issues
  private apiUrl = '/api/orders';

  constructor(private http: HttpClient) {}

  /**
   * Create a new order for a user
   * POST /api/orders/user/{userId}
   */
  createOrder(userId: number, items: CreateOrderItemRequest[]): Observable<Order> {
    return this.http.post<Order>(`${this.apiUrl}/user/${userId}`, items);
  }

  /**
   * Get all orders for a user
   * GET /api/orders/user/{userId}
   */
  getOrdersByUser(userId: number): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/user/${userId}`);
  }

  /**
   * Get a single order by ID
   * GET /api/orders/{id}
   */
  getOrderById(orderId: number): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/${orderId}`);
  }

  /**
   * Get all orders (admin)
   * GET /api/orders
   */
  getAllOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(this.apiUrl);
  }

  /**
   * Update order status
   * PATCH /api/orders/{id}/status?status=STATUS
   */
  updateOrderStatus(orderId: number, status: string): Observable<Order> {
    return this.http.patch<Order>(`${this.apiUrl}/${orderId}/status?status=${status}`, {});
  }

  /**
   * Cancel an order
   * POST /api/orders/{id}/cancel
   */
  cancelOrder(orderId: number): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${orderId}/cancel`, {});
  }

  /**
   * Delete an order (admin)
   * DELETE /api/orders/{id}
   */
  deleteOrder(orderId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${orderId}`);
  }
}
