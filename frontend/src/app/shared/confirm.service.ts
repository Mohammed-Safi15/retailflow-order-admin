import { Injectable, signal } from '@angular/core';

export interface ConfirmRequest {
  title: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly request = signal<ConfirmRequest | null>(null);
  private resolver: ((accepted: boolean) => void) | null = null;

  ask(title: string, message: string): Promise<boolean> {
    this.resolver?.(false);
    this.request.set({ title, message });
    return new Promise((resolve) => (this.resolver = resolve));
  }

  answer(accepted: boolean): void {
    const resolver = this.resolver;
    this.resolver = null;
    this.request.set(null);
    resolver?.(accepted);
  }
}
