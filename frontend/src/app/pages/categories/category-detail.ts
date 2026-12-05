import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Category } from '../../models/models';
import { CategoryService } from '../../services/category.service';
import { apiErrorMessage } from '../../services/rest-resource';
import { AlertBanner } from '../../shared/alert-banner';
import { ConfirmService } from '../../shared/confirm.service';
import { StatusBadge } from '../../shared/status-badge';

@Component({
  selector: 'app-category-detail',
  imports: [RouterLink, AlertBanner, StatusBadge],
  templateUrl: './category-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryDetailPage {
  private readonly router = inject(Router);
  private readonly confirm = inject(ConfirmService);
  protected readonly categories = inject(CategoryService);

  protected readonly category = signal<Category | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  constructor() {
    const id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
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
