import * as types from './action-types';
import {
  asyncStart,
  login,
  loginPageUnloaded,
  register,
  updateFieldAuth,
} from './auth.actions';
import { authInitialState, authReducer } from './auth.reducer';

describe('authReducer', () => {
  it('sets inProgress on ASYNC_START for LOGIN/REGISTER only', () => {
    expect(authReducer(authInitialState, asyncStart({ subtype: types.LOGIN })).inProgress).toBe(true);
    expect(authReducer(authInitialState, asyncStart({ subtype: types.REGISTER })).inProgress).toBe(
      true,
    );
    expect(
      authReducer(authInitialState, asyncStart({ subtype: types.APP_LOAD })),
    ).toEqual(authInitialState);
  });

  it('clears inProgress and errors on success', () => {
    const state = authReducer(
      { inProgress: true },
      login({ payload: { user: { email: 'a@b.c', token: 't', username: 'u' } } }),
    );
    expect(state).toEqual({ inProgress: false, errors: null });
  });

  it('takes errors from the error payload', () => {
    const errors = { email: ['is invalid'] };
    const state = authReducer({ inProgress: true }, register({ payload: { errors }, error: true }));
    expect(state).toEqual({ inProgress: false, errors });
  });

  it('updates fields and resets on unload', () => {
    const withField = authReducer(authInitialState, updateFieldAuth({ key: 'email', value: 'a' }));
    expect(withField.email).toBe('a');
    expect(authReducer(withField, loginPageUnloaded())).toEqual({});
  });
});
