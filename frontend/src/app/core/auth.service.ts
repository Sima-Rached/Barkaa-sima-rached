import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import type { LoginResponse, User } from './models';

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: 'CUSTOMER' | 'SELLER';
}

export interface ProfileUpdate {
  email: string;
  firstName: string;
  lastName: string;
}

export interface PasswordUpdate {
  currentPassword: string;
  newPassword: string;
}

const accessTokenKey = 'barkaa.accessToken';
const userKey = 'barkaa.user';

function isStoredUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  return (
    'id' in value &&
    typeof value.id === 'string' &&
    'email' in value &&
    typeof value.email === 'string' &&
    'firstName' in value &&
    typeof value.firstName === 'string' &&
    'lastName' in value &&
    typeof value.lastName === 'string' &&
    'role' in value &&
    (value.role === 'CUSTOMER' || value.role === 'SELLER' || value.role === 'ADMIN')
  );
}

function readStoredUser(): User | null {
  const cachedUser = sessionStorage.getItem(userKey);
  if (!cachedUser) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(cachedUser);
    if (isStoredUser(parsed)) {
      return parsed;
    }
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw error;
    }
  }
  sessionStorage.removeItem(userKey);
  return null;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly authenticated = signal(sessionStorage.getItem(accessTokenKey) !== null);

  readonly user = signal<User | null>(readStoredUser());
  readonly isAuthenticated = computed(() => this.authenticated());

  getAccessToken() {
    return sessionStorage.getItem(accessTokenKey);
  }

  login(email: string, password: string) {
    return this.http
      .post<LoginResponse>('/api/auth/login', { email, password })
      .pipe(
        tap((result) => {
          sessionStorage.setItem(accessTokenKey, result.accessToken);
          sessionStorage.setItem(userKey, JSON.stringify(result.user));
          this.user.set(result.user);
          this.authenticated.set(true);
        }),
      );
  }

  register(data: RegisterRequest) {
    return this.http.post<{ user: User }>('/api/auth/register', data);
  }

  updateProfile(data: ProfileUpdate) {
    return this.http.patch<User>('/api/auth/me', data).pipe(
      tap((user) => {
        sessionStorage.setItem(userKey, JSON.stringify(user));
        this.user.set(user);
      }),
    );
  }

  updatePassword(data: PasswordUpdate) {
    return this.http.put<{ message: string }>('/api/auth/me/password', data);
  }

  logout() {
    sessionStorage.removeItem(accessTokenKey);
    sessionStorage.removeItem(userKey);
    this.user.set(null);
    this.authenticated.set(false);
    void this.router.navigateByUrl('/login');
  }
}
