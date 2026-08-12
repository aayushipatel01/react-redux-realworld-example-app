import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { concatMap, filter, switchMap, tap } from 'rxjs/operators';

import { AuthService } from '../core/auth.service';
import { JwtService } from '../core/jwt.service';
import { UserResponse } from '../core/models';
import * as types from './action-types';
import {
  appLoad,
  appLoadRequested,
  login,
  loginRequested,
  logout,
  redirect,
  register,
  registerRequested,
} from './auth.actions';
import { promiseEffect } from './promise-effect';
import { selectRedirectTo } from './selectors';

export const loginEffect = createEffect(
  (actions$ = inject(Actions), store = inject(Store), auth = inject(AuthService)) =>
    actions$.pipe(
      ofType(loginRequested),
      switchMap(({ email, password }) =>
        promiseEffect<UserResponse>(store, {
          subtype: types.LOGIN,
          work: () => auth.login(email, password),
          success: (payload) => login({ payload }),
          failure: (payload) => login({ payload: payload as never, error: true }),
        }),
      ),
    ),
  { functional: true },
);

export const registerEffect = createEffect(
  (actions$ = inject(Actions), store = inject(Store), auth = inject(AuthService)) =>
    actions$.pipe(
      ofType(registerRequested),
      switchMap(({ username, email, password }) =>
        promiseEffect<UserResponse>(store, {
          subtype: types.REGISTER,
          work: () => auth.register(username, email, password),
          success: (payload) => register({ payload }),
          failure: (payload) => register({ payload: payload as never, error: true }),
        }),
      ),
    ),
  { functional: true },
);

/** `App.componentWillMount` dispatched APP_LOAD with `skipTracking: true`. */
export const appLoadEffect = createEffect(
  (actions$ = inject(Actions), store = inject(Store), auth = inject(AuthService)) =>
    actions$.pipe(
      ofType(appLoadRequested),
      switchMap(({ token }) => {
        if (!token) {
          return of(appLoad({ token, payload: null }));
        }
        return promiseEffect<UserResponse>(store, {
          subtype: types.APP_LOAD,
          skipTracking: true,
          work: () => auth.current(),
          success: (payload) => appLoad({ token, payload }),
          failure: () => appLoad({ token, payload: null }),
        });
      }),
    ),
  { functional: true },
);

/** Angular equivalent of `localStorageMiddleware` in src/middleware.js. */
export const localStorageEffect = createEffect(
  (actions$ = inject(Actions), jwt = inject(JwtService)) =>
    actions$.pipe(
      ofType(login, register, logout),
      tap((action) => {
        if (action.type === types.LOGOUT) {
          jwt.destroyToken();
          return;
        }
        if (!action.error) {
          jwt.saveToken((action.payload as UserResponse).user.token);
        }
      }),
    ),
  { functional: true, dispatch: false },
);

/** Angular equivalent of the `redirectTo` handling in src/components/App.js. */
export const redirectEffect = createEffect(
  (store = inject(Store), router = inject(Router)) =>
    store.select(selectRedirectTo).pipe(
      filter((redirectTo): redirectTo is string => !!redirectTo),
      concatMap((redirectTo) => router.navigateByUrl(redirectTo).then(() => redirect())),
    ),
  { functional: true },
);

export const authEffects = {
  loginEffect,
  registerEffect,
  appLoadEffect,
  localStorageEffect,
  redirectEffect,
};
