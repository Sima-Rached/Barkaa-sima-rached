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
