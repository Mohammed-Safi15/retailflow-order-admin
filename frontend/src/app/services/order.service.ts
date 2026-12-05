import { Injectable } from '@angular/core';
import { tap } from 'rxjs';
import { OrderStatus, SalesOrder } from '../models/models';
import { API_BASE, RestResource } from './rest-resource';

@Injectable({ providedIn: 'root' })
export class OrderService extends RestResource<SalesOrder> {
  protected readonly path = `${API_BASE}/orders`;

  protected idOf(item: SalesOrder): number {
    return item.orderId;
  }

  createForCustomer(customerId: number) {
    return this.run(this.http.post<SalesOrder>(this.path, { customerId })).pipe(
      tap((order) => this.items.update((list) => [...list, order])),
    );
  }

  addItems(orderId: number, productIds: number[], quantities: number[]) {
    return this.run(this.http.post<SalesOrder>(`${this.path}/${orderId}/items`, { productIds, quantities })).pipe(
      tap((order) => this.items.update((list) => list.map((x) => (x.orderId === orderId ? order : x)))),
    );
  }

  updateStatus(orderId: number, status: OrderStatus) {
    return this.run(this.http.patch<SalesOrder>(`${this.path}/${orderId}/status`, { orderStatus: status })).pipe(
      tap((order) => this.items.update((list) => list.map((x) => (x.orderId === orderId ? order : x)))),
    );
  }
}
