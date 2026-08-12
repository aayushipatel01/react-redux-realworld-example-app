import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, isDevMode, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideRouterStore, routerReducer } from '@ngrx/router-store';
import { provideStore } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';

import { routes } from './app.routes';
import { tokenInterceptor } from './core/token.interceptor';
import { articleEffects } from './store/article.effects';
import { articleReducer } from './store/article.reducer';
import { authEffects } from './store/auth.effects';
import { authReducer } from './store/auth.reducer';
import { commonReducer } from './store/common.reducer';
import { settingsEffects } from './store/settings.effects';
import { settingsReducer } from './store/settings.reducer';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([tokenInterceptor])),
    provideStore({
      article: articleReducer,
      auth: authReducer,
      common: commonReducer,
      settings: settingsReducer,
      router: routerReducer,
    }),
    provideEffects(authEffects, articleEffects, settingsEffects),
    provideRouterStore(),
    provideStoreDevtools({ logOnly: !isDevMode() }),
  ],
};
