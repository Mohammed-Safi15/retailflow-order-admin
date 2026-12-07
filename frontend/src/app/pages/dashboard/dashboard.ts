import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import {
  ApexChart,
  ApexNonAxisChartSeries,
  ApexAxisChartSeries,
  ApexDataLabels,
  ApexFill,
  ApexLegend,
  ChartComponent,
} from 'ng-apexcharts';
import { Product, SalesOrder } from '../../models/models';
import { CategoryService } from '../../services/category.service';
import { CustomerService } from '../../services/customer.service';
import { OrderService } from '../../services/order.service';
import { ProductService } from '../../services/product.service';
import { apiErrorMessage } from '../../services/rest-resource';
import { AlertBanner } from '../../shared/alert-banner';
import { SafeHtmlPipe } from '../../shared/safe-html';
import { StatusBadge } from '../../shared/status-badge';
import { ICONS } from '../../shared/icons';
import { LOW_STOCK } from '../products/products';

export interface DashboardStat {
  label: string;
  value: number | string;
  icon: string;
  money: boolean;
  note: string;
  accent: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const STATUS_COLORS: Record<string, string> = {
  PENDING: '#C2853B',
  CONFIRMED: '#567C8D',
  SHIPPED: '#7BA1B0',
  DELIVERED: '#3F9E6C',
  CANCELLED: '#CD5852',
};

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DatePipe, DecimalPipe, AlertBanner, StatusBadge, SafeHtmlPipe, ChartComponent],
  templateUrl: './dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {
  private readonly categories = inject(CategoryService);
  private readonly products = inject(ProductService);
  private readonly customers = inject(CustomerService);
  private readonly orders = inject(OrderService);

  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly lowStockLimit = LOW_STOCK;

  protected readonly cards = computed<DashboardStat[]>(() => {
    const allOrders = this.orders.items();
    const revenue = allOrders
      .filter((o) => o.orderStatus !== 'CANCELLED')
      .reduce((sum, o) => sum + o.grandTotal, 0);
    const pending = allOrders.filter((o) => o.orderStatus === 'PENDING').length;
    const delivered = allOrders.filter((o) => o.orderStatus === 'DELIVERED').length;
    const cancelled = allOrders.filter((o) => o.orderStatus === 'CANCELLED').length;
    const activeProducts = this.products.items().filter((p) => p.active).length;
    const inactiveProducts = this.products.items().length - activeProducts;
    const activeCategories = this.categories.items().filter((c) => c.active).length;

    return [
      {
        label: 'Total categories',
        value: this.categories.items().length,
        icon: ICONS.categories,
        money: false,
        note: `${activeCategories} active`,
        accent: 'border-t-sky',
      },
      {
        label: 'Active products',
        value: activeProducts,
        icon: ICONS.products,
        money: false,
        note: `${inactiveProducts} inactive`,
        accent: 'border-t-teal',
      },
      {
        label: 'Total customers',
        value: this.customers.items().length,
        icon: ICONS.customers,
        money: false,
        note: 'Directory records',
        accent: 'border-t-navy',
      },
      {
        label: 'Total orders',
        value: allOrders.length,
        icon: ICONS.orders,
        money: false,
        note: `${delivered} delivered`,
        accent: 'border-t-teal-light',
      },
      {
        label: 'Pending orders',
        value: pending,
        icon: ICONS.clock,
        money: false,
        note: `${cancelled} cancelled`,
        accent: 'border-t-warning-500',
      },
      {
        label: 'Cumulative sales',
        value: revenue.toFixed(2),
        icon: ICONS.cash,
        money: true,
        note: 'Excludes cancelled',
        accent: 'border-t-success-500',
      },
    ];
  });

  protected readonly recentOrders = computed<SalesOrder[]>(() =>
    [...this.orders.items()].sort((a, b) => b.orderId - a.orderId).slice(0, 10),
  );

  protected readonly lowStockProducts = computed<Product[]>(() =>
    this.products
      .items()
      .filter((p) => p.active && p.stockQuantity <= LOW_STOCK)
      .sort((a, b) => a.stockQuantity - b.stockQuantity)
      .slice(0, 8),
  );

  protected readonly monthlySales = computed(() => {
    const year = new Date().getFullYear();
    const totals = new Array(12).fill(0);
    for (const order of this.orders.items()) {
      if (order.orderStatus === 'CANCELLED') continue;
      const date = new Date(order.orderDate);
      if (date.getFullYear() === year) totals[date.getMonth()] += order.grandTotal;
    }
    return totals.map((value) => Math.round(value * 100) / 100);
  });

  protected readonly revenueByCategory = computed(() => {
    const totals = new Map<string, number>();
    for (const order of this.orders.items()) {
      if (order.orderStatus === 'CANCELLED') continue;
      for (const item of order.items ?? []) {
        const name = item.product?.category?.categoryName ?? 'Uncategorised';
        totals.set(name, (totals.get(name) ?? 0) + item.lineTotal);
      }
    }
    return [...totals.entries()]
      .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  });

  protected readonly revenueByStatus = computed(() => {
    const totals = new Map<string, number>();
    for (const order of this.orders.items()) {
      totals.set(order.orderStatus, (totals.get(order.orderStatus) ?? 0) + order.grandTotal);
    }
    return Object.keys(STATUS_COLORS)
      .filter((status) => (totals.get(status) ?? 0) > 0)
      .map((status) => ({ status, value: Math.round((totals.get(status) ?? 0) * 100) / 100 }));
  });

  protected readonly chart: ApexChart = {
    type: 'bar',
    height: 280,
    toolbar: { show: false },
    fontFamily: 'inherit',
    animations: { enabled: true, speed: 700 },
  };

  protected readonly series = computed<ApexNonAxisChartSeries>(() => [
    { name: 'Sales', data: this.monthlySales() },
  ]);

  protected readonly xaxis = { categories: MONTHS, labels: { style: { colors: '#94A3B8' } } };

  protected readonly yaxis = {
    min: 0,
    tickAmount: 4,
    labels: { style: { colors: '#94A3B8' }, formatter: (value: number) => value.toFixed(0) },
  };

  protected readonly grid = { borderColor: '#E2E8F0', strokeDashArray: 3, padding: { top: 10, bottom: 0 } };

  protected readonly stroke = { show: false };

  protected readonly colors = ['#567C8D'];

  protected readonly fill: ApexFill = {
    type: 'gradient',
    gradient: {
      type: 'vertical',
      shadeIntensity: 1,
      opacityFrom: 0.9,
      opacityTo: 0.6,
      colorStops: [
        { offset: 0, color: '#7BA1B0', opacity: 1 },
        { offset: 100, color: '#567C8D', opacity: 1 },
      ],
    },
  };

  protected readonly plotOptions = {
    bar: { columnWidth: '42%', borderRadius: 6, borderRadiusApplication: 'end' as const },
  };

  protected readonly legend = { show: false };

  protected readonly categoryChart: ApexChart = {
    type: 'bar',
    height: 240,
    toolbar: { show: false },
    fontFamily: 'inherit',
    animations: { enabled: true, speed: 700 },
  };

  protected readonly categorySeries = computed<ApexAxisChartSeries>(() => [
    { name: 'Revenue', data: this.revenueByCategory().map((c) => c.value) },
  ]);

  protected readonly currentYear = new Date().getFullYear();

  protected readonly categoryColors = ['#567C8D'];

  protected readonly categoryXaxis = computed(() => ({
    categories: this.revenueByCategory().map((c) => c.name),
    labels: { style: { colors: '#94A3B8' } },
  }));

  protected readonly categoryYaxis = {
    min: 0,
    tickAmount: 4,
    labels: { style: { colors: '#94A3B8' }, formatter: (value: number) => value.toFixed(0) },
  };

  protected readonly categoryFill: ApexFill = {
    type: 'gradient',
    gradient: {
      type: 'vertical',
      shadeIntensity: 1,
      opacityFrom: 0.95,
      opacityTo: 0.65,
      colorStops: [
        { offset: 0, color: '#567C8D', opacity: 1 },
        { offset: 100, color: '#1E2B3A', opacity: 1 },
      ],
    },
  };

  protected readonly statusChart: ApexChart = {
    type: 'donut',
    height: 240,
    toolbar: { show: false },
    fontFamily: 'inherit',
    animations: { enabled: true, speed: 700 },
  };

  protected readonly statusSeries = computed<ApexNonAxisChartSeries>(() =>
    this.revenueByStatus().map((s) => s.value),
  );

  protected readonly statusLabels = computed(() => this.revenueByStatus().map((s) => s.status));

  protected readonly statusColors = computed(() =>
    this.revenueByStatus().map((s) => STATUS_COLORS[s.status]),
  );

  protected readonly statusDataLabels: ApexDataLabels = { enabled: false };

  protected readonly statusLegend: ApexLegend = {
    show: true,
    position: 'bottom',
    labels: { colors: ['#64748B'] },
  };

  constructor() {
    forkJoin({
      categories: this.categories.refresh(),
      products: this.products.refresh(),
      customers: this.customers.refresh(),
      orders: this.orders.refresh(),
    }).subscribe({
      next: () => this.loading.set(false),
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.error.set(apiErrorMessage(err));
      },
    });
  }
}
