import { Component, Input } from '@angular/core';

const BADGE_CLASSES: Record<string, string> = {
  PENDING: 'text-bg-warning',
  CONFIRMED: 'text-bg-primary',
  SHIPPED: 'text-bg-info',
  DELIVERED: 'text-bg-success',
  CANCELLED: 'text-bg-danger',
  ACTIVE: 'text-bg-success',
  INACTIVE: 'text-bg-secondary',
};

@Component({
  selector: 'app-status-badge',
  template: `<span class="badge rounded-pill {{ badgeClass }}">{{ value }}</span>`,
})
export class StatusBadge {
  @Input({ required: true }) value!: string;

  get badgeClass(): string {
    return BADGE_CLASSES[this.value] ?? 'text-bg-secondary';
  }
}
