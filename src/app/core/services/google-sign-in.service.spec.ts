import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { GoogleSignInService } from './google-sign-in.service';
import { AuthApiService } from './auth-api.service';

describe('GoogleSignInService', () => {
  let service: GoogleSignInService;
  let mockAuthApi: jasmine.SpyObj<AuthApiService>;

  beforeEach(() => {
    mockAuthApi = jasmine.createSpyObj('AuthApiService', ['getGoogleConfig']);
    mockAuthApi.getGoogleConfig.and.returnValue(
      of({ clientId: 'test-client-id.apps.googleusercontent.com' })
    );

    TestBed.configureTestingModule({
      providers: [
        GoogleSignInService,
        { provide: AuthApiService, useValue: mockAuthApi },
      ],
    });
    service = TestBed.inject(GoogleSignInService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should expose init method', () => {
    expect(typeof service.init).toBe('function');
  });

  it('should expose signIn method', () => {
    expect(typeof service.signIn).toBe('function');
  });

  it('should expose signOut method', () => {
    expect(typeof service.signOut).toBe('function');
  });

  // Note: GoogleSignIn is a Capacitor ES module with non-configurable exports,
  // so spyOn(GoogleSignIn, 'initialize') fails in Karma. Integration tests
  // for the full flow should be done via RegisterPage spec (which mocks
  // GoogleSignInService) or E2E tests on a real device.
});
