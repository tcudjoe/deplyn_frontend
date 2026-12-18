import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { throwError } from 'rxjs';
import { keycloak } from '../keycloak';

export interface CurrentUser {
  id: string;
  displayName: string | null;
}

@Service()
export class AuthService {
  private readonly http = inject(HttpClient);

  get isAuthenticated(): boolean {
    return keycloak?.authenticated === true;
  }

  async login(): Promise<void> {
    return keycloak?.login({
      redirectUri: `${window.location.origin}/auth/callback`,
    });
  }

  async logout(): Promise<void> {
    return keycloak?.logout({
      redirectUri: `${window.location.origin}/`,
    });
  }

  getMe() {
    const token = keycloak?.token;

    if (!token) {
      return throwError(() => new Error('You must sign in first.'));
    }

    return this.http.get<CurrentUser>('/api/v1/user', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}
