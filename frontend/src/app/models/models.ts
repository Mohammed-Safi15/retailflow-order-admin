export interface Category {
  categoryId: number;
  categoryName: string;
  description?: string;
  active: boolean;
}

export interface Product {
  productId: number;
  sku: string;
  productName: string;
  category: Category;
  unitPrice: number;
  stockQuantity: number;
  description?: string;
  active: boolean;
}

export interface Customer {
  customerId: number;
  customerCode: string;
  fullName: string;
  email: string;
  phone?: string;
  billingAddress?: string;
  shippingAddress?: string;
}

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface OrderItem {
  orderItemId: number;
  product: Product;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface SalesOrder {
  orderId: number;
  orderNumber: string;
  customer: Customer;
  orderDate: string;
  orderStatus: OrderStatus;
  subtotal: number;
  taxAmount: number;
  grandTotal: number;
  items: OrderItem[];
}
