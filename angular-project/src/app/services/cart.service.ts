import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CartItem, Order, Address, LocalOrder, LocalOrderItem, LocalPayment, CreateOrderItemRequest } from '../models/order.model';
import { Product } from '../models/product.model';
import { OrderService } from './order.service';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartKey = 'shopzone_cart';
  private ordersKey = 'shopzone_orders';
  private paymentsKey = 'shopzone_payments';

  private cartItems = new BehaviorSubject<CartItem[]>(this.loadCart());
  cartItems$ = this.cartItems.asObservable();

  constructor(private orderService: OrderService) {}

  private loadCart(): CartItem[] {
    const cart = localStorage.getItem(this.cartKey);
    return cart ? JSON.parse(cart) : [];
  }

  private saveCart(items: CartItem[]): void {
    localStorage.setItem(this.cartKey, JSON.stringify(items));
    this.cartItems.next(items);
  }

  getCartItems(): CartItem[] {
    return this.cartItems.value;
  }

  getCartCount(): number {
    return this.cartItems.value.reduce((sum, item) => sum + item.quantity, 0);
  }

  addToCart(product: Product, quantity: number = 1, color?: string, size?: string, variantId?: number): void {
    const items = this.getCartItems();
    const existingIndex = items.findIndex(
      item => item.product.id === product.id && item.color === color && item.size === size && item.variantId === variantId
    );

    if (existingIndex > -1) {
      items[existingIndex].quantity += quantity;
    } else {
      items.push({ product, quantity, color, size, variantId });
    }

    this.saveCart(items);
  }

  updateQuantity(index: number, quantity: number): void {
    const items = this.getCartItems();
    if (quantity > 0) {
      items[index].quantity = quantity;
    } else {
      items.splice(index, 1);
    }
    this.saveCart(items);
  }

  removeFromCart(index: number): void {
    const items = this.getCartItems();
    items.splice(index, 1);
    this.saveCart(items);
  }

  clearCart(): void {
    this.saveCart([]);
  }

  getSubtotal(): number {
    return this.cartItems.value.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
  }

  getShipping(): number {
    const subtotal = this.getSubtotal();
    return subtotal >= 50 ? 0 : 5.99;
  }

  getTax(): number {
    return this.getSubtotal() * 0.2; // 20% TVA
  }

  getTotal(): number {
    return this.getSubtotal() + this.getShipping() + this.getTax();
  }

  // Orders Management via API
  /**
   * Create an order via backend API
   * @param userId - The user ID
   * @returns Observable of the created order
   */
  createOrderAPI(userId: number): Observable<Order> {
    const items = this.getCartItems();

    // Convert cart items to API format: [{"variantId": 5, "qty": 2}]
    const orderItems: CreateOrderItemRequest[] = items
      .filter(item => item.variantId) // Only items with variantId can be ordered
      .map(item => ({
        variantId: item.variantId!,
        qty: item.quantity
      }));

    console.log('Order items to send:', JSON.stringify(orderItems));

    if (orderItems.length === 0) {
      throw new Error('Aucun article avec une variante valide dans le panier');
    }

    return this.orderService.createOrder(userId, orderItems).pipe(
      tap(order => {
        console.log('Order created:', order);
        // Clear cart after successful order
        this.clearCart();
      })
    );
  }

  // Legacy local storage order (for offline/demo mode)
  createOrderLocal(shippingAddress: Address): LocalOrder {
    const items = this.getCartItems();
    const orderItems: LocalOrderItem[] = items.map(item => ({
      productId: item.product.id,
      productName: item.product.name || item.product.title || 'Produit',
      productImage: item.product.image || item.product.imageUrl || '',
      price: item.product.price,
      quantity: item.quantity,
      color: item.color,
      size: item.size,
      total: item.product.price * item.quantity
    }));

    const order: LocalOrder = {
      id: this.generateId(),
      items: orderItems,
      shippingAddress,
      subtotal: this.getSubtotal(),
      shipping: this.getShipping(),
      tax: this.getTax(),
      discount: 0,
      total: this.getTotal(),
      status: 'pending',
      createdAt: new Date()
    };

    const orders = this.getOrdersLocal();
    orders.push(order);
    localStorage.setItem(this.ordersKey, JSON.stringify(orders));

    return order;
  }

  // Get orders from API
  getOrdersAPI(userId: number): Observable<Order[]> {
    return this.orderService.getOrdersByUser(userId);
  }

  getOrderByIdAPI(orderId: number): Observable<Order> {
    return this.orderService.getOrderById(orderId);
  }

  // Local storage methods (legacy)
  getOrdersLocal(): LocalOrder[] {
    const orders = localStorage.getItem(this.ordersKey);
    return orders ? JSON.parse(orders) : [];
  }

  getOrderByIdLocal(orderId: string): LocalOrder | undefined {
    return this.getOrdersLocal().find((o: LocalOrder) => o.id === orderId);
  }

  updateOrderStatusLocal(orderId: string, status: LocalOrder['status']): void {
    const orders = this.getOrdersLocal();
    const index = orders.findIndex((o: LocalOrder) => o.id === orderId);
    if (index > -1) {
      orders[index].status = status;
      localStorage.setItem(this.ordersKey, JSON.stringify(orders));
    }
  }

  // Payments Management (legacy local storage)
  createPayment(orderId: string, method: LocalPayment['method'], cardNumber?: string, cardHolder?: string): LocalPayment {
    const order = this.getOrderByIdLocal(orderId);
    if (!order) throw new Error('Order not found');

    const payment: LocalPayment = {
      id: this.generateId(),
      orderId,
      method,
      cardNumber: cardNumber ? '**** **** **** ' + cardNumber.slice(-4) : undefined,
      cardHolder,
      amount: order.total,
      status: 'completed',
      transactionId: 'TXN' + Date.now(),
      createdAt: new Date()
    };

    const payments = this.getPayments();
    payments.push(payment);
    localStorage.setItem(this.paymentsKey, JSON.stringify(payments));

    // Update order status
    this.updateOrderStatusLocal(orderId, 'processing');

    // Clear cart after successful payment
    this.clearCart();

    return payment;
  }

  getPayments(): LocalPayment[] {
    const payments = localStorage.getItem(this.paymentsKey);
    return payments ? JSON.parse(payments) : [];
  }

  getPaymentByOrderId(orderId: string): LocalPayment | undefined {
    return this.getPayments().find(p => p.orderId === orderId);
  }

  private generateId(): string {
    return 'ORD' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 7).toUpperCase();
  }
}
