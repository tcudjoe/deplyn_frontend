import { Component, OnInit, signal } from '@angular/core';
import { AuthService, CurrentUser } from './auth/services/auth-service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-root',
  standalone: false,
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  protected readonly title = signal('Deplyn-Frontend');
  protected readonly currentUser = signal<CurrentUser | null>(null);
  protected readonly profileError = signal<string | null>(null);

  constructor(protected readonly auth: AuthService) {}

  ngOnInit(): void {
    if (!this.auth.isAuthenticated) {
      return;
    }

    this.auth.getMe().subscribe({
      next: (user) => this.currentUser.set(user),
      error: (error: HttpErrorResponse) => {
        if (error.status === 403) {
          this.profileError.set('Your account does not have access to Deplyn.');
        } else if (error.status === 401) {
          this.profileError.set('Your session expired. Please sign in again.');
        } else {
          this.profileError.set('Could not load your profile.');
        }
      },
    });
  }
}
