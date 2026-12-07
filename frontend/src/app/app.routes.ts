import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.DashboardPage) },
  { path: 'categories', loadComponent: () => import('./pages/categories/categories').then((m) => m.CategoriesPage) },
  { path: 'categories/:id', loadComponent: () => import('./pages/categories/category-detail').then((m) => m.CategoryDetailPage) },
  { path: 'products', loadComponent: () => import('./pages/products/products').then((m) => m.ProductsPage) },
  { path: 'products/:id', loadComponent: () => import('./pages/products/product-detail').then((m) => m.ProductDetailPage) },
  { path: 'customers', loadComponent: () => import('./pages/customers/customers').then((m) => m.CustomersPage) },
  { path: 'customers/:id', loadComponent: () => import('./pages/customers/customer-detail').then((m) => m.CustomerDetailPage) },
  { path: 'orders', loadComponent: () => import('./pages/orders/orders').then((m) => m.OrdersPage) },
  { path: 'orders/new', loadComponent: () => import('./pages/orders/orders').then((m) => m.OrdersPage) },
  { path: 'orders/:id', loadComponent: () => import('./pages/orders/order-detail').then((m) => m.OrderDetailPage) },
  { path: 'dev-tools', loadComponent: () => import('./pages/dev-tools/dev-tools').then((m) => m.DevToolsPage) },
];
