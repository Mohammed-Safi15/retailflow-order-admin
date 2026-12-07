import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ConfirmDialog } from './shared/confirm-dialog';
import { ICONS } from './shared/icons';
import { SafeHtmlPipe } from './shared/safe-html';
import { SidebarService } from './shared/sidebar.service';

const LINKS = [
  { path: '/dashboard', label: 'Dashboard', icon: ICONS.dashboard },
  { path: '/categories', label: 'Categories', icon: ICONS.categories },
  { path: '/products', label: 'Products', icon: ICONS.products },
  { path: '/customers', label: 'Customers', icon: ICONS.customers },
  { path: '/orders', label: 'Orders', icon: ICONS.orders },
];

const DEV_LINKS = [
  { fragment: 'charts', label: 'Charts', icon: ICONS.dashboard },
  { fragment: 'invoice', label: 'Invoice preview', icon: ICONS.cash },
  { fragment: 'alerts', label: 'Alerts', icon: ICONS.clock },
  { fragment: 'badges', label: 'Badges', icon: ICONS.orders },
];

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ConfirmDialog, SafeHtmlPipe],
  selector: 'app-root',
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly sidebar = inject(SidebarService);
  protected readonly links = LINKS;
  protected readonly devLinks = DEV_LINKS;
  protected readonly logo = ICONS.logo;
  protected readonly menuIcon = ICONS.menu;
  protected readonly plusIcon = ICONS.plus;
}
