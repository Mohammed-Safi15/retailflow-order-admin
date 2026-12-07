import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Customer, SalesOrder } from '../../models/models';
import { CustomerService } from '../../services/customer.service';
import { OrderService } from '../../services/order.service';
import { apiErrorMessage } from '../../services/rest-resource';
import { AlertBanner } from '../../shared/alert-banner';
import { StatusBadge } from '../../shared/status-badge';
import { SafeHtmlPipe } from '../../shared/safe-html';
import { ICONS } from '../../shared/icons';

@Component({
  selector: 'app-customer-detail',
  imports: [RouterLink, AlertBanner, StatusBadge, DatePipe, DecimalPipe, SafeHtmlPipe],
  templateUrl: './customer-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerDetailPage {
  protected readonly customers = inject(CustomerService);
  protected readonly orders = inject(OrderService);
  protected readonly icons = ICONS;

  protected readonly customer = signal<Customer | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  protected readonly customerOrders = computed<SalesOrder[]>(() => {
    const customer = this.customer();
    if (!customer) return [];
    return this.orders.items()
      .filter((order) => order.customer?.customerId === customer.customerId)
      .sort((a, b) => b.orderDate.localeCompare(a.orderDate));
  });

  protected readonly ordersTotal = computed(
    () => this.customerOrders().reduce((sum, order) => sum + order.grandTotal, 0),
  );

  constructor() {
    const id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
    this.orders.refresh().subscribe();
    this.customers.find(id).subscribe({
      next: (customer) => {
        this.customer.set(customer);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(apiErrorMessage(err));
      },
    });
  }
}
