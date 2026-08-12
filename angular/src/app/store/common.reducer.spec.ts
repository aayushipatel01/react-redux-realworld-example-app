import { Article } from '../core/models';
import { articlePageUnloaded, deleteArticle } from './article.actions';
import {
  appLoad,
  login,
  loginPageUnloaded,
  logout,
  redirect,
  registerPageUnloaded,
} from './auth.actions';
import {
  articleSubmitted,
  editorPageUnloaded,
  homePageUnloaded,
  profileFavoritesPageUnloaded,
  profilePageUnloaded,
} from './common.actions';
import { commonInitialState, commonReducer } from './common.reducer';
import { settingsPageUnloaded, settingsSaved } from './settings.actions';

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

  it('sets appLoaded, token and currentUser on APP_LOAD', () => {
    const state = commonReducer(commonInitialState, appLoad({ token: 'jwt-token', payload: { user } }));
    expect(state).toEqual(
      jasmine.objectContaining({ appLoaded: true, token: 'jwt-token', currentUser: user }),
    );
  });

  it('sets appLoaded with a null currentUser when APP_LOAD has no payload', () => {
    const state = commonReducer(commonInitialState, appLoad({ token: null, payload: null }));
    expect(state).toEqual(jasmine.objectContaining({ appLoaded: true, token: null, currentUser: null }));
  });

  it('redirects to the new article on ARTICLE_SUBMITTED', () => {
    const state = commonReducer(
      commonInitialState,
      articleSubmitted({ payload: { article: { slug: 'how-to-train-your-dragon' } as Article } }),
    );
    expect(state.redirectTo).toBe('/article/how-to-train-your-dragon');
  });

  it('updates currentUser on SETTINGS_SAVED and clears it on error', () => {
    const saved = commonReducer(commonInitialState, settingsSaved({ payload: { user } }));
    expect(saved).toEqual(jasmine.objectContaining({ currentUser: user, redirectTo: '/' }));

    const failed = commonReducer(saved, settingsSaved({ payload: null, error: true }));
    expect(failed).toEqual(jasmine.objectContaining({ currentUser: null, redirectTo: null }));
  });

  it('redirects home on DELETE_ARTICLE', () => {
    expect(commonReducer(commonInitialState, deleteArticle()).redirectTo).toBe('/');
  });

  it('increments viewChangeCounter on every page unload action', () => {
    const unloads = [
      articlePageUnloaded(),
      editorPageUnloaded(),
      homePageUnloaded(),
      profilePageUnloaded(),
      profileFavoritesPageUnloaded(),
      settingsPageUnloaded(),
      loginPageUnloaded(),
      registerPageUnloaded(),
    ];
    const state = unloads.reduce(commonReducer, commonInitialState);
    expect(state.viewChangeCounter).toBe(unloads.length);
  });
});
