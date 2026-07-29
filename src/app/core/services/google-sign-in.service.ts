import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { GoogleSignIn } from '@capawesome/capacitor-google-sign-in';
import { AuthApiService } from './auth-api.service';

@Injectable({
  providedIn: 'root',
})
export class GoogleSignInService {
  private authApi = inject(AuthApiService);
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized) {
      return;
    }

    const config = await firstValueFrom(this.authApi.getGoogleConfig());
    await GoogleSignIn.initialize({
      clientId: config.clientId,
      scopes: ['profile', 'email'],
    });
    this.initialized = true;
  }

  async signIn(): Promise<string> {
    if (!this.initialized) {
      await this.init();
    }
    const result = await GoogleSignIn.signIn();
    return result.idToken;
  }

  async signOut(): Promise<void> {
    await GoogleSignIn.signOut();
  }
}
