import { Injectable } from '@angular/core';
import { Customer } from '../models/models';
import { API_BASE, RestResource } from './rest-resource';

@Injectable({ providedIn: 'root' })
export class CustomerService extends RestResource<Customer> {
  protected readonly path = `${API_BASE}/customers`;

  protected idOf(item: Customer): number {
    return item.customerId;
  }
}
