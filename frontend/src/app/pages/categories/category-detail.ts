import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Category, Product } from '../../models/models';
import { CategoryService } from '../../services/category.service';
import { ProductService } from '../../services/product.service';
import { apiErrorMessage } from '../../services/rest-resource';
import { AlertBanner } from '../../shared/alert-banner';
import { ConfirmService } from '../../shared/confirm.service';
import { StatusBadge } from '../../shared/status-badge';
import { SafeHtmlPipe } from '../../shared/safe-html';
import { ICONS } from '../../shared/icons';

@Component({
  selector: 'app-category-detail',
  imports: [RouterLink, AlertBanner, StatusBadge, DecimalPipe, SafeHtmlPipe],
  templateUrl: './category-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryDetailPage {
  private readonly router = inject(Router);
  private readonly confirm = inject(ConfirmService);
  protected readonly categories = inject(CategoryService);
  protected readonly products = inject(ProductService);
  protected readonly icons = ICONS;

  protected readonly category = signal<Category | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  protected readonly categoryProducts = computed<Product[]>(() => {
    const category = this.category();
    if (!category) return [];
    return this.products.items().filter((p) => p.category?.categoryId === category.categoryId);
  });

  protected readonly stockValue = computed(
    () => this.categoryProducts().reduce((sum, p) => sum + p.unitPrice * p.stockQuantity, 0),
  );

  constructor() {
    const id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
    this.products.refresh().subscribe();
    this.categories.find(id).subscribe({
      next: (category) => {
        this.category.set(category);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(apiErrorMessage(err));
      },
    });
  }

  protected toggleActive(): void {
    const category = this.category();
    if (!category) return;
    this.categories.update(category.categoryId, { ...category, active: !category.active }).subscribe({
      next: (updated) => this.category.set(updated),
    });
  }

  protected async remove(): Promise<void> {
    const category = this.category();
    if (!category) return;
    if (!(await this.confirm.ask('Delete category', `Delete "${category.categoryName}"? This cannot be undone.`))) {
      return;
    }
    this.categories.remove(category.categoryId).subscribe({
      next: () => this.router.navigate(['/categories']),
    });
  }
}
