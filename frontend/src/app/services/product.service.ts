import { Injectable } from '@angular/core';
import { Product } from '../models/models';
import { API_BASE, RestResource } from './rest-resource';

@Injectable({ providedIn: 'root' })
export class ProductService extends RestResource<Product> {
  protected readonly path = `${API_BASE}/products`;

  protected idOf(item: Product): number {
    return item.productId;
  }
}
