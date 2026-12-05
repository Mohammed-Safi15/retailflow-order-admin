import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe, TitleCasePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { OrderStatus, SalesOrder } from '../../models/models';
import { OrderService } from '../../services/order.service';
import { ProductService } from '../../services/product.service';
import { apiErrorMessage } from '../../services/rest-resource';
import { AlertBanner } from '../../shared/alert-banner';
import { ConfirmService } from '../../shared/confirm.service';
import { StatusBadge } from '../../shared/status-badge';

const NEXT_STATUS: Record<string, OrderStatus | undefined> = {
  PENDING: 'CONFIRMED',
  CONFIRMED: 'SHIPPED',
  SHIPPED: 'DELIVERED',
};

@Component({
  selector: 'app-order-detail',
  imports: [RouterLink, DatePipe, DecimalPipe, TitleCasePipe, AlertBanner, StatusBadge],
  templateUrl: './order-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderDetailPage {
  private readonly router = inject(Router);
  private readonly confirm = inject(ConfirmService);
  protected readonly orders = inject(OrderService);
  private readonly products = inject(ProductService);

  protected readonly order = signal<SalesOrder | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  constructor() {
    const id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
    this.orders.find(id).subscribe({
      next: (order) => {
        this.order.set(order);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(apiErrorMessage(err));
      },
    });
  }

  protected nextStatus(): OrderStatus | undefined {
    return NEXT_STATUS[this.order()?.orderStatus ?? ''];
  }

  protected async move(status: OrderStatus): Promise<void> {
    const order = this.order();
    if (!order) return;
    if (!(await this.confirm.ask('Change order status', this.confirmMessage(order, status)))) {
      return;
    }
    this.orders.updateStatus(order.orderId, status).subscribe({
      next: (updated) => {
        this.order.set(updated);
        this.products.refresh().subscribe();
      },
      error: (err) => this.error.set(apiErrorMessage(err)),
    });
  }

  private confirmMessage(order: SalesOrder, status: OrderStatus): string {
    const from = order.orderStatus;
    if (status === 'CONFIRMED') return `Move ${order.orderNumber} to CONFIRMED? Stock will be deducted from each product.`;
    if (from === 'CONFIRMED' || from === 'SHIPPED' || from === 'DELIVERED') {
      return `Move ${order.orderNumber} from ${from} to ${status}? Stock held by this order is restored.`;
    }
    return `Move ${order.orderNumber} from ${from} to ${status}?`;
  }

  protected async deleteOrder(): Promise<void> {
    const order = this.order();
    if (!order) return;
    if (!(await this.confirm.ask('Delete order', `Delete ${order.orderNumber}? This cannot be undone.`))) {
      return;
    }
    this.orders.remove(order.orderId).subscribe({
      next: () => this.router.navigate(['/orders']),
      error: (err) => this.error.set(apiErrorMessage(err)),
    });
  }
}
