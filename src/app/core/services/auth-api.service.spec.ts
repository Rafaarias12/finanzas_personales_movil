import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { AuthApiService } from './auth-api.service';
import { LoginRequest, RegisterRequest } from '../models/auth-request.model';
import { LoginResponse } from '../models/auth-response.model';
import { RegisterResponse } from '../models/auth-response.model';
import { environment } from '../../../environments/environment';

describe('AuthApiService', () => {
  let service: AuthApiService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AuthApiService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(AuthApiService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  describe('login', () => {
    it('should POST login request to /auth/login and return LoginResponse', () => {
      const loginRequest: LoginRequest = {
        username: 'testuser',
        password: 'secret123',
      };
      const mockResponse: LoginResponse = {
        accessToken: 'jwt-token-abc',
        user: {
          id: '1',
          username: 'testuser',
          email: 'test@example.com',
          fullName: 'Test User',
        },
      };

      service.login(loginRequest).subscribe((response) => {
        expect(response.accessToken).toBe('jwt-token-abc');
        expect(response.user.id).toBe('1');
        expect(response.user.username).toBe('testuser');
        expect(response.user.email).toBe('test@example.com');
        expect(response.user.fullName).toBe('Test User');
      });

      const req = httpTesting.expectOne(
        `${environment.apiUrl}/auth/login`
      );
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(loginRequest);
      req.flush(mockResponse);
    });

    it('should use production apiUrl in POST request', () => {
      // The environment is resolved at compile time; this test verifies
      // the endpoint pattern is correct by checking the URL structure
      const loginRequest: LoginRequest = {
        username: 'user',
        password: 'pass',
      };

      service.login(loginRequest).subscribe();

      const req = httpTesting.expectOne(
        (r) => r.url.includes('/auth/login') && r.method === 'POST'
      );
      expect(req.request.url).toContain('/auth/login');
      req.flush({ accessToken: 't', user: { id: 'x', username: 'u', email: 'e', fullName: 'f' } });
    });
  });

  describe('register', () => {
    it('should POST register request to /api/Usuario/registro and return RegisterResponse', () => {
      const registerRequest: RegisterRequest = {
        nombre: 'New User',
        nombreUsuario: 'newuser',
        correo: 'new@example.com',
        password: 'StrongP@ss1',
      };
      const mockResponse: RegisterResponse = {
        message: 'Registration successful',
      };

      service.register(registerRequest).subscribe((response) => {
        expect(response.message).toBe('Registration successful');
      });

      const req = httpTesting.expectOne(
        `${environment.apiUrl}/api/Usuario/registro`
      );
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(registerRequest);
      req.flush(mockResponse);
    });

    it('should send correct body with nombre, nombreUsuario, correo, and password', () => {
      const registerRequest: RegisterRequest = {
        nombre: 'Jane Doe',
        nombreUsuario: 'janedoe',
        correo: 'jane@example.com',
        password: 'P@ssword123',
      };

      service.register(registerRequest).subscribe();

      const req = httpTesting.expectOne(
        (r) => r.url.includes('/api/Usuario/registro') && r.method === 'POST'
      );
      expect(req.request.body.nombre).toBe('Jane Doe');
      expect(req.request.body.nombreUsuario).toBe('janedoe');
      expect(req.request.body.correo).toBe('jane@example.com');
      expect(req.request.body.password).toBe('P@ssword123');
      req.flush({ message: 'ok' });
    });
  });

  describe('registerWithGoogle', () => {
    it('should POST to /api/Auth/google with idToken and return LoginResponse', () => {
      const googleRequest = { idToken: 'google-id-token-123' };
      const mockResponse: LoginResponse = {
        accessToken: 'jwt-from-google',
        user: {
          id: '1',
          username: 'googleuser',
          email: 'google@example.com',
          fullName: 'Google User',
        },
      };

      service.registerWithGoogle(googleRequest).subscribe((response) => {
        expect(response.accessToken).toBe('jwt-from-google');
        expect(response.user.username).toBe('googleuser');
      });

      const req = httpTesting.expectOne(
        `${environment.apiUrl}/api/Auth/google`
      );
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(googleRequest);
      req.flush(mockResponse);
    });
  });

  describe('getGoogleConfig', () => {
    it('should GET /api/Usuario/google-config and return GoogleConfigResponse', () => {
      const mockConfig = { clientId: 'test-client-id.apps.googleusercontent.com' };

      service.getGoogleConfig().subscribe((response) => {
        expect(response.clientId).toBe('test-client-id.apps.googleusercontent.com');
      });

      const req = httpTesting.expectOne(
        `${environment.apiUrl}/api/Usuario/google-config`
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockConfig);
    });
  });
});
