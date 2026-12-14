import { Service, inject } from '@angular/core';
import Keycloak from 'keycloak-js';
import {HttpClient} from '@angular/common/http';
import {throwError} from 'rxjs';

export const keycloak = new Keycloak({
  url: 'http://localhost:8180',
  realm: 'deplyn-dev',
  clientId: 'deplyn-frontend',
});

export interface CurrentUser {
  id: string;
  displayName: string | null;
}

@Service()
export class AuthService {
  private readonly http = inject(HttpClient);

  get isAuthenticated(): boolean {
    return keycloak.authenticated === true;
  }

  login(): Promise<void> {
    return keycloak.login({
      redirectUri: 'http://localhost:4200/auth/callback',
    });
  }

  logout(): Promise<void> {
    return keycloak.logout({
      redirectUri: 'http://localhost:4200/',
    });
  }

  getMe() {
    const token = keycloak.token;

    if (!token) {
      return throwError(() => new Error('You must sign in first.'));
    }

    return this.http.get<CurrentUser>('/api/v1/user', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

}
