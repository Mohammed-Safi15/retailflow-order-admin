import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe, TitleCasePipe } from '@angular/common';
import { OrderItem, OrderStatus, SalesOrder } from '../../models/models';
import { OrderItemService } from '../../services/order-item.service';
import { OrderService } from '../../services/order.service';
import { ProductService } from '../../services/product.service';
import { apiErrorMessage } from '../../services/rest-resource';
import { AlertBanner } from '../../shared/alert-banner';
import { ConfirmService } from '../../shared/confirm.service';
import { InvoiceSheet } from '../../shared/invoice-sheet/invoice-sheet';
import { StatusBadge } from '../../shared/status-badge';
import { fieldErrorText, showFieldError } from '../../shared/form-validation';
import { SafeHtmlPipe } from '../../shared/safe-html';
import { ICONS } from '../../shared/icons';

const NEXT_STATUS: Record<string, OrderStatus | undefined> = {
  PENDING: 'CONFIRMED',
  CONFIRMED: 'SHIPPED',
  SHIPPED: 'DELIVERED',
};

@Component({
  selector: 'app-order-detail',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    AlertBanner,
    StatusBadge,
    DecimalPipe,
    DatePipe,
    TitleCasePipe,
    SafeHtmlPipe,
    InvoiceSheet,
  ],
  templateUrl: './order-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderDetailPage {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly confirm = inject(ConfirmService);
  protected readonly orders = inject(OrderService);
  protected readonly lineItems = inject(OrderItemService);
  private readonly products = inject(ProductService);
  protected readonly icons = ICONS;

  protected readonly order = signal<SalesOrder | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly submitAttempted = signal(false);

  protected readonly form = this.fb.group({
    productId: [null as number | null, Validators.required],
    quantity: [1, [Validators.required, Validators.min(1)]],
  });

  protected readonly pending = computed(() => this.order()?.orderStatus === 'PENDING');

  protected readonly activeProducts = computed(() => this.products.items().filter((p) => p.active));

  private readonly orderId = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));

  constructor() {
    this.products.refresh().subscribe();
    this.reload();
  }

  private reload(): void {
    this.orders.find(this.orderId).subscribe({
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

  protected showFieldError(name: string): boolean {
    return showFieldError(this.form, name, this.submitAttempted());
  }

  protected fieldErrorText(name: string): string {
    return fieldErrorText(this.form, name);
  }

  protected stockOf(productId: unknown): number {
    return this.activeProducts().find((p) => p.productId === productId)?.stockQuantity ?? 0;
  }

  protected unitPriceOf(productId: unknown): number {
    return this.activeProducts().find((p) => p.productId === productId)?.unitPrice ?? 0;
  }

  protected addLine(): void {
    const order = this.order();
    const productId = this.form.controls['productId'].value;
    const quantity = this.form.controls['quantity'].value;
    this.submitAttempted.set(true);
    if (!order || this.form.invalid || productId === null || quantity === null) return;

    this.lineItems.createLine(order.orderId, productId, quantity).subscribe({
      next: () => {
        this.form.reset({ productId: null, quantity: 1 });
        this.submitAttempted.set(false);
        this.reload();
      },
      error: (err) => this.error.set(apiErrorMessage(err)),
    });
  }

  protected changeQuantity(item: OrderItem, input: HTMLInputElement): void {
    const quantity = Number(input.value);
    if (!Number.isInteger(quantity) || quantity < 1) {
      input.value = String(item.quantity);
      return;
    }
    if (quantity === item.quantity) return;

    this.lineItems.changeQuantity(item.orderItemId, quantity).subscribe({
      next: () => this.reload(),
      error: (err) => {
        input.value = String(item.quantity);
        this.error.set(apiErrorMessage(err));
      },
    });
  }

  protected async removeLine(item: OrderItem): Promise<void> {
    const name = item.product?.productName ?? 'this line';
    if (!(await this.confirm.ask('Remove line item', `Remove ${name} from this order? Totals will be recalculated.`))) {
      return;
    }
    this.lineItems.remove(item.orderItemId).subscribe({
      next: () => this.reload(),
      error: (err) => this.error.set(apiErrorMessage(err)),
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