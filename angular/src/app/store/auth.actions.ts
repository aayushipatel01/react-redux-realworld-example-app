import { createAction, props } from '@ngrx/store';

import { ErrorResponse, UserResponse } from '../core/models';
import * as types from './action-types';

export const appLoadRequested = createAction(
  types.APP_LOAD_REQUESTED,
  props<{ token: string | null }>(),
);

export const appLoad = createAction(
  types.APP_LOAD,
  props<{ token: string | null; payload: UserResponse | null }>(),
);

export const redirect = createAction(types.REDIRECT);

export const loginRequested = createAction(
  types.LOGIN_REQUESTED,
  props<{ email: string; password: string }>(),
);

export const login = createAction(
  types.LOGIN,
  props<{ payload: UserResponse | ErrorResponse | null; error?: boolean }>(),
);

export const registerRequested = createAction(
  types.REGISTER_REQUESTED,
  props<{ username: string; email: string; password: string }>(),
);

export const register = createAction(
  types.REGISTER,
  props<{ payload: UserResponse | ErrorResponse | null; error?: boolean }>(),
);

export const logout = createAction(types.LOGOUT);

export const loginPageUnloaded = createAction(types.LOGIN_PAGE_UNLOADED);

export const registerPageUnloaded = createAction(types.REGISTER_PAGE_UNLOADED);

export const updateFieldAuth = createAction(
  types.UPDATE_FIELD_AUTH,
  props<{ key: string; value: string }>(),
);

export const asyncStart = createAction(types.ASYNC_START, props<{ subtype: string }>());

export const asyncEnd = createAction(types.ASYNC_END, props<{ promise: unknown }>());
