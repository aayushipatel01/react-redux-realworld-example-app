import { createAction, props } from '@ngrx/store';

import { ErrorResponse, User, UserResponse } from '../core/models';
import * as types from './action-types';

export const settingsSavedRequested = createAction(
  types.SETTINGS_SAVED_REQUESTED,
  props<{ user: Partial<User> }>(),
);

export const settingsSaved = createAction(
  types.SETTINGS_SAVED,
  props<{ payload: UserResponse | ErrorResponse | null; error?: boolean }>(),
);

export const settingsPageUnloaded = createAction(types.SETTINGS_PAGE_UNLOADED);
