import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Customer } from '../../models/models';
import { CustomerService } from '../../services/customer.service';
import { AlertBanner } from '../../shared/alert-banner';
import { fieldErrorText, showFieldError } from '../../shared/form-validation';

@Component({
  selector: 'app-customers',
  imports: [ReactiveFormsModule, RouterLink, AlertBanner],
  templateUrl: './customers.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomersPage {
  private readonly fb = inject(FormBuilder);
  protected readonly customers = inject(CustomerService);

  protected readonly search = signal('');
  protected readonly editingId = signal<number | null>(null);
  protected readonly submitAttempted = signal(false);

  protected readonly form = this.fb.group({
    customerCode: ['', [Validators.required, Validators.maxLength(30)]],
    fullName: ['', [Validators.required, Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    phone: ['', [Validators.maxLength(30), Validators.pattern(/^[0-9+\-\s]{7,30}$/)]],
    billingAddress: ['', Validators.maxLength(300)],
    shippingAddress: ['', Validators.maxLength(300)],
  });

  constructor() {
    this.customers.refresh().subscribe();
  }

  protected filtered(): Customer[] {
    const term = this.search().trim().toLowerCase();
    if (!term) return this.customers.items();
    return this.customers.items().filter(
      (c) =>
        c.fullName.toLowerCase().includes(term) ||
        c.customerCode.toLowerCase().includes(term) ||
        c.email.toLowerCase().includes(term),
    );
  }

  protected startEdit(customer: Customer): void {
    this.editingId.set(customer.customerId);
    this.submitAttempted.set(false);
    this.form.patchValue({
      customerCode: customer.customerCode,
      fullName: customer.fullName,
      email: customer.email,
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

  protected showFieldError(name: string): boolean {
    return showFieldError(this.form, name, this.submitAttempted());
  }

  protected fieldErrorText(name: string): string {
    return fieldErrorText(this.form, name);
  }
}
