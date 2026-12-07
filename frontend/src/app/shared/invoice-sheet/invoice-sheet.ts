import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { SalesOrder } from '../../models/models';
import { ICONS } from '../icons';
import { SafeHtmlPipe } from '../safe-html';

@Component({
  selector: 'app-invoice-sheet',
  imports: [DatePipe, DecimalPipe, SafeHtmlPipe],
  templateUrl: './invoice-sheet.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvoiceSheet {
  readonly order = input.required<SalesOrder>();
  protected readonly icons = ICONS;

  protected readonly error = signal<string | null>(null);
  protected readonly exporting = signal(false);

  protected readonly lines = computed(() => this.order()?.items ?? []);

  print(): void {
    window.print();
  }

  async downloadPdf(): Promise<void> {
    const order = this.order();
    const element = document.getElementById('printable-invoice');
    if (!element || this.exporting()) return;

    this.exporting.set(true);
    this.error.set(null);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')]);
      const canvas = await html2canvas(element, { scale: 2, backgroundColor: '#ffffff' });

      const image = canvas.toDataURL('image/jpeg', 0.95);
      const alias = `invoice-${order.orderNumber}`;
      const doc = new jsPDF({ unit: 'pt', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const sheetHeight = (canvas.height * pageWidth) / canvas.width;
      doc.addImage(image, 'JPEG', 0, 0, pageWidth, sheetHeight, alias, 'FAST');

      // Long orders spill onto extra pages instead of being squeezed onto one.
      for (let offset = pageHeight; offset < sheetHeight; offset += pageHeight) {
        doc.addPage();
        doc.addImage(image, 'JPEG', 0, -offset, pageWidth, sheetHeight, alias, 'FAST');
      }

      doc.save(`Invoice-${order.orderNumber}.pdf`);
    } catch (err) {
      this.error.set(err instanceof Error ? `PDF export failed: ${err.message}` : 'PDF export failed.');
    } finally {
      this.exporting.set(false);
    }
  }
}
