import {platformBrowser} from '@angular/platform-browser';
import {AppModule} from './app/app-module';
import {keycloak} from './app/auth/services/auth-service';

keycloak
  .init({
    onLoad: 'check-sso',
    pkceMethod: 'S256',
    redirectUri: 'http://localhost:4200/auth/callback',
  })
  .then(() => platformBrowser().bootstrapModule(AppModule))
  .catch(() => console.error('Could not initialize authentication.'));
