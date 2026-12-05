import { Injectable } from '@angular/core';
import { tap } from 'rxjs';
import { OrderItem } from '../models/models';
import { API_BASE, RestResource } from './rest-resource';

@Injectable({ providedIn: 'root' })
export class OrderItemService extends RestResource<OrderItem> {
  protected readonly path = `${API_BASE}/order-items`;

  protected idOf(item: OrderItem): number {
    return item.orderItemId;
  }

  createLine(orderId: number, productId: number, quantity: number) {
    return this.run(this.http.post<OrderItem>(this.path, { orderId, productId, quantity })).pipe(
      tap((item) => this.items.update((list) => [...list, item])),
    );
  }

  changeQuantity(orderItemId: number, quantity: number) {
    return this.run(this.http.put<OrderItem>(`${this.path}/${orderItemId}`, { quantity })).pipe(
      tap((item) => this.items.update((list) => list.map((x) => (x.orderItemId === orderItemId ? item : x)))),
    );
  }
}
