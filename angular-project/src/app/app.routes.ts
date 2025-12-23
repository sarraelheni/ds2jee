import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Catalog } from './pages/catalog/catalog';
import { Category } from './pages/category/category';
import { ProductDetail } from './pages/product-detail/product-detail';
import { Cart } from './pages/cart/cart';
import { Checkout } from './pages/checkout/checkout';
import { Payment } from './pages/payment/payment';
import { OrderSuccess } from './pages/order-success/order-success';
import { Account } from './pages/account/account';
import { AccountOrders } from './pages/account-orders/account-orders';
import { AccountOrderDetail } from './pages/account-order-detail/account-order-detail';
import { AuthGuard } from './guards/auth.guard';
import { AdminGuard } from './guards/admin.guard';

// Admin pages
import { AdminDashboard } from './pages/admin/dashboard/admin-dashboard';
import { AdminProducts } from './pages/admin/products/admin-products';
import { AdminProductForm } from './pages/admin/product-form/admin-product-form';
import { AdminProductVariants } from './pages/admin/product-variants/admin-product-variants';
import { AdminCategories } from './pages/admin/categories/admin-categories';
import { AdminOrders } from './pages/admin/orders/admin-orders';
import { AdminOrderDetail } from './pages/admin/order-detail/admin-order-detail';
import { AdminPayments } from './pages/admin/payments/admin-payments';
import { AdminPaymentDetail } from './pages/admin/payment-detail/admin-payment-detail';
import { AdminUsers } from './pages/admin/users/admin-users';

export const routes: Routes = [
  { path: '', component: Login },
  { path: 'home', component: Home, canActivate: [AuthGuard] },
  { path: 'register', component: Register },
  { path: 'catalog', component: Catalog, canActivate: [AuthGuard] },
  { path: 'categories/:id', component: Category, canActivate: [AuthGuard] },
  { path: 'products/:id', component: ProductDetail, canActivate: [AuthGuard] },
  { path: 'cart', component: Cart, canActivate: [AuthGuard] },
  { path: 'checkout', component: Checkout, canActivate: [AuthGuard] },
  { path: 'payment/:orderId', component: Payment, canActivate: [AuthGuard] },
  { path: 'order-success/:orderId', component: OrderSuccess, canActivate: [AuthGuard] },
  { path: 'account', component: Account, canActivate: [AuthGuard] },
  { path: 'account/orders', component: AccountOrders, canActivate: [AuthGuard] },
  { path: 'account/orders/:id', component: AccountOrderDetail, canActivate: [AuthGuard] },

  // Admin routes
  { path: 'admin', component: AdminDashboard, canActivate: [AdminGuard] },
  { path: 'admin/products', component: AdminProducts, canActivate: [AdminGuard] },
  { path: 'admin/products/new', component: AdminProductForm, canActivate: [AdminGuard] },
  { path: 'admin/products/:id/edit', component: AdminProductForm, canActivate: [AdminGuard] },
  { path: 'admin/products/:id/variants', component: AdminProductVariants, canActivate: [AdminGuard] },
  { path: 'admin/categories', component: AdminCategories, canActivate: [AdminGuard] },
  { path: 'admin/orders', component: AdminOrders, canActivate: [AdminGuard] },
  { path: 'admin/orders/:id', component: AdminOrderDetail, canActivate: [AdminGuard] },
  { path: 'admin/payments', component: AdminPayments, canActivate: [AdminGuard] },
  { path: 'admin/payments/:id', component: AdminPaymentDetail, canActivate: [AdminGuard] },
  { path: 'admin/users', component: AdminUsers, canActivate: [AdminGuard] },

  { path: '**', redirectTo: '' }
];
