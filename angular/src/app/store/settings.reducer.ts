import { createReducer, on } from '@ngrx/store';

import { ErrorResponse } from '../core/models';
import { asyncStart } from './auth.actions';
import { settingsPageUnloaded, settingsSaved } from './settings.actions';

/** Ported from src/reducers/settings.js. */
export interface SettingsState {
  inProgress?: boolean;
  errors?: { [key: string]: string[] } | null;
}

export const settingsInitialState: SettingsState = {};

export const settingsReducer = createReducer(
  settingsInitialState,
  on(settingsSaved, (state, action): SettingsState => ({
    ...state,
    inProgress: false,
    errors: action.error ? (action.payload as ErrorResponse | null)?.errors ?? null : null,
  })),
  on(settingsPageUnloaded, (): SettingsState => ({})),
  // The React reducer set inProgress on every ASYNC_START, without checking the subtype.
  on(asyncStart, (state): SettingsState => ({ ...state, inProgress: true })),
);
