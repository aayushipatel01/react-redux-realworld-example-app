import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, isDevMode, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideRouterStore, routerReducer } from '@ngrx/router-store';
import { provideStore } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';

import { routes } from './app.routes';
import { tokenInterceptor } from './core/token.interceptor';
import { authEffects } from './store/auth.effects';
import { authReducer } from './store/auth.reducer';
import { commonReducer } from './store/common.reducer';
import { profileEffects } from './store/profile.effects';
import { profileReducer } from './store/profile.reducer';
import { settingsEffects } from './store/settings.effects';
import { settingsReducer } from './store/settings.reducer';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([tokenInterceptor])),
    provideStore({
      auth: authReducer,
      common: commonReducer,
      profile: profileReducer,
      settings: settingsReducer,
      router: routerReducer,
    }),
    provideEffects(authEffects, profileEffects, settingsEffects),
    provideRouterStore(),
    provideStoreDevtools({ logOnly: !isDevMode() }),
  ],
};
