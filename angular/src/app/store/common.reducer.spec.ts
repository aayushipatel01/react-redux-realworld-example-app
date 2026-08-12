import { login, loginPageUnloaded, logout, redirect } from './auth.actions';
import { commonInitialState, commonReducer } from './common.reducer';

const user = { email: 'a@b.c', token: 'jwt-token', username: 'u' };

describe('commonReducer', () => {
  it('stores token, currentUser and redirectTo on LOGIN success', () => {
    const state = commonReducer(commonInitialState, login({ payload: { user } }));
    expect(state.token).toBe('jwt-token');
    expect(state.currentUser).toEqual(user);
    expect(state.redirectTo).toBe('/');
  });

  it('clears token and currentUser on LOGIN error', () => {
    const state = commonReducer(
      { ...commonInitialState, token: 'old' },
      login({ payload: { errors: { email: ['is invalid'] } }, error: true }),
    );
    expect(state.token).toBeNull();
    expect(state.currentUser).toBeNull();
    expect(state.redirectTo).toBeNull();
  });

  it('clears session on LOGOUT and resets redirectTo on REDIRECT', () => {
    const loggedOut = commonReducer({ ...commonInitialState, token: 'old' }, logout());
    expect(loggedOut).toEqual(
      jasmine.objectContaining({ token: null, currentUser: null, redirectTo: '/' }),
    );
    expect(commonReducer(loggedOut, redirect()).redirectTo).toBeNull();
  });

  it('increments viewChangeCounter on page unload', () => {
    expect(commonReducer(commonInitialState, loginPageUnloaded()).viewChangeCounter).toBe(1);
  });
});
