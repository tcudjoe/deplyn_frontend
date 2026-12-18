import { TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { App } from './app';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AuthService } from './auth/services/auth-service';

describe('App', () => {
  const auth = {
    isAuthenticated: false,
    login: vi.fn(),
    logout: vi.fn(),
    getMe: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    auth.isAuthenticated = false;

    await TestBed.configureTestingModule({
      imports: [RouterModule.forRoot([])],
      declarations: [App],
      providers: [{ provide: AuthService, useValue: auth }],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Hello, Deplyn-Frontend');
  });

  it('lets signed-out users sign in without requesting a profile', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const button = (fixture.nativeElement as HTMLElement).querySelector('button');
    expect(button?.textContent).toBe('Sign in');
    expect(auth.getMe).not.toHaveBeenCalled();

    button?.click();
    expect(auth.login).toHaveBeenCalledOnce();
  });

  it.each([
    ['Taylor', 'Welcome, Taylor.'],
    [null, 'Welcome, Deplyn user.'],
  ])('renders the profile for display name %s and allows sign-out', (displayName, greeting) => {
    auth.isAuthenticated = true;
    auth.getMe.mockReturnValue(of({ id: 'user-1', displayName }));

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain(greeting);
    expect(auth.getMe).toHaveBeenCalledOnce();

    const button = element.querySelector('button');
    expect(button?.textContent).toBe('Sign out');
    button?.click();
    expect(auth.logout).toHaveBeenCalledOnce();
  });

  it.each([
    [401, 'Your session expired. Please sign in again.'],
    [403, 'Your account does not have access to Deplyn.'],
    [500, 'Could not load your profile.'],
  ])('shows the profile error for HTTP %i', (status, message) => {
    auth.isAuthenticated = true;
    auth.getMe.mockReturnValue(throwError(() => new HttpErrorResponse({ status })));

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const alert = (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]');
    expect(alert?.textContent).toBe(message);
  });
});
