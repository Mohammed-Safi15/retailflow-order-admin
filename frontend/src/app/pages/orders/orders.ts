import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormBuilder, FormArray, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CustomerService } from '../../services/customer.service';
import { OrderService } from '../../services/order.service';
import { ProductService } from '../../services/product.service';
import { AlertBanner } from '../../shared/alert-banner';
import { showFieldError } from '../../shared/form-validation';
import { StatusBadge } from '../../shared/status-badge';

const ERROR_TEXT: Record<string, string> = {
  required: 'Required.',
  min: 'Quantity must be at least 1.',
};

@Component({
  selector: 'app-orders',
  imports: [ReactiveFormsModule, RouterLink, DatePipe, DecimalPipe, AlertBanner, StatusBadge],
  templateUrl: './orders.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersPage {
  private readonly fb = inject(FormBuilder);
  protected readonly orders = inject(OrderService);
  protected readonly customers = inject(CustomerService);
  protected readonly products = inject(ProductService);

  protected readonly submitAttempted = signal(false);
  protected readonly creating = signal(false);

  protected readonly form = this.fb.group({
    customerId: [null as number | null, Validators.required],
    lines: this.fb.array([this.newLine()]),
  });

  protected readonly activeProducts = computed(() => this.products.items().filter((p) => p.active));

  constructor() {
    forkJoin([this.orders.refresh(), this.customers.refresh(), this.products.refresh()]).subscribe();
  }

  protected lineRows(): FormArray {
    return this.form.controls['lines'] as FormArray;
  }

  protected addLine(): void {
    this.lineRows().push(this.newLine());
  }

  protected removeLine(index: number): void {
    const rows = this.lineRows();
    if (rows.length > 1) rows.removeAt(index);
  }

  protected previewSubtotal(): number {
    return this.lineRows().controls.reduce((sum, row) => {
      const product = this.activeProducts().find((p) => p.productId === row.get('productId')?.value);
      const quantity = row.get('quantity')?.value ?? 0;
      return product ? sum + product.unitPrice * quantity : sum;
    }, 0);
  }

  protected createOrder(): void {
    this.submitAttempted.set(true);
    const customerId = this.form.controls['customerId'].value;
    const validRows = this.lineRows().controls.filter((row) => row.valid);
    if (customerId === null || validRows.length === 0) return;

    this.creating.set(true);
    this.orders.createForCustomer(customerId).subscribe({
      next: (order) =>
        this.orders
          .addItems(
            order.orderId,
            validRows.map((row) => row.get('productId')?.value as number),
            validRows.map((row) => row.get('quantity')?.value as number),
          )
          .subscribe({
            next: () => this.resetBuilder(),
            error: () => this.creating.set(false),
          }),
      error: () => this.creating.set(false),
    });
  }

  protected showFieldError(name: string): boolean {
    return showFieldError(this.form, name, this.submitAttempted());
  }

  protected showRowError(index: number, name: string): boolean {
    const control = this.lineRows().at(index).get(name);
    return !!control && control.invalid && (control.touched || this.submitAttempted());
  }

  protected rowErrorText(index: number, name: string): string {
    const errors = this.lineRows().at(index).get(name)?.errors;
    if (!errors) return '';
    return ERROR_TEXT[Object.keys(errors)[0]] ?? 'Invalid value.';
  }

  private resetBuilder(): void {
    this.creating.set(false);
    this.submitAttempted.set(false);
    this.form.controls['customerId'].reset(null);
    const rows = this.lineRows();
    while (rows.length > 0) rows.removeAt(0);
    rows.push(this.newLine());
  }

  private newLine() {
    return this.fb.group({
      productId: [null as number | null, Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
    });
  }
}
