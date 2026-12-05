import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-alert-banner',
  template: `
    @if (loading) {
      <div class="d-flex align-items-center gap-2 text-body-secondary py-3" role="status">
        <span class="spinner-border spinner-border-sm"></span>
        <span>Loading…</span>
      </div>
    }
    @if (error) {
      <div class="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
        <span>{{ error }}</span>
        <button type="button" class="btn-close" aria-label="Dismiss" (click)="dismissed.emit()"></button>
      </div>
    }
  `,
})
export class AlertBanner {
  @Input() loading = false;
  @Input() error: string | null = null;
  @Output() dismissed = new EventEmitter<void>();
}
