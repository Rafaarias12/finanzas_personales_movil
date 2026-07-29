import { Component, inject, ChangeDetectionStrategy, signal } from '@angular/core';
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonContent,
  IonInput,
  IonButton,
  IonSpinner,
  IonText,
  IonIcon,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  personOutline,
  atOutline,
  mailOutline,
  lockClosedOutline,
  eyeOutline,
  eyeOffOutline,
} from 'ionicons/icons';
import { AuthStore } from '../../../../core/services/auth-store.service';
import { GoogleSignInService } from '../../../../core/services/google-sign-in.service';

const PASSWORD_PATTERN = /^(?=.*[A-Z])(?=.*\d).*$/;

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    IonContent,
    IonInput,
    IonButton,
    IonSpinner,
    IonText,
    IonIcon,
  ],
})
export class RegisterPage {
  private authStore = inject(AuthStore);
  private router = inject(Router);
  private toastController = inject(ToastController);
  private googleSignIn = inject(GoogleSignInService);

  passwordVisible = false;
  googleLoading = signal(false);

  registerForm = new FormGroup({
    fullName: new FormControl('', [Validators.required]),
    username: new FormControl('', [Validators.required, Validators.minLength(3)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [
      Validators.required,
      Validators.minLength(8),
      Validators.pattern(PASSWORD_PATTERN),
    ]),
  });

  errorMessage: string | null = null;

  constructor() {
    addIcons({
      personOutline,
      atOutline,
      mailOutline,
      lockClosedOutline,
      eyeOutline,
      eyeOffOutline,
    });
  }

  get isLoading(): boolean {
    return this.authStore.isLoading();
  }

  togglePassword(): void {
    this.passwordVisible = !this.passwordVisible;
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      return;
    }

    this.errorMessage = null;
    const { fullName, username, email, password } = this.registerForm.value;

    this.authStore
      .register(fullName!, username!, email!, password!)
      .then(() => this.showSuccessToast('Cuenta creada exitosamente'))
      .then(() => this.router.navigate(['/auth/login']))
      .catch((err: Error) => {
        if (
          err.message?.includes('Network') ||
          err.message?.includes('HttpErrorResponse')
        ) {
          this.errorMessage = 'Error de conexión. Intente nuevamente.';
        } else {
          this.errorMessage = err.message || 'Error en el registro';
        }
      });
  }

  async onGoogleSignUp(): Promise<void> {
    this.errorMessage = null;
    this.googleLoading.set(true);

    try {
      const idToken = await this.googleSignIn.signIn();
      await this.authStore.registerWithGoogle(idToken);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error desconocido';
      if (message.includes('cancelled') || message.includes('popup_closed')) {
        // User cancelled — not an error
        return;
      }
      this.errorMessage = 'Error con Google. Intente nuevamente.';
    } finally {
      this.googleLoading.set(false);
    }
  }

  private async showSuccessToast(message: string): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      position: 'bottom',
      color: 'success',
    });
    await toast.present();
  }
}
