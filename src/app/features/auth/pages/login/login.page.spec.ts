import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { LoginPage } from './login.page';
import { AuthStore } from '../../../../core/services/auth-store.service';

describe('LoginPage', () => {
  let component: LoginPage;
  let fixture: ComponentFixture<LoginPage>;
  let mockAuthStore: {
    isLoading: ReturnType<typeof signal<boolean>>;
    login: jasmine.Spy;
  };
  let router: Router;

  beforeEach(async () => {
    mockAuthStore = {
      isLoading: signal(false),
      login: jasmine.createSpy('login').and.returnValue(Promise.resolve()),
    };

    await TestBed.configureTestingModule({
      imports: [LoginPage, ReactiveFormsModule],
      providers: [
        provideRouter([]),
        { provide: AuthStore, useValue: mockAuthStore },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginPage);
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
      expect(component.loginForm.valid).toBeFalse();
    });

    it('should require username', () => {
      fixture.detectChanges();
      const usernameControl = component.loginForm.get('username');
      expect(usernameControl?.hasError('required')).toBeTrue();
    });

    it('should require password', () => {
      fixture.detectChanges();
      const passwordControl = component.loginForm.get('password');
      expect(passwordControl?.hasError('required')).toBeTrue();
    });

    it('should require password minLength of 6', () => {
      fixture.detectChanges();
      const passwordControl = component.loginForm.get('password');
      passwordControl?.setValue('12345');
      expect(passwordControl?.hasError('minlength')).toBeTrue();
    });

    it('should be valid with username and valid password (6+ chars)', () => {
      fixture.detectChanges();
      component.loginForm.setValue({
        username: 'testuser',
        password: '123456',
      });
      expect(component.loginForm.valid).toBeTrue();
    });

    it('should show username required error when touched and empty', () => {
      fixture.detectChanges();
      const usernameControl = component.loginForm.get('username');
      usernameControl?.markAsTouched();
      usernameControl?.setValue('');
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('Username is required');
    });

    it('should show password required error when touched and empty', () => {
      fixture.detectChanges();
      const passwordControl = component.loginForm.get('password');
      passwordControl?.markAsTouched();
      passwordControl?.setValue('');
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('Password is required');
    });

    it('should show password minLength error when too short and touched', () => {
      fixture.detectChanges();
      const passwordControl = component.loginForm.get('password');
      passwordControl?.markAsTouched();
      passwordControl?.setValue('12345');
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('at least 6 characters');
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
      component.loginForm.setValue({
        username: 'testuser',
        password: '123456',
      });
      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector(
        'ion-button[type="submit"]'
      ) as HTMLIonButtonElement;
      expect(button.disabled).toBeFalse();
    });

    it('should be disabled when isLoading is true', () => {
      mockAuthStore.isLoading.set(true);
      component.loginForm.setValue({
        username: 'testuser',
        password: '123456',
      });
      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector(
        'ion-button[type="submit"]'
      ) as HTMLIonButtonElement;
      expect(button.disabled).toBeTrue();
    });
  });

  describe('onSubmit', () => {
    it('should call authStore.login with form values on valid submit', () => {
      fixture.detectChanges();
      component.loginForm.setValue({
        username: 'testuser',
        password: '123456',
      });

      component.onSubmit();

      expect(mockAuthStore.login).toHaveBeenCalledWith(
        'testuser',
        '123456'
      );
    });

    it('should not call authStore.login when form is invalid', () => {
      fixture.detectChanges();
      component.loginForm.setValue({
        username: '',
        password: '',
      });

      component.onSubmit();

      expect(mockAuthStore.login).not.toHaveBeenCalled();
    });

    it('should show error message on login failure', fakeAsync(() => {
      mockAuthStore.login.and.returnValue(
        Promise.reject(new Error('Invalid credentials'))
      );
      fixture.detectChanges();
      component.loginForm.setValue({
        username: 'baduser',
        password: 'badpass',
      });

      component.onSubmit();
      tick();
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('Invalid credentials');
    }));

    it('should show connection error on network failure', fakeAsync(() => {
      mockAuthStore.login.and.returnValue(
        Promise.reject(new Error('Network Error'))
      );
      fixture.detectChanges();
      component.loginForm.setValue({
        username: 'user',
        password: 'password123',
      });

      component.onSubmit();
      tick();
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('Connection error');
      expect(compiled.textContent).not.toContain('Invalid credentials');
    }));

    it('should navigate to /tabs/dashboard on successful login', fakeAsync(() => {
      const navigateSpy = spyOn(router, 'navigate');
      fixture.detectChanges();
      component.loginForm.setValue({
        username: 'gooduser',
        password: 'goodpass',
      });

      component.onSubmit();
      tick();

      expect(navigateSpy).toHaveBeenCalledWith(['/tabs/dashboard']);
    }));
  });

  describe('template rendering', () => {
    it('should show loading spinner when isLoading is true', () => {
      mockAuthStore.isLoading.set(true);
      fixture.detectChanges();

      const spinner = fixture.nativeElement.querySelector('ion-spinner');
      expect(spinner).toBeTruthy();
    });

    it('should hide loading spinner when isLoading is false', () => {
      mockAuthStore.isLoading.set(false);
      fixture.detectChanges();

      const spinner = fixture.nativeElement.querySelector('ion-spinner');
      expect(spinner).toBeNull();
    });

    it('should have a link to register page', () => {
      fixture.detectChanges();
      const registerLink = fixture.nativeElement.querySelector(
        'a[routerLink="/auth/register"]'
      );
      expect(registerLink).toBeTruthy();
      expect(registerLink.textContent).toContain('Sign Up');
    });

    it('should display the app title', () => {
      fixture.detectChanges();
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('Sovereign Fiscal');
    });
  });
});
