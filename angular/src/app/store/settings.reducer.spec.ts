import * as types from './action-types';
import { asyncStart } from './auth.actions';
import { settingsPageUnloaded, settingsSaved } from './settings.actions';
import { settingsInitialState, settingsReducer } from './settings.reducer';

const user = { email: 'a@b.c', token: 't', username: 'u' };

describe('settingsReducer', () => {
  it('sets inProgress on ASYNC_START for SETTINGS_SAVED only', () => {
    expect(
      settingsReducer(settingsInitialState, asyncStart({ subtype: types.SETTINGS_SAVED })),
    ).toEqual({ inProgress: true });
    // APP_LOAD is skipTracking, so nothing would ever clear the flag again.
    expect(settingsReducer(settingsInitialState, asyncStart({ subtype: types.APP_LOAD }))).toEqual(
      settingsInitialState,
    );
  });

  it('clears inProgress and errors on success', () => {
    expect(settingsReducer({ inProgress: true }, settingsSaved({ payload: { user } }))).toEqual({
      inProgress: false,
      errors: null,
    });
  });

  it('takes errors from the error payload', () => {
    const errors = { email: ["can't be blank"] };
    expect(
      settingsReducer({ inProgress: true }, settingsSaved({ payload: { errors }, error: true })),
    ).toEqual({ inProgress: false, errors });
  });

  it('resets on unload', () => {
    expect(settingsReducer({ inProgress: true, errors: {} }, settingsPageUnloaded())).toEqual({});
  });
});
