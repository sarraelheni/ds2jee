import { Product } from './product.model';

// ==================== CART ====================
export interface CartItem {
  product: Product;
  quantity: number;
  color?: string;
  size?: string;
  variantId?: number;
}

// ==================== ADDRESS ====================
export interface Address {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

// ==================== LOCAL ORDER (Legacy localStorage) ====================
export interface LocalOrderItem {
  productId: number;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  color?: string;
  size?: string;
  total: number;
}

export interface LocalOrder {
  id: string;
  items: LocalOrderItem[];
  shippingAddress: Address;
  subtotal: number;
  shipping: number;
  tax: number;
  discount: number;
  total: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: Date;
}

export interface LocalPayment {
  id: string;
  orderId: string;
  method: 'card' | 'paypal' | 'bank_transfer' | 'cash';
  cardNumber?: string;
  cardHolder?: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  transactionId?: string;
  createdAt: Date;
}

// ==================== API ORDER (Backend) ====================
export interface OrderItem {
  id?: number;
  qty: number;
  unitPriceSnapshot?: number;
  variant?: {
    id: number;
    sku?: string;
    price?: number;
    color?: string;
    size?: string;
  };
}

export interface Order {
  id?: number;
  status: OrderStatus;
  total: number;
  createdAt?: string;
  updatedAt?: string;
  orderItems: OrderItem[];
  user?: {
    id: number;
    email?: string;
    firstName?: string;
    lastName?: string;
  } | null;
  payment?: Payment | null;
}

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

// Request format for creating order: [{"variantId": 5, "qty": 2}]
export interface CreateOrderItemRequest {
  variantId: number;
  qty: number;
}

// API Payment types (Backend)
export type PaymentMethod = 'CREDIT_CARD' | 'DEBIT_CARD' | 'PAYPAL' | 'BANK_TRANSFER' | 'CASH_ON_DELIVERY';
export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';

export interface Payment {
  id?: number;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  transactionRef?: string | null;
  paidAt?: string | null;
  order?: Order | null;
}
