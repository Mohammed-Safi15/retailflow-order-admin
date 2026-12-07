import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Customer } from '../../models/models';
import { CustomerService } from '../../services/customer.service';
import { AlertBanner } from '../../shared/alert-banner';
import { ConfirmService } from '../../shared/confirm.service';
import { Pagination } from '../../shared/pagination';
import { SafeHtmlPipe } from '../../shared/safe-html';
import { ICONS } from '../../shared/icons';
import { fieldErrorText, showFieldError } from '../../shared/form-validation';

const PAGE_SIZE = 10;

@Component({
  selector: 'app-customers',
  imports: [ReactiveFormsModule, RouterLink, AlertBanner, Pagination, SafeHtmlPipe],
  templateUrl: './customers.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomersPage {
  private readonly fb = inject(FormBuilder);
  private readonly confirm = inject(ConfirmService);
  protected readonly customers = inject(CustomerService);
  protected readonly icons = ICONS;

  protected readonly search = signal('');
  protected readonly page = signal(1);
  protected readonly pageSize = PAGE_SIZE;
  protected readonly editingId = signal<number | null>(null);
  protected readonly submitAttempted = signal(false);

  protected readonly form = this.fb.group({
    customerCode: ['', [Validators.required, Validators.maxLength(20)]],
    fullName: ['', [Validators.required, Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    phone: ['', Validators.maxLength(30)],
    billingAddress: ['', Validators.maxLength(500)],
    shippingAddress: ['', Validators.maxLength(500)],
  });

  protected readonly filtered = computed<Customer[]>(() => {
    const term = this.search().trim().toLowerCase();
    const list = this.customers.items();
    if (!term) return list;
    return list.filter(
      (c) =>
        c.fullName.toLowerCase().includes(term) ||
        c.customerCode.toLowerCase().includes(term) ||
        (c.email ?? '').toLowerCase().includes(term),
    );
  });

  protected readonly paged = computed(() => {
    const start = (this.page() - 1) * PAGE_SIZE;
    return this.filtered().slice(start, start + PAGE_SIZE);
  });

  constructor() {
    this.customers.refresh().subscribe();
  }

  protected startEdit(customer: Customer): void {
    this.editingId.set(customer.customerId);
    this.submitAttempted.set(false);
    this.form.patchValue({
      customerCode: customer.customerCode,
      fullName: customer.fullName,
      email: customer.email ?? '',
      phone: customer.phone ?? '',
      billingAddress: customer.billingAddress ?? '',
      shippingAddress: customer.shippingAddress ?? '',
    });
  }

  protected cancelEdit(): void {
    this.editingId.set(null);
    this.submitAttempted.set(false);
    this.form.reset({
      customerCode: '',
      fullName: '',
      email: '',
      phone: '',
      billingAddress: '',
      shippingAddress: '',
    });
  }

  protected save(): void {
    this.submitAttempted.set(true);
    if (this.form.invalid) return;

    const body = this.form.value as Partial<Customer>;
    const id = this.editingId();
    const request = id === null ? this.customers.create(body) : this.customers.update(id, body);
    request.subscribe({
      next: () => this.cancelEdit(),
      error: () => undefined,
    });
  }

  protected async remove(customer: Customer): Promise<void> {
    if (!(await this.confirm.ask('Delete customer', `Delete "${customer.fullName}"? This cannot be undone.`))) {
      return;
    }
    this.customers.remove(customer.customerId).subscribe();
  }

  protected showFieldError(name: string): boolean {
    return showFieldError(this.form, name, this.submitAttempted());
  }

  protected fieldErrorText(name: string): string {
    return fieldErrorText(this.form, name);
  }
}
