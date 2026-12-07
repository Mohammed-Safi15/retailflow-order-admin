import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import {
  ApexChart,
  ApexNonAxisChartSeries,
  ApexAxisChartSeries,
  ApexFill,
  ApexLegend,
  ChartComponent,
} from 'ng-apexcharts';
import { SalesOrder } from '../../models/models';
import { CustomerService } from '../../services/customer.service';
import { OrderService } from '../../services/order.service';
import { AlertBanner } from '../../shared/alert-banner';
import { InvoiceSheet } from '../../shared/invoice-sheet/invoice-sheet';
import { StatusBadge } from '../../shared/status-badge';
import { Pagination } from '../../shared/pagination';
import { SafeHtmlPipe } from '../../shared/safe-html';
import { ICONS } from '../../shared/icons';

@Component({
  selector: 'app-dev-tools',
  imports: [RouterLink, DatePipe, AlertBanner, StatusBadge, Pagination, SafeHtmlPipe, ChartComponent, InvoiceSheet],
  templateUrl: './dev-tools.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DevToolsPage {
  private readonly orderService = inject(OrderService);
  protected readonly customers = inject(CustomerService);
  protected readonly icons = ICONS;

  protected readonly statuses = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'ACTIVE', 'INACTIVE'];

  protected readonly customerFilter = signal<number | ''>('');
  protected readonly orderFilter = signal<number | ''>('');

  protected readonly customersByName = computed(() =>
    [...this.customers.items()].sort((a, b) => a.fullName.localeCompare(b.fullName)),
  );

  protected readonly customerOrders = computed<SalesOrder[]>(() => {
    const customerId = this.customerFilter();
    return this.orderService
      .items()
      .filter((o) => (customerId === '' ? true : o.customer?.customerId === customerId))
      .sort((a, b) => b.orderId - a.orderId);
  });

  protected readonly invoiceOrder = computed<SalesOrder | undefined>(() => {
    const orders = this.customerOrders();
    const orderId = this.orderFilter();
    return orders.find((o) => o.orderId === orderId) ?? orders[0];
  });

  constructor() {
    forkJoin([this.customers.refresh(), this.orderService.refresh()]).subscribe({ error: () => {} });
  }

  protected pickCustomer(value: string): void {
    this.customerFilter.set(value === '' ? '' : Number(value));
    this.orderFilter.set('');
  }

  protected pickOrder(value: string): void {
    this.orderFilter.set(value === '' ? '' : Number(value));
  }

  protected readonly invoiceNotes = [
    'Live customer and order selectors',
    'Latest order selected automatically',
    'Unit prices snapshotted by the backend',
    'Automatic 18% tax calculation',
    'Print-ready A4 layout',
  ];

  protected readonly statusKey = [
    { status: 'PENDING', meaning: 'Editable draft' },
    { status: 'CONFIRMED', meaning: 'Stock reserved' },
    { status: 'SHIPPED', meaning: 'In transit' },
    { status: 'DELIVERED', meaning: 'Settled revenue' },
    { status: 'CANCELLED', meaning: 'Voided' },
  ];

  protected readonly alerts = [
    {
      tone: 'Success',
      message: 'Order ORD-2026-004 confirmed and stock reserved',
      classes: 'border-success-100 bg-success-50 text-success-600',
    },
    {
      tone: 'Warning',
      message: 'Low stock alert: SKU-BOOK-004 has 2 units remaining',
      classes: 'border-warning-100 bg-warning-50 text-warning-600',
    },
    {
      tone: 'Info',
      message: 'Confirmed orders are locked from line-item edits',
      classes: 'border-sky bg-sky-soft text-navy',
    },
    {
      tone: 'Error',
      message: 'HTTP 409 Conflict: Cannot delete product linked to historical orders',
      classes: 'border-error-100 bg-error-50 text-error-600',
    },
  ];

  protected readonly areaChart: ApexChart = {
    type: 'area',
    height: 240,
    toolbar: { show: false },
    fontFamily: 'inherit',
  };

  protected readonly areaSeries: ApexAxisChartSeries = [
    { name: 'Orders', data: [12, 18, 14, 22, 27, 21] },
    { name: 'Revenue', data: [8, 14, 11, 19, 24, 17] },
  ];

  protected readonly areaColors = ['#567C8D', '#C2853B'];

  protected readonly areaXaxis = {
    categories: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    labels: { style: { colors: '#94A3B8' } },
  };

  protected readonly areaYaxis = { min: 0, tickAmount: 4, labels: { style: { colors: '#94A3B8' } } };

  protected readonly areaGrid = {
    borderColor: '#E2E8F0',
    strokeDashArray: 0,
    xaxis: { lines: { show: false } },
    yaxis: { lines: { show: true } },
  };

  protected readonly areaStroke = { curve: 'straight' as const, width: [2, 2] };

  protected readonly areaMarkers = { size: 0, strokeColors: '#fff', strokeWidth: 2, hover: { size: 6 } };

  protected readonly areaFill: ApexFill = {
    type: 'gradient',
    gradient: { opacityFrom: 0.55, opacityTo: 0 },
  };

  protected readonly areaLegend: ApexLegend = {
    show: true,
    position: 'bottom',
    labels: { colors: ['#64748B'] },
  };

  protected readonly donutChart: ApexChart = {
    type: 'donut',
    height: 240,
    toolbar: { show: false },
    fontFamily: 'inherit',
  };

  protected readonly donutSeries: ApexNonAxisChartSeries = [42, 26, 18, 9];

  protected readonly donutLabels = ['Delivered', 'Shipped', 'Confirmed', 'Pending'];

  protected readonly donutColors = ['#3F9E6C', '#7BA1B0', '#567C8D', '#C2853B'];

  protected readonly donutLegend: ApexLegend = {
    show: true,
    position: 'bottom',
    labels: { colors: ['#64748B'] },
  };
}
