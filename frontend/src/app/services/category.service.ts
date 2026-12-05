import { Injectable } from '@angular/core';
import { Category } from '../models/models';
import { API_BASE, RestResource } from './rest-resource';

@Injectable({ providedIn: 'root' })
export class CategoryService extends RestResource<Category> {
  protected readonly path = `${API_BASE}/categories`;

  protected idOf(item: Category): number {
    return item.categoryId;
  }
}
