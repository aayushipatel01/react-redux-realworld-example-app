import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Actions, provideEffects } from '@ngrx/effects';
import { Action, Store, provideStore } from '@ngrx/store';

import { API_ROOT } from '../core/api.service';
import { JwtService } from '../core/jwt.service';
import * as types from './action-types';
import { loginPageUnloaded, loginRequested } from './auth.actions';
import { authEffects } from './auth.effects';
import { authReducer } from './auth.reducer';
import { commonReducer } from './common.reducer';

const ROOT = 'https://conduit.productionready.io/api';
const user = { email: 'a@b.c', token: 'jwt-token', username: 'u' };

describe('auth effects', () => {
  let store: Store;
  let http: HttpTestingController;
  let dispatched: Action[];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore({ auth: authReducer, common: commonReducer }),
        provideEffects(authEffects),
        { provide: API_ROOT, useValue: ROOT },
      ],
    });
    store = TestBed.inject(Store);
    http = TestBed.inject(HttpTestingController);
    dispatched = [];
    TestBed.inject(Actions).subscribe((action) => dispatched.push(action));
    window.localStorage.removeItem('jwt');
  });

  const types_of = () => dispatched.map((action) => action.type);

  it('dispatches ASYNC_START, ASYNC_END and LOGIN, and persists the jwt', () => {
    store.dispatch(loginRequested({ email: 'a@b.c', password: 'pw' }));
    http.expectOne(`${ROOT}/users/login`).flush({ user });

    expect(types_of()).toEqual([
      types.LOGIN_REQUESTED,
      types.ASYNC_START,
      types.ASYNC_END,
      types.LOGIN,
    ]);
    expect(window.localStorage.getItem('jwt')).toBe('jwt-token');
    expect(TestBed.inject(JwtService).getToken()).toBe('jwt-token');
  });

  it('attaches the error body without persisting a token', () => {
    store.dispatch(loginRequested({ email: 'a@b.c', password: 'bad' }));
    http
      .expectOne(`${ROOT}/users/login`)
      .flush({ errors: { 'email or password': ['is invalid'] } }, { status: 422, statusText: '' });

    const failure = dispatched.find((action) => action.type === types.LOGIN) as unknown as {
      payload: unknown;
      error?: boolean;
    };
    expect(failure.error).toBe(true);
    expect(failure.payload).toEqual({ errors: { 'email or password': ['is invalid'] } });
    expect(window.localStorage.getItem('jwt')).toBeNull();
  });

  it('drops a stale response when the view changed mid-flight', () => {
    store.dispatch(loginRequested({ email: 'a@b.c', password: 'pw' }));
    store.dispatch(loginPageUnloaded());
    http.expectOne(`${ROOT}/users/login`).flush({ user });

    expect(types_of()).not.toContain(types.ASYNC_END);
    expect(window.localStorage.getItem('jwt')).toBeNull();
  });
});
