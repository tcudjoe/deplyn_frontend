import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { vi } from 'vitest';
import { AuthService } from './auth-service';

import { initialiseKeycloak } from '../keycloak';

const client = vi.hoisted(() => ({
  authenticated: false,
  token: undefined as string | undefined,
  init: vi.fn().mockResolvedValue(false),
  login: vi.fn().mockResolvedValue(undefined),
  logout: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('keycloak-js', () => ({
  default: class {
    constructor() {
      return client;
    }
  },
}));

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(async () => {
    client.authenticated = false;
    client.token = undefined;
    vi.clearAllMocks();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        Response.json({
          keycloakUrl: 'https://auth.example.test',
          realm: 'test',
          clientId: 'frontend',
        }),
      ),
    );
    await initialiseKeycloak();

    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    http.verify();
  });

  it('reports the current authentication state', () => {
    expect(service.isAuthenticated).toBe(false);

    client.authenticated = true;
    expect(service.isAuthenticated).toBe(true);
  });

  it('initialises Keycloak with PKCE and the callback URL', () => {
    expect(fetch).toHaveBeenCalledWith('/config.json');
    expect(client.init).toHaveBeenCalledWith({
      onLoad: 'check-sso',
      pkceMethod: 'S256',
      redirectUri: `${window.location.origin}/auth/callback`,
    });
  });

  it('rejects startup when frontend configuration cannot be loaded', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 404 }));
    client.init.mockClear();

    await expect(initialiseKeycloak()).rejects.toThrow('Could not load frontend configuration.');
    expect(client.init).not.toHaveBeenCalled();
  });

  it('redirects to the callback after sign-in', async () => {
    await service.login();

    expect(client.login).toHaveBeenCalledWith({
      redirectUri: `${window.location.origin}/auth/callback`,
    });
  });

  it('redirects home after sign-out', async () => {
    await service.logout();

    expect(client.logout).toHaveBeenCalledWith({
      redirectUri: `${window.location.origin}/`,
    });
  });

  it('rejects profile requests without an access token', async () => {
    await expect(firstValueFrom(service.getMe())).rejects.toThrow('You must sign in first.');
    http.expectNone('/api/v1/user');
  });

  it('sends the access token in the Authorization header and returns the profile', async () => {
    client.token = 'test-access-token';
    const profile = { id: 'user-1', displayName: 'Taylor' };

    const result = firstValueFrom(service.getMe());
    const request = http.expectOne({ method: 'GET', url: '/api/v1/user' });
    expect(request.request.headers.get('Authorization')).toBe('Bearer test-access-token');
    request.flush(profile);

    await expect(result).resolves.toEqual(profile);
  });
});
