import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (totalPages() > 1) {
      <div class="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:px-6">
        <p class="text-[15px] font-medium text-gray-700">
          Page {{ currentPage() }} of {{ totalPages() }} · {{ totalItems() }} records
        </p>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="btn-secondary px-3 py-2 text-xs"
            [disabled]="currentPage() === 1"
            (click)="pageChange.emit(currentPage() - 1)"
          >
            Previous
          </button>
          @for (page of pages(); track page) {
            <button
              type="button"
              class="size-9 rounded-lg text-sm font-medium transition"
              [class]="page === currentPage() ? 'bg-navy text-white' : 'text-gray-600 hover:bg-gray-100'"
              (click)="pageChange.emit(page)"
            >
              {{ page }}
            </button>
          }
          <button
            type="button"
            class="btn-secondary px-3 py-2 text-xs"
            [disabled]="currentPage() === totalPages()"
            (click)="pageChange.emit(currentPage() + 1)"
          >
            Next
          </button>
        </div>
      </div>
    }
  `,
})
export class Pagination {
  readonly currentPage = input(1);
  readonly pageSize = input(10);
  readonly totalItems = input(0);
  readonly pageChange = output<number>();

  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.totalItems() / this.pageSize())));

  readonly pages = computed(() =>
    Array.from({ length: this.totalPages() }, (_, index) => index + 1),
  );
}
