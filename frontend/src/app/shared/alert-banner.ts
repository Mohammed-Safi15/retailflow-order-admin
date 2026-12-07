import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ICONS } from './icons';
import { SafeHtmlPipe } from './safe-html';

@Component({
  selector: 'app-alert-banner',
  imports: [SafeHtmlPipe],
  template: `
    @if (loading) {
      <div class="flex items-center gap-2 py-3 text-[15px] font-medium text-gray-700" role="status">
        <span class="size-4 animate-spin rounded-full border-2 border-teal border-t-transparent"></span>
        <span>Loading…</span>
      </div>
    }
    @if (error) {
      <div
        class="flex items-center justify-between gap-3 rounded-xl border border-error-100 bg-error-50 px-4 py-3 text-sm font-medium text-error-600"
        role="alert"
      >
        <span>{{ error }}</span>
        <button
          type="button"
          class="flex size-7 shrink-0 items-center justify-center rounded-full text-error-500 transition hover:bg-error-100"
          aria-label="Dismiss"
          (click)="dismissed.emit()"
        >
          <span class="flex size-4 shrink-0 items-center justify-center rounded-full"
            [innerHTML]="icons.close | safeHtml"
          ></span>
        </button>
      </div>
    }
  `,
})
export class AlertBanner {
  protected readonly icons = ICONS;
  @Input() loading = false;
  @Input() error: string | null = null;
  @Output() dismissed = new EventEmitter<void>();
}
