import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

export const API_BASE = 'http://localhost:8080/api';

export function apiErrorMessage(err: HttpErrorResponse): string {
  const body = err.error as { message?: string; error?: string } | null;
  if (body?.message) return body.message;
  if (body?.error) return body.error;
  if (err.status === 0) return 'Backend unreachable. Is the Spring Boot API running on port 8080?';
  return err.message || 'Request failed';
}

@Injectable({ providedIn: 'root' })
export abstract class RestResource<T> {
  protected readonly http = inject(HttpClient);
  protected abstract readonly path: string;
  protected abstract idOf(item: T): number;

  readonly items = signal<T[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  refresh(): Observable<T[]> {
    return this.run(this.http.get<T[]>(this.path)).pipe(tap((list) => this.items.set(list)));
  }

  find(id: number): Observable<T> {
    return this.run(this.http.get<T>(`${this.path}/${id}`));
  }

  create(body: Partial<T>): Observable<T> {
    return this.run(this.http.post<T>(this.path, body)).pipe(
      tap((item) => this.items.update((list) => [...list, item])),
    );
  }

  update(id: number, body: Partial<T>): Observable<T> {
    return this.run(this.http.put<T>(`${this.path}/${id}`, body)).pipe(
      tap((item) => this.items.update((list) => list.map((x) => this.idOf(x) === id ? item : x))),
    );
  }

  remove(id: number): Observable<void> {
    return this.run(this.http.delete<void>(`${this.path}/${id}`)).pipe(
      tap(() => this.items.update((list) => list.filter((x) => this.idOf(x) !== id))),
    );
  }

  clearError(): void {
    this.error.set(null);
  }

  protected run<X>(request: Observable<X>): Observable<X> {
    this.loading.set(true);
    this.error.set(null);
    return request.pipe(
      tap({
        error: (err) => this.error.set(apiErrorMessage(err)),
        finalize: () => this.loading.set(false),
      }),
    );
  }
}
