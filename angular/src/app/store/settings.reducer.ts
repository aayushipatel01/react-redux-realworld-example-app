import { createReducer, on } from '@ngrx/store';

import { ErrorResponse } from '../core/models';
import * as types from './action-types';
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
  /**
   * The React reducer set inProgress on every ASYNC_START, which was harmless only because
   * nothing read the flag. The submit button binds to it, so APP_LOAD (skipTracking, so no
   * matching SETTINGS_SAVED ever clears it) would leave the button disabled on a fresh load.
   */
  on(asyncStart, (state, { subtype }): SettingsState =>
    subtype === types.SETTINGS_SAVED ? { ...state, inProgress: true } : state,
  ),
);
