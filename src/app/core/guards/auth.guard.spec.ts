import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, RouterModule } from '@angular/router';
import { Component, signal } from '@angular/core';
import { AuthStore } from '../services/auth-store.service';
import { authGuard, authRedirectGuard } from './auth.guard';

@Component({ template: '', standalone: true })
class DummyComponent {}

function createMockAuthStore(isAuthenticatedValue: boolean): Partial<AuthStore> {
  return {
    isAuthenticated: signal(isAuthenticatedValue).asReadonly(),
  };
}

describe('authGuard', () => {
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthStore,
          useValue: createMockAuthStore(true),
        },
        provideRouter([
          { path: 'tabs/dashboard', component: DummyComponent },
          { path: 'auth/login', component: DummyComponent },
        ]),
      ],
    });
    router = TestBed.inject(Router);
  });

  it('should return true when user is authenticated', () => {
    const result = TestBed.runInInjectionContext(() =>
      authGuard(null as any, null as any)
    );
    expect(result).toBe(true);
  });

  it('should redirect to /auth/login when user is not authenticated', () => {
    // Override with not-authenticated mock
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthStore,
          useValue: createMockAuthStore(false),
        },
        provideRouter([
          { path: 'tabs/dashboard', component: DummyComponent },
          { path: 'auth/login', component: DummyComponent },
        ]),
      ],
    });

    const result = TestBed.runInInjectionContext(() =>
      authGuard(null as any, null as any)
    );

    // Should be a UrlTree (redirect)
    expect(result).not.toBe(true);
    expect(result).not.toBe(false);
    // Verify it's a UrlTree (router redirect object)
    expect(typeof result).toBe('object');
    expect((result as any).root).toBeDefined();
  });
});

describe('authRedirectGuard', () => {
  it('should return true when user is not authenticated', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthStore,
          useValue: createMockAuthStore(false),
        },
        provideRouter([
          { path: 'tabs/dashboard', component: DummyComponent },
          { path: 'auth/login', component: DummyComponent },
        ]),
      ],
    });

    const result = TestBed.runInInjectionContext(() =>
      authRedirectGuard(null as any, null as any)
    );
    expect(result).toBe(true);
  });

  it('should redirect to /tabs/dashboard when user is authenticated', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthStore,
          useValue: createMockAuthStore(true),
        },
        provideRouter([
          { path: 'tabs/dashboard', component: DummyComponent },
          { path: 'auth/login', component: DummyComponent },
        ]),
      ],
    });

    const result = TestBed.runInInjectionContext(() =>
      authRedirectGuard(null as any, null as any)
    );

    expect(result).not.toBe(true);
    expect(typeof result).toBe('object');
    expect((result as any).root).toBeDefined();
  });
});
