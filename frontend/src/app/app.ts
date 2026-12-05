import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ConfirmDialog } from './shared/confirm-dialog';

const LINKS = [
  { path: '/dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
  { path: '/categories', label: 'Categories', icon: 'bi-tags' },
  { path: '/products', label: 'Products', icon: 'bi-box-seam' },
  { path: '/customers', label: 'Customers', icon: 'bi-people' },
  { path: '/orders', label: 'Orders', icon: 'bi-receipt' },
];

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ConfirmDialog],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly links = LINKS;
}
