import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Product } from '../../models/models';
import { ProductService } from '../../services/product.service';
import { LOW_STOCK } from './products';
import { apiErrorMessage } from '../../services/rest-resource';
import { AlertBanner } from '../../shared/alert-banner';
import { ConfirmService } from '../../shared/confirm.service';
import { StatusBadge } from '../../shared/status-badge';
import { SafeHtmlPipe } from '../../shared/safe-html';
import { ICONS } from '../../shared/icons';

@Component({
  selector: 'app-product-detail',
  imports: [RouterLink, DecimalPipe, AlertBanner, StatusBadge, SafeHtmlPipe],
  templateUrl: './product-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetailPage {
  private readonly router = inject(Router);
  private readonly confirm = inject(ConfirmService);
  protected readonly products = inject(ProductService);
  protected readonly icons = ICONS;

  protected readonly product = signal<Product | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly lowStock = LOW_STOCK;

  constructor() {
    const id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
    this.products.find(id).subscribe({
      next: (product) => {
        this.product.set(product);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(apiErrorMessage(err));
      },
    });
  }

  protected toggleActive(): void {
    const product = this.product();
    if (!product) return;
    this.products.update(product.productId, { ...product, active: !product.active }).subscribe({
      next: (updated) => this.product.set(updated),
    });
  }

  protected async remove(): Promise<void> {
    const product = this.product();
    if (!product) return;
    if (!(await this.confirm.ask('Delete product', `Delete "${product.productName}" (${product.sku})? Products referenced by orders must be deactivated instead.`))) {
      return;
    }
    this.products.remove(product.productId).subscribe({
      next: () => this.router.navigate(['/products']),
    });
  }
}
