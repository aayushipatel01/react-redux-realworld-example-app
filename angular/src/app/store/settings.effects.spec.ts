import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Actions, provideEffects } from '@ngrx/effects';
import { Action, Store, provideStore } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';

import { routes } from '../app.routes';
import { API_ROOT } from '../core/api.service';
import * as types from './action-types';
import { authEffects } from './auth.effects';
import { authReducer } from './auth.reducer';
import { commonReducer } from './common.reducer';
import { selectCurrentUser, selectRedirectTo, selectSettingsErrors } from './selectors';
import { settingsSavedRequested } from './settings.actions';
import { settingsEffects } from './settings.effects';
import { settingsReducer } from './settings.reducer';

const ROOT = 'https://conduit.productionready.io/api';
const user = { email: 'a@b.c', token: 'jwt-token', username: 'u', bio: 'hi', image: null };

describe('settings effects', () => {
  let store: Store;
  let http: HttpTestingController;
  let dispatched: Action[];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore({ auth: authReducer, common: commonReducer, settings: settingsReducer }),
        provideEffects(authEffects, settingsEffects),
        { provide: API_ROOT, useValue: ROOT },
      ],
    });
    store = TestBed.inject(Store);
    http = TestBed.inject(HttpTestingController);
    dispatched = [];
    TestBed.inject(Actions).subscribe((action) => dispatched.push(action));
    window.localStorage.removeItem('jwt');
  });

  it('PUTs /user with the same body as agent.Auth.save and redirects home', async () => {
    store.dispatch(settingsSavedRequested({ user: { username: 'u', email: 'a@b.c' } }));

    const request = http.expectOne(`${ROOT}/user`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ user: { username: 'u', email: 'a@b.c' } });
    request.flush({ user });

    expect(dispatched.map((action) => action.type)).toEqual([
      types.SETTINGS_SAVED_REQUESTED,
      types.ASYNC_START,
      types.ASYNC_END,
      types.SETTINGS_SAVED,
    ]);
    expect(await firstValueFrom(store.select(selectRedirectTo))).toBe('/');
    expect(await firstValueFrom(store.select(selectCurrentUser))).toEqual(user);
  });

  it('keeps the errors and does not redirect on failure', async () => {
    store.dispatch(settingsSavedRequested({ user: { email: '' } }));
    http
      .expectOne(`${ROOT}/user`)
      .flush({ errors: { email: ["can't be blank"] } }, { status: 422, statusText: '' });

    expect(await firstValueFrom(store.select(selectSettingsErrors))).toEqual({
      email: ["can't be blank"],
    });
    expect(await firstValueFrom(store.select(selectRedirectTo))).toBeNull();
  });
});
