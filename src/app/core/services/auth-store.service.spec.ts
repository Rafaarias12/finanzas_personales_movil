import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { AuthStore } from './auth-store.service';
import { TokenStorageService } from './token-storage.service';
import { AuthApiService } from './auth-api.service';
import { LoginResponse } from '../models/auth-response.model';
import { environment } from '../../../environments/environment';

describe('AuthStore', () => {
  let store: AuthStore;
  let tokenStorage: TokenStorageService;
  let httpTesting: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        AuthStore,
        TokenStorageService,
        AuthApiService,
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([
          { path: 'tabs/dashboard', component: {} as any },
          { path: 'auth/login', component: {} as any },
        ]),
      ],
    });
    store = TestBed.inject(AuthStore);
    tokenStorage = TestBed.inject(TokenStorageService);
    httpTesting = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(async () => {
    // Clean up token storage to prevent test leakage
    await tokenStorage.remove('auth_access_token');
    httpTesting.verify();
  });

  describe('initial state', () => {
    it('should have null user on creation', () => {
      expect(store.user()).toBeNull();
    });

    it('should have null accessToken on creation', () => {
      expect(store.accessToken()).toBeNull();
    });

    it('should have isLoading false on creation', () => {
      expect(store.isLoading()).toBeFalse();
    });

    it('should have isAuthenticated false on creation', () => {
      expect(store.isAuthenticated()).toBeFalse();
    });
  });

  describe('init()', () => {
    it('should restore token and set isAuthenticated when stored token exists', async () => {
      await tokenStorage.set('auth_access_token', 'stored-jwt-token');

      await store.init();

      expect(store.accessToken()).toBe('stored-jwt-token');
      expect(store.isAuthenticated()).toBeTrue();
    });

    it('should leave signals null when no token is stored', async () => {
      await store.init();

      expect(store.accessToken()).toBeNull();
      expect(store.isAuthenticated()).toBeFalse();
    });
  });

  describe('login()', () => {
    it('should set isLoading to true during login and false after', async () => {
      const loginPromise = store.login('testuser', 'password');

      expect(store.isLoading()).toBeTrue();

      const req = httpTesting.expectOne(
        `${environment.apiUrl}/auth/login`
      );
      req.flush({
        accessToken: 'login-jwt',
        user: { id: '1', username: 'testuser', email: 'a@b.com', fullName: 'Test' },
      });
      await loginPromise;

      expect(store.isLoading()).toBeFalse();
    });

    it('should set accessToken after successful login', async () => {
      const loginPromise = store.login('testuser', 'password');

      const req = httpTesting.expectOne(
        `${environment.apiUrl}/auth/login`
      );
      req.flush({
        accessToken: 'login-jwt-456',
        user: { id: '1', username: 'testuser', email: 'a@b.com', fullName: 'Test' },
      });
      await loginPromise;

      expect(store.accessToken()).toBe('login-jwt-456');
      expect(store.isAuthenticated()).toBeTrue();
    });

    it('should set user after successful login', async () => {
      const loginPromise = store.login('testuser', 'password');

      const req = httpTesting.expectOne(
        `${environment.apiUrl}/auth/login`
      );
      req.flush({
        accessToken: 'jwt',
        user: { id: 'u1', username: 'testuser', email: 'test@test.com', fullName: 'Test User' },
      });
      await loginPromise;

      expect(store.user()).toEqual({
        id: 'u1',
        username: 'testuser',
        email: 'test@test.com',
        fullName: 'Test User',
      });
    });

    it('should persist access token to storage after login', async () => {
      const loginPromise = store.login('testuser', 'password');

      const req = httpTesting.expectOne(
        `${environment.apiUrl}/auth/login`
      );
      req.flush({
        accessToken: 'persisted-jwt',
        user: { id: '1', username: 'u', email: 'e@e.com', fullName: 'F' },
      });
      await loginPromise;

      const stored = await tokenStorage.get('auth_access_token');
      expect(stored).toBe('persisted-jwt');
    });

    it('should navigate to /tabs/dashboard after successful login', async () => {
      const loginPromise = store.login('testuser', 'password');

      const req = httpTesting.expectOne(
        `${environment.apiUrl}/auth/login`
      );
      req.flush({
        accessToken: 'jwt-nav',
        user: { id: '1', username: 'u', email: 'e@e.com', fullName: 'F' },
      });
      await loginPromise;

      expect(router.url).toBe('/tabs/dashboard');
    });

    it('should set isLoading to false even when login fails', async () => {
      const loginPromise = store.login('bad', 'credentials');

      const req = httpTesting.expectOne(
        `${environment.apiUrl}/auth/login`
      );
      req.flush('Invalid credentials', {
        status: 401,
        statusText: 'Unauthorized',
      });
      try {
        await loginPromise;
      } catch (_) {
        // Expected error
      }

      expect(store.isLoading()).toBeFalse();
    });
  });

  describe('register()', () => {
    it('should set isLoading to true during register and false after', async () => {
      const registerPromise = store.register('New User', 'newuser', 'new@test.com', 'Pass123');

      expect(store.isLoading()).toBeTrue();

      const req = httpTesting.expectOne(
        `${environment.apiUrl}/api/Usuario/registro`
      );
      req.flush({ message: 'ok' });
      await registerPromise;

      expect(store.isLoading()).toBeFalse();
    });

    it('should navigate to /auth/login after successful registration', async () => {
      const registerPromise = store.register('New User', 'newuser', 'new@test.com', 'Pass123');

      const req = httpTesting.expectOne(
        `${environment.apiUrl}/api/Usuario/registro`
      );
      req.flush({ message: 'Registration successful' });
      await registerPromise;

      expect(router.url).toBe('/auth/login');
    });

    it('should set isLoading to false even when register fails', async () => {
      const registerPromise = store.register('X', 'x', 'bad', 'weak');

      const req = httpTesting.expectOne(
        `${environment.apiUrl}/api/Usuario/registro`
      );
      req.flush('Bad request', { status: 400, statusText: 'Bad Request' });
      try {
        await registerPromise;
      } catch (_) {
        // Expected error
      }

      expect(store.isLoading()).toBeFalse();
    });
  });

  describe('registerWithGoogle()', () => {
    it('should set isLoading to true during registerWithGoogle and false after', async () => {
      const promise = store.registerWithGoogle('google-id-token');

      expect(store.isLoading()).toBeTrue();

      const req = httpTesting.expectOne(
        `${environment.apiUrl}/api/Auth/google`
      );
      req.flush({
        accessToken: 'jwt-google',
        user: { id: '1', username: 'guser', email: 'g@test.com', fullName: 'Google User' },
      });
      await promise;

      expect(store.isLoading()).toBeFalse();
    });

    it('should set accessToken and user after successful Google registration', async () => {
      const promise = store.registerWithGoogle('google-id-token');

      const req = httpTesting.expectOne(
        `${environment.apiUrl}/api/Auth/google`
      );
      req.flush({
        accessToken: 'jwt-google-456',
        user: { id: '2', username: 'guser2', email: 'g2@test.com', fullName: 'Google User 2' },
      });
      await promise;

      expect(store.accessToken()).toBe('jwt-google-456');
      expect(store.user()).toEqual({
        id: '2',
        username: 'guser2',
        email: 'g2@test.com',
        fullName: 'Google User 2',
      });
      expect(store.isAuthenticated()).toBeTrue();
    });

    it('should persist access token to storage after Google registration', async () => {
      const promise = store.registerWithGoogle('google-id-token');

      const req = httpTesting.expectOne(
        `${environment.apiUrl}/api/Auth/google`
      );
      req.flush({
        accessToken: 'persisted-google-jwt',
        user: { id: '1', username: 'u', email: 'e@e.com', fullName: 'F' },
      });
      await promise;

      const stored = await tokenStorage.get('auth_access_token');
      expect(stored).toBe('persisted-google-jwt');
    });

    it('should navigate to /tabs/dashboard after successful Google registration', async () => {
      const promise = store.registerWithGoogle('google-id-token');

      const req = httpTesting.expectOne(
        `${environment.apiUrl}/api/Auth/google`
      );
      req.flush({
        accessToken: 'jwt-nav',
        user: { id: '1', username: 'u', email: 'e@e.com', fullName: 'F' },
      });
      await promise;

      expect(router.url).toBe('/tabs/dashboard');
    });

    it('should set isLoading to false even when Google registration fails', async () => {
      const promise = store.registerWithGoogle('bad-token');

      const req = httpTesting.expectOne(
        `${environment.apiUrl}/api/Auth/google`
      );
      req.flush('Invalid token', { status: 401, statusText: 'Unauthorized' });
      try {
        await promise;
      } catch (_) {
        // Expected error
      }

      expect(store.isLoading()).toBeFalse();
    });
  });

  describe('logout()', () => {
    it('should clear accessToken and user', async () => {
      // Simulate a logged-in state
      await tokenStorage.set('auth_access_token', 'some-token');
      await store.init();
      expect(store.isAuthenticated()).toBeTrue();

      await store.logout();

      expect(store.accessToken()).toBeNull();
      expect(store.user()).toBeNull();
      expect(store.isAuthenticated()).toBeFalse();
    });

    it('should remove token from storage', async () => {
      await tokenStorage.set('auth_access_token', 'some-token');

      await store.logout();

      const stored = await tokenStorage.get('auth_access_token');
      expect(stored).toBeNull();
    });

    it('should navigate to /auth/login', async () => {
      await store.logout();

      expect(router.url).toBe('/auth/login');
    });
  });
});
