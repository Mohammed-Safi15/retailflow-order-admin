import { Component, Input } from '@angular/core';

const BADGE_CLASSES: Record<string, string> = {
  PENDING: 'bg-warning-50 text-warning-600',
  CONFIRMED: 'bg-teal/10 text-teal-dark',
  SHIPPED: 'bg-sky text-navy',
  DELIVERED: 'bg-success-50 text-success-600',
  CANCELLED: 'bg-error-50 text-error-600',
  ACTIVE: 'bg-success-50 text-success-600',
  INACTIVE: 'bg-gray-100 text-gray-600',
};

@Component({
  selector: 'app-status-badge',
  template: `
    <span
      class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-bold {{ badgeClass }}"
    >
      {{ value }}
    </span>
  `,
})
export class StatusBadge {
  @Input({ required: true }) value!: string;

  get badgeClass(): string {
    return BADGE_CLASSES[this.value] ?? 'bg-gray-100 text-gray-600';
  }
}
