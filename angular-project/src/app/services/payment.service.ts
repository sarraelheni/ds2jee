import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Payment, PaymentMethod } from '../models/order.model';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  // Use proxy to avoid CORS issues
  private apiUrl = '/api/payments';

  constructor(private http: HttpClient) {}

  /**
   * Create a payment for an order
   * POST /api/payments/order/{orderId}?method=CREDIT_CARD
   */
  createPayment(orderId: number, method: PaymentMethod): Observable<Payment> {
    return this.http.post<Payment>(`${this.apiUrl}/order/${orderId}?method=${method}`, {});
  }

  /**
   * Process/validate a payment
   * POST /api/payments/{id}/process?transactionRef=TXN123
   */
  processPayment(paymentId: number, transactionRef: string): Observable<Payment> {
    return this.http.post<Payment>(`${this.apiUrl}/${paymentId}/process?transactionRef=${transactionRef}`, {});
  }

  /**
   * Get a payment by ID
   * GET /api/payments/{id}
   */
  getPaymentById(paymentId: number): Observable<Payment> {
    return this.http.get<Payment>(`${this.apiUrl}/${paymentId}`);
  }

  /**
   * Get payment by order ID
   * GET /api/payments/order/{orderId}
   */
  getPaymentByOrderId(orderId: number): Observable<Payment> {
    return this.http.get<Payment>(`${this.apiUrl}/order/${orderId}`);
  }

  /**
   * Mark payment as failed
   * POST /api/payments/{id}/fail
   */
  failPayment(paymentId: number): Observable<Payment> {
    return this.http.post<Payment>(`${this.apiUrl}/${paymentId}/fail`, {});
  }

  /**
   * Refund a payment
   * POST /api/payments/{id}/refund
   */
  refundPayment(paymentId: number): Observable<Payment> {
    return this.http.post<Payment>(`${this.apiUrl}/${paymentId}/refund`, {});
  }
}
