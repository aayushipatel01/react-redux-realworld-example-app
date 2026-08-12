import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, isDevMode, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideRouterStore, routerReducer } from '@ngrx/router-store';
import { provideStore } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';

import { routes } from './app.routes';
import { tokenInterceptor } from './core/token.interceptor';
import { articleListEffects } from './store/article-list.effects';
import { articleListReducer } from './store/article-list.reducer';
import { authEffects } from './store/auth.effects';
import { authReducer } from './store/auth.reducer';
import { commonReducer } from './store/common.reducer';
import { homeEffects } from './store/home.effects';
import { homeReducer } from './store/home.reducer';
import { settingsEffects } from './store/settings.effects';
import { settingsReducer } from './store/settings.reducer';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([tokenInterceptor])),
    provideStore({
      articleList: articleListReducer,
      auth: authReducer,
      common: commonReducer,
      home: homeReducer,
      settings: settingsReducer,
      router: routerReducer,
    }),
    provideEffects(authEffects, articleListEffects, homeEffects, settingsEffects),
    provideRouterStore(),
    provideStoreDevtools({ logOnly: !isDevMode() }),
  ],
};
