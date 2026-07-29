import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LoginRequest, RegisterRequest, GoogleRegisterRequest } from '../models/auth-request.model';
import { LoginResponse, RegisterResponse, GoogleConfigResponse } from '../models/auth-response.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthApiService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  login(req: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, req);
  }

  register(req: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.apiUrl}/api/Usuario/registro`, req);
  }

  registerWithGoogle(req: GoogleRegisterRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/api/Auth/google`, req);
  }

  getGoogleConfig(): Observable<GoogleConfigResponse> {
    return this.http.get<GoogleConfigResponse>(`${this.apiUrl}/api/Usuario/google-config`);
  }
}
