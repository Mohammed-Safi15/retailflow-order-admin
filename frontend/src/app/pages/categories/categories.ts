import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Category } from '../../models/models';
import { CategoryService } from '../../services/category.service';
import { AlertBanner } from '../../shared/alert-banner';
import { ConfirmService } from '../../shared/confirm.service';
import { StatusBadge } from '../../shared/status-badge';
import { fieldErrorText, showFieldError } from '../../shared/form-validation';

@Component({
  selector: 'app-categories',
  imports: [ReactiveFormsModule, RouterLink, AlertBanner, StatusBadge],
  templateUrl: './categories.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoriesPage {
  private readonly fb = inject(FormBuilder);
  private readonly confirm = inject(ConfirmService);
  protected readonly categories = inject(CategoryService);

  protected readonly search = signal('');
  protected readonly editingId = signal<number | null>(null);
  protected readonly submitAttempted = signal(false);

  protected readonly form = this.fb.group({
    categoryName: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', Validators.maxLength(500)],
    active: [true],
  });

  constructor() {
    this.categories.refresh().subscribe();
  }

  protected filtered(): Category[] {
    const term = this.search().trim().toLowerCase();
    const list = this.categories.items();
    if (!term) return list;
    return list.filter(
      (c) => c.categoryName.toLowerCase().includes(term) || (c.description ?? '').toLowerCase().includes(term),
    );
  }

  protected startEdit(category: Category): void {
    this.editingId.set(category.categoryId);
    this.submitAttempted.set(false);
    this.form.patchValue({
      categoryName: category.categoryName,
      description: category.description ?? '',
      active: category.active,
    });
  }

  protected cancelEdit(): void {
    this.editingId.set(null);
    this.submitAttempted.set(false);
    this.form.reset({ categoryName: '', description: '', active: true });
  }

  protected save(): void {
    this.submitAttempted.set(true);
    if (this.form.invalid) return;

    const body = this.form.value as Partial<Category>;
    const id = this.editingId();
    const request = id === null ? this.categories.create(body) : this.categories.update(id, body);
    request.subscribe({
      next: () => this.cancelEdit(),
      error: () => undefined,
    });
  }

  protected toggleActive(category: Category): void {
    this.categories
      .update(category.categoryId, { ...category, active: !category.active })
      .subscribe();
  }

  protected async remove(category: Category): Promise<void> {
    if (!(await this.confirm.ask('Delete category', `Delete "${category.categoryName}"? This cannot be undone.`))) {
      return;
    }
    this.categories.remove(category.categoryId).subscribe();
  }

  protected showFieldError(name: string): boolean {
    return showFieldError(this.form, name, this.submitAttempted());
  }

  protected fieldErrorText(name: string): string {
    return fieldErrorText(this.form, name);
  }
}
