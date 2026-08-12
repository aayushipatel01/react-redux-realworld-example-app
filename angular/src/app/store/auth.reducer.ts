import { createReducer, on } from '@ngrx/store';

import { ErrorResponse } from '../core/models';
import * as types from './action-types';
import {
  asyncStart,
  login,
  loginPageUnloaded,
  register,
  registerPageUnloaded,
  updateFieldAuth,
} from './auth.actions';

/** Ported from src/reducers/auth.js. */
export interface AuthState {
  email?: string;
  password?: string;
  username?: string;
  inProgress?: boolean;
  errors?: { [key: string]: string[] } | null;
}

export const authInitialState: AuthState = {};

export const authReducer = createReducer(
  authInitialState,
  on(login, register, (state, action): AuthState => ({
    ...state,
    inProgress: false,
    errors: action.error ? (action.payload as ErrorResponse | null)?.errors ?? null : null,
  })),
  on(loginPageUnloaded, registerPageUnloaded, (): AuthState => ({})),
  on(asyncStart, (state, { subtype }): AuthState =>
    subtype === types.LOGIN || subtype === types.REGISTER ? { ...state, inProgress: true } : state,
  ),
  on(updateFieldAuth, (state, { key, value }): AuthState => ({ ...state, [key]: value })),
);
