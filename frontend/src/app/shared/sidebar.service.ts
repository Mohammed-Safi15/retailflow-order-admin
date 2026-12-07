import { Injectable, computed, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SidebarService {
  readonly expanded = signal(true);
  readonly mobileOpen = signal(false);
  readonly hovered = signal(false);

  readonly wide = computed(() => this.expanded() || this.mobileOpen() || this.hovered());

  toggle(): void {
    if (window.innerWidth >= 1280) {
      this.expanded.set(!this.expanded());
    } else {
      this.mobileOpen.set(!this.mobileOpen());
    }
  }

  closeMobile(): void {
    this.mobileOpen.set(false);
  }
}
