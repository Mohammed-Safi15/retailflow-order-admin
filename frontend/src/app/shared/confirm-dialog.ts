import { Component, inject } from '@angular/core';
import { ConfirmService } from './confirm.service';

@Component({
  selector: 'app-confirm-dialog',
  template: `
    @if (confirm.request(); as request) {
      <div class="modal d-block" tabindex="-1" role="dialog" aria-modal="true">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">{{ request.title }}</h5>
              <button type="button" class="btn-close" aria-label="Cancel" (click)="confirm.answer(false)"></button>
            </div>
            <div class="modal-body">{{ request.message }}</div>
            <div class="modal-footer">
              <button type="button" class="btn btn-outline-secondary" (click)="confirm.answer(false)">Cancel</button>
              <button type="button" class="btn btn-danger" (click)="confirm.answer(true)">Confirm</button>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-backdrop show"></div>
    }
  `,
})
export class ConfirmDialog {
  protected readonly confirm = inject(ConfirmService);
}
