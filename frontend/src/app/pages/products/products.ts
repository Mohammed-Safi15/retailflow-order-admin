import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Product } from '../../models/models';
import { CategoryService } from '../../services/category.service';
import { ProductService } from '../../services/product.service';
import { AlertBanner } from '../../shared/alert-banner';
import { ConfirmService } from '../../shared/confirm.service';
import { StatusBadge } from '../../shared/status-badge';
import { Pagination } from '../../shared/pagination';
import { SafeHtmlPipe } from '../../shared/safe-html';
import { ICONS } from '../../shared/icons';
import { fieldErrorText, showFieldError } from '../../shared/form-validation';

export const LOW_STOCK = 5;
const PAGE_SIZE = 8;

@Component({
  selector: 'app-products',
  imports: [ReactiveFormsModule, RouterLink, DecimalPipe, AlertBanner, StatusBadge, Pagination, SafeHtmlPipe],
  templateUrl: './products.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsPage {
  private readonly fb = inject(FormBuilder);
  private readonly confirm = inject(ConfirmService);
  protected readonly products = inject(ProductService);
  protected readonly categories = inject(CategoryService);
  protected readonly icons = ICONS;

  protected readonly search = signal('');
  protected readonly categoryFilter = signal<number | null>(null);
  protected readonly statusFilter = signal('');
  protected readonly page = signal(1);
  protected readonly pageSize = PAGE_SIZE;
  protected readonly editingId = signal<number | null>(null);
  protected readonly submitAttempted = signal(false);

  protected readonly form = this.fb.group({
    sku: ['', [Validators.required, Validators.maxLength(50)]],
    productName: ['', [Validators.required, Validators.maxLength(150)]],
    categoryId: [null as number | null, Validators.required],
    unitPrice: [null as number | null, [Validators.required, Validators.min(0.01)]],
    stockQuantity: [0, [Validators.required, Validators.min(0)]],
    description: ['', Validators.maxLength(500)],
    active: [true],
  });

  protected readonly filtered = computed<Product[]>(() => {
    const term = this.search().trim().toLowerCase();
    const categoryId = this.categoryFilter();
    const active = this.statusFilter();
    return this.products.items().filter((p) => {
      if (active === 'ACTIVE' && !p.active) return false;
      if (active === 'INACTIVE' && p.active) return false;
      if (categoryId !== null && p.category?.categoryId !== categoryId) return false;
      if (!term) return true;
      return p.productName.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term);
    });
  });

  protected readonly paged = computed(() => {
    const start = (this.page() - 1) * PAGE_SIZE;
    return this.filtered().slice(start, start + PAGE_SIZE);
  });

  constructor() {
    this.categories.refresh().subscribe();
    this.products.refresh().subscribe();
  }

  protected onCategoryFilter(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.categoryFilter.set(value ? Number(value) : null);
    this.page.set(1);
  }

  protected isLowStock(product: Product): boolean {
    return product.stockQuantity <= LOW_STOCK;
  }

  protected startEdit(product: Product): void {
    this.editingId.set(product.productId);
    this.submitAttempted.set(false);
    this.form.patchValue({
      sku: product.sku,
      productName: product.productName,
      categoryId: product.category?.categoryId ?? null,
      unitPrice: product.unitPrice,
      stockQuantity: product.stockQuantity,
      description: product.description ?? '',
      active: product.active,
    });
  }

  protected cancelEdit(): void {
    this.editingId.set(null);
    this.submitAttempted.set(false);
    this.form.reset({
      sku: '',
      productName: '',
      categoryId: null,
      unitPrice: null,
      stockQuantity: 0,
      description: '',
      active: true,
    });
  }

  protected save(): void {
    this.submitAttempted.set(true);
    if (this.form.invalid) return;

    const { categoryId, ...values } = this.form.value;
    const body = { ...values, category: { categoryId: categoryId as number } } as Partial<Product>;

    const id = this.editingId();
    const request = id === null ? this.products.create(body) : this.products.update(id, body);
    request.subscribe({
      next: () => this.cancelEdit(),
      error: () => undefined,
    });
  }

  protected toggleActive(product: Product): void {
    this.products.update(product.productId, { ...product, active: !product.active }).subscribe();
  }

  protected async remove(product: Product): Promise<void> {
    if (
      !(await this.confirm.ask(
        'Delete product',
        `Delete "${product.productName}" (${product.sku})? Products referenced by orders must be deactivated instead.`,
      ))
    ) {
      return;
    }
    this.products.remove(product.productId).subscribe();
  }

  protected showFieldError(name: string): boolean {
    return showFieldError(this.form, name, this.submitAttempted());
  }

  protected fieldErrorText(name: string): string {
    return fieldErrorText(this.form, name);
  }
}