import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from './auth.service';
import type { User } from './models';

describe('AuthService', () => {
  let service: AuthService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [AuthService, provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(AuthService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
    sessionStorage.clear();
  });

  it('stores the access token and user after a successful login', () => {
    expect(service.isAuthenticated()).toBeFalse();
    const user: User = {
      id: 'user-1',
      email: 'customer@example.test',
      firstName: 'Test',
      lastName: 'Customer',
      role: 'CUSTOMER',
    };

    service.login(user.email, 'password123').subscribe();
    const request = httpTesting.expectOne('/api/auth/login');
    expect(request.request.body).toEqual({ email: user.email, password: 'password123' });
    request.flush({ accessToken: 'test-token', tokenType: 'Bearer', user });

    expect(service.user()).toEqual(user);
    expect(service.getAccessToken()).toBe('test-token');
    expect(service.isAuthenticated()).toBeTrue();
  });

  it('creates a customer account through the API without retaining the password', () => {
    let response: { user: User } | undefined;
    const registration = {
      firstName: 'Test',
      lastName: 'Customer',
      email: 'customer@example.test',
      password: 'secure-password',
      role: 'CUSTOMER' as const,
    };

    service.register(registration).subscribe((result) => {
      response = result;
    });
    const request = httpTesting.expectOne('/api/auth/register');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(registration);
    request.flush({ user: { ...registration, password: undefined, id: 'user-1' } });

    expect(response?.user.id).toBe('user-1');
    expect(service.user()).toBeNull();
    expect(service.getAccessToken()).toBeNull();
  });

  it('updates the cached profile and sends password changes to the protected endpoint', () => {
    const user: User = {
      id: 'user-1',
      email: 'customer@example.test',
      firstName: 'Test',
      lastName: 'Customer',
      role: 'CUSTOMER',
    };
    service.login(user.email, 'password123').subscribe();
    httpTesting.expectOne('/api/auth/login').flush({
      accessToken: 'test-token',
      tokenType: 'Bearer',
      user,
    });

    service.updateProfile({
      firstName: 'Updated',
      lastName: 'Customer',
      email: 'updated@example.test',
    }).subscribe();
    const profileRequest = httpTesting.expectOne('/api/auth/me');
    expect(profileRequest.request.method).toBe('PATCH');
    profileRequest.flush({ ...user, firstName: 'Updated', email: 'updated@example.test' });
    expect(service.user()?.firstName).toBe('Updated');

    service.updatePassword({ currentPassword: 'old-password', newPassword: 'new-password' }).subscribe();
    const passwordRequest = httpTesting.expectOne('/api/auth/me/password');
    expect(passwordRequest.request.method).toBe('PUT');
    expect(passwordRequest.request.body).toEqual({
      currentPassword: 'old-password',
      newPassword: 'new-password',
    });
    passwordRequest.flush({ message: 'Password updated' });
  });

  it('clears the session and returns to login on logout', () => {
    sessionStorage.setItem('barkaa.accessToken', 'test-token');
    const router = TestBed.inject(Router);
    const navigate = spyOn(router, 'navigateByUrl').and.resolveTo(true);

    service.logout();

    expect(service.user()).toBeNull();
    expect(service.getAccessToken()).toBeNull();
    expect(navigate).toHaveBeenCalledWith('/login');
  });
});
