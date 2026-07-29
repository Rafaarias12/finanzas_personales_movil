import { TestBed } from '@angular/core/testing';
import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { AuthStore } from '../services/auth-store.service';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;
  let authStoreSpy: jasmine.SpyObj<AuthStore>;

  function createMockAuthStore(tokenValue: string | null): jasmine.SpyObj<AuthStore> {
    const spy = jasmine.createSpyObj<AuthStore>('AuthStore', ['logout'], {
      accessToken: signal(tokenValue),
      isAuthenticated: signal(tokenValue !== null).asReadonly(),
    });
    return spy;
  }

  function setupTest(tokenValue: string | null) {
    authStoreSpy = createMockAuthStore(tokenValue);
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthStore, useValue: authStoreSpy },
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        provideRouter([{ path: 'auth/login', component: {} as any }]),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
  }

  describe('when token is present', () => {
    beforeEach(() => setupTest('valid-jwt-token'));

    afterEach(() => httpTesting.verify());

    it('should add Authorization Bearer header to non-auth requests', () => {
      http.get('/api/transactions').subscribe();

      const req = httpTesting.expectOne('/api/transactions');
      expect(req.request.headers.get('Authorization')).toBe(
        'Bearer valid-jwt-token'
      );
      req.flush([]);
    });

    it('should NOT add Authorization header to /auth/login requests', () => {
      http.post('/api/auth/login', {}).subscribe();

      const req = httpTesting.expectOne('/api/auth/login');
      expect(req.request.headers.has('Authorization')).toBeFalse();
      req.flush({});
    });

    it('should NOT add Authorization header to /auth/register requests', () => {
      http.post('/api/auth/register', {}).subscribe();

      const req = httpTesting.expectOne('/api/auth/register');
      expect(req.request.headers.has('Authorization')).toBeFalse();
      req.flush({});
    });

    it('should call logout() on 401 response for non-auth endpoints', () => {
      http.get('/api/transactions').subscribe({
        error: () => {
          // Expected — 401 will trigger logout
        },
      });

      const req = httpTesting.expectOne('/api/transactions');
      req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });

      expect(authStoreSpy.logout).toHaveBeenCalled();
    });
  });

  describe('when token is absent', () => {
    beforeEach(() => setupTest(null));

    afterEach(() => httpTesting.verify());

    it('should NOT add Authorization header to any request', () => {
      http.get('/api/transactions').subscribe();

      const req = httpTesting.expectOne('/api/transactions');
      expect(req.request.headers.has('Authorization')).toBeFalse();
      req.flush([]);
    });

    it('should NOT throw when making requests without a token', () => {
      http.get('/api/dashboard').subscribe({
        next: () => {
          // Success
        },
      });

      const req = httpTesting.expectOne('/api/dashboard');
      req.flush({ data: 'ok' });
      expect(req.request.headers.has('Authorization')).toBeFalse();
    });
  });
});
