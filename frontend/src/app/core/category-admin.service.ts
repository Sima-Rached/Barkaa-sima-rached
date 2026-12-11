import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import type { Category } from './models';

/**
 * CRUD administrateur des catégories (GET/POST/PUT/DELETE /api/categories).
 * La liste est conservée dans un Signal trié par nom.
 */
@Injectable({ providedIn: 'root' })
export class CategoryAdminService {
  private readonly http = inject(HttpClient);
  private readonly state = signal<Category[]>([]);

  readonly categories = this.state.asReadonly();
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.http.get<{ items: Category[] }>('/api/categories', { params: { limit: 100 } }).subscribe({
      next: (result) => {
        this.state.set(sortByName(result.items));
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger les catégories.');
        this.loading.set(false);
      },
    });
  }

  create(name: string): Observable<Category> {
    return this.http
      .post<Category>('/api/categories', { name })
      .pipe(tap((created) => this.state.update((items) => sortByName([...items, created]))));
  }

  update(id: string, name: string): Observable<Category> {
    return this.http.put<Category>(`/api/categories/${encodeURIComponent(id)}`, { name }).pipe(
      tap((updated) =>
        this.state.update((items) => sortByName(items.map((item) => (item.id === id ? updated : item)))),
      ),
    );
  }

  remove(id: string): Observable<void> {
    return this.http
      .delete<void>(`/api/categories/${encodeURIComponent(id)}`)
      .pipe(tap(() => this.state.update((items) => items.filter((item) => item.id !== id))));
  }
}

function sortByName(items: Category[]) {
  return [...items].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
}
