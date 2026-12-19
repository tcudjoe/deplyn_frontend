import { platformBrowser } from '@angular/platform-browser';
import { AppModule } from './app/app-module';
import { initialiseKeycloak } from './app/auth/keycloak';

initialiseKeycloak()
  .then(() => platformBrowser().bootstrapModule(AppModule))
  .catch((err) => console.error(err));
