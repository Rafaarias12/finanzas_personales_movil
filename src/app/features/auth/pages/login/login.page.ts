import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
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
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  mailOutline,
  lockClosedOutline,
  eyeOutline,
  eyeOffOutline,
  fingerPrintOutline,
} from 'ionicons/icons';
import { AuthStore } from '../../../../core/services/auth-store.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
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
export class LoginPage {
  private authStore = inject(AuthStore);
  private router = inject(Router);

  passwordVisible = false;

  loginForm = new FormGroup({
    username: new FormControl('', [Validators.required]),
    password: new FormControl('', [
      Validators.required,
      Validators.minLength(6),
    ]),
  });

  errorMessage: string | null = null;

  constructor() {
    addIcons({
      mailOutline,
      lockClosedOutline,
      eyeOutline,
      eyeOffOutline,
      fingerPrintOutline,
    });
  }

  get isLoading(): boolean {
    return this.authStore.isLoading();
  }

  togglePassword(): void {
    this.passwordVisible = !this.passwordVisible;
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      return;
    }

    this.errorMessage = null;
    const { username, password } = this.loginForm.value;

    this.authStore
      .login(username!, password!)
      .then(() => {
        this.router.navigate(['/tabs/dashboard']);
      })
      .catch((err: Error) => {
        if (err.message?.includes('Network') || err.message?.includes('HttpErrorResponse')) {
          this.errorMessage = 'Connection error. Please try again.';
        } else {
          this.errorMessage = 'Invalid credentials';
        }
      });
  }
}
