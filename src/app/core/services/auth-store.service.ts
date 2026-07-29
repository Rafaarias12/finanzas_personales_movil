import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { User } from '../models/user.model';
import { TokenStorageService } from './token-storage.service';
import { AuthApiService } from './auth-api.service';

@Injectable({
  providedIn: 'root',
})
export class AuthStore {
  private tokenStorage = inject(TokenStorageService);
  private authApi = inject(AuthApiService);
  private router = inject(Router);

  // Private writable signals
  private _user = signal<User | null>(null);
  private _accessToken = signal<string | null>(null);
  private _isLoading = signal(false);

  // Public readonly signals
  readonly user = this._user.asReadonly();
  readonly accessToken = this._accessToken.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly isAuthenticated = computed(() => this._accessToken() !== null);

  async init(): Promise<void> {
    const token = await this.tokenStorage.get('auth_access_token');
    if (token) {
      this._accessToken.set(token);
    }
  }

  async login(username: string, password: string): Promise<void> {
    this._isLoading.set(true);
    try {
      const response = await firstValueFrom(
        this.authApi.login({ username, password })
      );
      this._accessToken.set(response.accessToken);
      this._user.set(response.user);
      await this.tokenStorage.set('auth_access_token', response.accessToken);
      await this.router.navigate(['/tabs/dashboard']);
    } finally {
      this._isLoading.set(false);
    }
  }

  async register(
    fullName: string,
    username: string,
    email: string,
    password: string
  ): Promise<void> {
    this._isLoading.set(true);
    try {
      await firstValueFrom(
        this.authApi.register({
          nombre: fullName,
          nombreUsuario: username,
          correo: email,
          password,
        })
      );
      await this.router.navigate(['/auth/login']);
    } finally {
      this._isLoading.set(false);
    }
  }

  async registerWithGoogle(idToken: string): Promise<void> {
    this._isLoading.set(true);
    try {
      const response = await firstValueFrom(
        this.authApi.registerWithGoogle({ idToken })
      );
      this._accessToken.set(response.accessToken);
      this._user.set(response.user);
      await this.tokenStorage.set('auth_access_token', response.accessToken);
      await this.router.navigate(['/tabs/dashboard']);
    } finally {
      this._isLoading.set(false);
    }
  }

  async logout(): Promise<void> {
    this._user.set(null);
    this._accessToken.set(null);
    await this.tokenStorage.remove('auth_access_token');
    await this.router.navigate(['/auth/login']);
  }
}
