import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { ToastController } from '@ionic/angular/standalone';
import { RegisterPage } from './register.page';
import { AuthStore } from '../../../../core/services/auth-store.service';
import { GoogleSignInService } from '../../../../core/services/google-sign-in.service';

describe('RegisterPage', () => {
  let component: RegisterPage;
  let fixture: ComponentFixture<RegisterPage>;
  let mockAuthStore: {
    isLoading: ReturnType<typeof signal<boolean>>;
    register: jasmine.Spy;
    registerWithGoogle: jasmine.Spy;
  };
  let mockToastController: jasmine.SpyObj<ToastController>;
  let mockGoogleSignIn: jasmine.SpyObj<GoogleSignInService>;
  let router: Router;

  beforeEach(async () => {
    mockAuthStore = {
      isLoading: signal(false),
      register: jasmine.createSpy('register').and.returnValue(Promise.resolve()),
      registerWithGoogle: jasmine.createSpy('registerWithGoogle').and.returnValue(Promise.resolve()),
    };

    mockToastController = jasmine.createSpyObj<ToastController>(
      'ToastController',
      ['create']
    );
    const mockToastElement = {
      present: jasmine.createSpy('present').and.returnValue(Promise.resolve()),
    };
    mockToastController.create.and.returnValue(
      Promise.resolve(mockToastElement as any)
    );

    mockGoogleSignIn = jasmine.createSpyObj<GoogleSignInService>(
      'GoogleSignInService',
      ['signIn', 'signOut']
    );
    mockGoogleSignIn.signIn.and.returnValue(Promise.resolve('mock-id-token'));

    await TestBed.configureTestingModule({
      imports: [RegisterPage, ReactiveFormsModule],
      providers: [
        provideRouter([]),
        { provide: AuthStore, useValue: mockAuthStore },
        { provide: ToastController, useValue: mockToastController },
        { provide: GoogleSignInService, useValue: mockGoogleSignIn },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterPage);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
  });

  describe('component creation', () => {
    it('should create the component', () => {
      fixture.detectChanges();
      expect(component).toBeTruthy();
    });
  });

  describe('form validation', () => {
    it('should be invalid when form is empty', () => {
      fixture.detectChanges();
      expect(component.registerForm.valid).toBeFalse();
    });

    it('should require fullName', () => {
      fixture.detectChanges();
      const control = component.registerForm.get('fullName');
      expect(control?.hasError('required')).toBeTrue();
    });

    it('should require username', () => {
      fixture.detectChanges();
      const control = component.registerForm.get('username');
      expect(control?.hasError('required')).toBeTrue();
    });

    it('should require username of at least 3 characters', () => {
      fixture.detectChanges();
      const control = component.registerForm.get('username');
      control?.setValue('ab');
      expect(control?.hasError('minlength')).toBeTrue();
    });

    it('should accept valid username', () => {
      fixture.detectChanges();
      const control = component.registerForm.get('username');
      control?.setValue('juanperez');
      expect(control?.valid).toBeTrue();
    });

    it('should require email', () => {
      fixture.detectChanges();
      const control = component.registerForm.get('email');
      expect(control?.hasError('required')).toBeTrue();
    });

    it('should require password', () => {
      fixture.detectChanges();
      const control = component.registerForm.get('password');
      expect(control?.hasError('required')).toBeTrue();
    });

    it('should reject invalid email format', () => {
      fixture.detectChanges();
      const control = component.registerForm.get('email');
      control?.setValue('not-an-email');
      expect(control?.hasError('email')).toBeTrue();
    });

    it('should accept valid email format', () => {
      fixture.detectChanges();
      const control = component.registerForm.get('email');
      control?.setValue('user@example.com');
      expect(control?.hasError('email')).toBeFalsy();
    });

    it('should require password of at least 8 characters', () => {
      fixture.detectChanges();
      const control = component.registerForm.get('password');
      control?.setValue('Ab1');
      expect(control?.hasError('minlength')).toBeTrue();
    });

    it('should require at least one uppercase letter in password', () => {
      fixture.detectChanges();
      const control = component.registerForm.get('password');
      control?.setValue('nouppercase1');
      expect(control?.hasError('pattern')).toBeTrue();
    });

    it('should require at least one number in password', () => {
      fixture.detectChanges();
      const control = component.registerForm.get('password');
      control?.setValue('NoNumbersHere');
      expect(control?.hasError('pattern')).toBeTrue();
    });

    it('should be valid with all valid fields', () => {
      fixture.detectChanges();
      component.registerForm.setValue({
        fullName: 'Juan Pérez',
        username: 'juanperez',
        email: 'juan@example.com',
        password: 'StrongPass1',
      });
      expect(component.registerForm.valid).toBeTrue();
    });

    it('should show fullName required error when touched and empty', () => {
      fixture.detectChanges();
      const control = component.registerForm.get('fullName');
      control?.markAsTouched();
      control?.setValue('');
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('El nombre es requerido');
    });

    it('should show username required error when touched and empty', () => {
      fixture.detectChanges();
      const control = component.registerForm.get('username');
      control?.markAsTouched();
      control?.setValue('');
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('El nombre de usuario es requerido');
    });

    it('should show email format error when touched with invalid email', () => {
      fixture.detectChanges();
      const control = component.registerForm.get('email');
      control?.markAsTouched();
      control?.setValue('bad');
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('Ingrese un correo válido');
    });

    it('should show password strength hints when touched with weak password', () => {
      fixture.detectChanges();
      const control = component.registerForm.get('password');
      control?.markAsTouched();
      control?.setValue('weak');
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('Mínimo 8 caracteres');
    });
  });

  describe('submit button', () => {
    it('should be disabled when form is invalid', () => {
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelector(
        'ion-button[type="submit"]'
      ) as HTMLIonButtonElement;
      expect(button).toBeTruthy();
      expect(button.disabled).toBeTrue();
    });

    it('should be enabled when form is valid', () => {
      fixture.detectChanges();
      component.registerForm.setValue({
        fullName: 'Juan Pérez',
        username: 'juanperez',
        email: 'juan@example.com',
        password: 'StrongPass1',
      });
      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector(
        'ion-button[type="submit"]'
      ) as HTMLIonButtonElement;
      expect(button.disabled).toBeFalse();
    });

    it('should be disabled when isLoading is true', () => {
      mockAuthStore.isLoading.set(true);
      component.registerForm.setValue({
        fullName: 'Juan Pérez',
        username: 'juanperez',
        email: 'juan@example.com',
        password: 'StrongPass1',
      });
      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector(
        'ion-button[type="submit"]'
      ) as HTMLIonButtonElement;
      expect(button.disabled).toBeTrue();
    });
  });

  describe('onSubmit', () => {
    it('should call authStore.register with form values on valid submit', () => {
      fixture.detectChanges();
      component.registerForm.setValue({
        fullName: 'Juan Pérez',
        username: 'juanperez',
        email: 'juan@example.com',
        password: 'StrongPass1',
      });

      component.onSubmit();

      expect(mockAuthStore.register).toHaveBeenCalledWith(
        'Juan Pérez',
        'juanperez',
        'juan@example.com',
        'StrongPass1'
      );
    });

    it('should not call authStore.register when form is invalid', () => {
      fixture.detectChanges();
      component.registerForm.setValue({
        fullName: '',
        username: '',
        email: '',
        password: '',
      });

      component.onSubmit();

      expect(mockAuthStore.register).not.toHaveBeenCalled();
    });

    it('should show error message on register failure', fakeAsync(() => {
      mockAuthStore.register.and.returnValue(
        Promise.reject(new Error('El correo ya existe'))
      );
      fixture.detectChanges();
      component.registerForm.setValue({
        fullName: 'Juan Pérez',
        username: 'juanperez',
        email: 'existing@example.com',
        password: 'StrongPass1',
      });

      component.onSubmit();
      tick();
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('El correo ya existe');
    }));

    it('should show connection error on network failure', fakeAsync(() => {
      mockAuthStore.register.and.returnValue(
        Promise.reject(new Error('Network Error'))
      );
      fixture.detectChanges();
      component.registerForm.setValue({
        fullName: 'Juan Pérez',
        username: 'juanperez',
        email: 'juan@example.com',
        password: 'StrongPass1',
      });

      component.onSubmit();
      tick();
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('Error de conexión');
    }));

    it('should show success toast and navigate to login on success', fakeAsync(() => {
      const navigateSpy = spyOn(router, 'navigate');
      fixture.detectChanges();
      component.registerForm.setValue({
        fullName: 'Juan Pérez',
        username: 'juanperez',
        email: 'juan@example.com',
        password: 'StrongPass1',
      });

      component.onSubmit();
      tick();

      expect(mockToastController.create).toHaveBeenCalledWith({
        message: 'Cuenta creada exitosamente',
        duration: 3000,
        position: 'bottom',
        color: 'success',
      });
      expect(navigateSpy).toHaveBeenCalledWith(['/auth/login']);
    }));
  });

  describe('Google sign up', () => {
    it('should call googleSignIn.signIn and authStore.registerWithGoogle on success', fakeAsync(() => {
      fixture.detectChanges();

      component.onGoogleSignUp();
      tick();

      expect(mockGoogleSignIn.signIn).toHaveBeenCalled();
      expect(mockAuthStore.registerWithGoogle).toHaveBeenCalledWith('mock-id-token');
    }));

    it('should show error message when Google sign in fails', fakeAsync(() => {
      mockGoogleSignIn.signIn.and.returnValue(Promise.reject(new Error('Auth failed')));
      fixture.detectChanges();

      component.onGoogleSignUp();
      tick();
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('Error con Google');
    }));

    it('should not show error when user cancels Google sign in', fakeAsync(() => {
      mockGoogleSignIn.signIn.and.returnValue(Promise.reject(new Error('cancelled')));
      fixture.detectChanges();

      component.onGoogleSignUp();
      tick();
      fixture.detectChanges();

      expect(component.errorMessage).toBeNull();
    }));

    it('should set googleLoading signal during sign in', fakeAsync(() => {
      fixture.detectChanges();
      expect(component.googleLoading()).toBeFalse();

      const promise = component.onGoogleSignUp();
      expect(component.googleLoading()).toBeTrue();

      tick();
      expect(component.googleLoading()).toBeFalse();
    }));
  });

  describe('template rendering', () => {
    it('should show loading spinner when isLoading is true', () => {
      mockAuthStore.isLoading.set(true);
      fixture.detectChanges();

      const spinner = fixture.nativeElement.querySelector('ion-spinner');
      expect(spinner).toBeTruthy();
    });

    it('should have a link to login page', () => {
      fixture.detectChanges();
      const loginLink = fixture.nativeElement.querySelector(
        'a[routerLink="/auth/login"]'
      );
      expect(loginLink).toBeTruthy();
    });

    it('should display the Sovereign Fiscal brand name', () => {
      fixture.detectChanges();
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('Sovereign Fiscal');
    });

    it('should display the welcome message', () => {
      fixture.detectChanges();
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('Bienvenido');
    });

    it('should display the Google sign up button', () => {
      fixture.detectChanges();
      const googleBtn = fixture.nativeElement.querySelector('.google-btn');
      expect(googleBtn).toBeTruthy();
      expect(googleBtn.textContent).toContain('Sign Up with Google');
    });

    it('should display the divider text', () => {
      fixture.detectChanges();
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('O regístrese con email');
    });

    it('should display the regulatory note', () => {
      fixture.detectChanges();
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('Términos de Servicio');
    });

    it('should display the footer text', () => {
      fixture.detectChanges();
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('SECURED BY SOVEREIGN TRUST ARCHITECTURE');
    });
  });
});
