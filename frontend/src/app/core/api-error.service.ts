import { Injectable, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class ApiErrorService {
  readonly message = signal<string | null>(null);

  report(error: HttpErrorResponse) {
    const body = error.error as { error?: unknown } | null;
    const message =
      typeof body?.error === 'string'
        ? body.error
        : error.status === 0
          ? 'Impossible de joindre le serveur. Vérifiez votre connexion.'
          : `Une erreur est survenue (${error.status}).`;
    this.message.set(message);
  }

  clear() {
    this.message.set(null);
  }
}
