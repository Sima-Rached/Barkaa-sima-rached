import { AsyncPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { catchError, map, of } from 'rxjs';

interface HealthResponse {
  status: string;
  service: string;
  database: string;
}

@Component({
  selector: 'app-root',
  imports: [AsyncPipe],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly http = inject(HttpClient);

  protected readonly health$ = this.http.get<HealthResponse>('/api/health').pipe(
    map((health) => ({
      available: health.status === 'ok',
      message:
        health.database === 'connected'
          ? 'API et PostgreSQL opérationnels'
          : 'Base de données indisponible',
    })),
    catchError((error: unknown) =>
      of({
        available: false,
        message: error instanceof Error ? error.message : 'API indisponible',
      }),
    ),
  );
}
