import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import type { LoginResponse, User } from './models';

const accessTokenKey = 'barkaa.accessToken';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly user = signal<User | null>(null);
  readonly isAuthenticated = computed(() => this.getAccessToken() !== null);

  getAccessToken() {
    return sessionStorage.getItem(accessTokenKey);
  }

  login(email: string, password: string) {
    return this.http
      .post<LoginResponse>('/api/auth/login', { email, password })
      .pipe(
        tap((result) => {
          sessionStorage.setItem(accessTokenKey, result.accessToken);
          this.user.set(result.user);
        }),
      );
  }

  logout() {
    sessionStorage.removeItem(accessTokenKey);
    this.user.set(null);
    void this.router.navigateByUrl('/login');
  }
}
