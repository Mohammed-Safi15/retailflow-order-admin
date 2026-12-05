import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { SalesOrder } from '../../models/models';
import { CategoryService } from '../../services/category.service';
import { CustomerService } from '../../services/customer.service';
import { OrderService } from '../../services/order.service';
import { ProductService } from '../../services/product.service';
import { apiErrorMessage } from '../../services/rest-resource';
import { AlertBanner } from '../../shared/alert-banner';
import { StatusBadge } from '../../shared/status-badge';

interface Stat {
  label: string;
  value: number;
  icon: string;
  money: boolean;
}

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DatePipe, DecimalPipe, AlertBanner, StatusBadge],
  templateUrl: './dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {
  private readonly categories = inject(CategoryService);
  private readonly products = inject(ProductService);
  private readonly customers = inject(CustomerService);
  private readonly orders = inject(OrderService);

  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  protected readonly cards = computed<Stat[]>(() => {
    const allOrders = this.orders.items();
    const revenue = allOrders
      .filter((o) => o.orderStatus !== 'CANCELLED')
      .reduce((sum, o) => sum + o.grandTotal, 0);

    return [
      { label: 'Total categories', value: this.categories.items().length, icon: 'bi-tags', money: false },
      { label: 'Active products', value: this.products.items().filter((p) => p.active).length, icon: 'bi-box-seam', money: false },
      { label: 'Total customers', value: this.customers.items().length, icon: 'bi-people', money: false },
      { label: 'Total orders', value: allOrders.length, icon: 'bi-receipt', money: false },
      { label: 'Pending orders', value: allOrders.filter((o) => o.orderStatus === 'PENDING').length, icon: 'bi-hourglass-split', money: false },
      { label: 'Cumulative sales', value: revenue, icon: 'bi-cash-stack', money: true },
    ];
  });

  protected readonly recentOrders = computed<SalesOrder[]>(() =>
    [...this.orders.items()].sort((a, b) => b.orderId - a.orderId).slice(0, 10),
  );

  constructor() {
    forkJoin({
      categories: this.categories.refresh(),
      products: this.products.refresh(),
      customers: this.customers.refresh(),
      orders: this.orders.refresh(),
    }).subscribe({
      next: () => this.loading.set(false),
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.error.set(apiErrorMessage(err));
      },
    });
  }
}
