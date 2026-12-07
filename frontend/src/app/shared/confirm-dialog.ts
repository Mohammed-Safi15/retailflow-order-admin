import { Component, inject } from '@angular/core';
import { ConfirmService } from './confirm.service';

@Component({
  selector: 'app-confirm-dialog',
  template: `
    @if (confirm.request(); as request) {
      <div class="fixed inset-0 z-99999 flex items-center justify-center overflow-y-auto p-4" role="dialog" aria-modal="true">
        <div class="absolute inset-0 bg-black/50 backdrop-blur-xs" (click)="confirm.answer(false)"></div>
        <div class="relative z-10 my-auto w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-theme-lg sm:p-8">
          <button
            type="button"
            class="absolute end-3 top-3 flex size-9 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
            aria-label="Cancel"
            (click)="confirm.answer(false)"
          >
            ✕
          </button>
          <h2 class="text-title-sm border-b-2 border-navy pb-2 font-bold text-ink">{{ request.title }}</h2>
          <p class="mt-2 text-[15px] font-medium text-gray-700">{{ request.message }}</p>
          <div class="mt-6 flex justify-end gap-3">
            <button type="button" class="btn-secondary" (click)="confirm.answer(false)">Cancel</button>
            <button type="button" class="btn-danger" (click)="confirm.answer(true)">Confirm</button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmDialog {
  protected readonly confirm = inject(ConfirmService);
}
