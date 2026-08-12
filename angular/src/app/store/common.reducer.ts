import { createReducer, on } from '@ngrx/store';

import { User, UserResponse } from '../core/models';
import {
  appLoad,
  login,
  loginPageUnloaded,
  logout,
  redirect,
  register,
  registerPageUnloaded,
} from './auth.actions';
import {
  articlePageUnloaded,
  articleSubmitted,
  deleteArticle,
  editorPageUnloaded,
  homePageUnloaded,
} from './common.actions';
import { profileFavoritesPageUnloaded, profilePageUnloaded } from './profile.actions';
import { settingsPageUnloaded, settingsSaved } from './settings.actions';

/** Ported from src/reducers/common.js. */
export interface CommonState {
  appName: string;
  token: string | null;
  viewChangeCounter: number;
  appLoaded?: boolean;
  currentUser?: User | null;
  redirectTo?: string | null;
}

export const commonInitialState: CommonState = {
  appName: 'Conduit',
  token: null,
  viewChangeCounter: 0,
};

export const commonReducer = createReducer(
  commonInitialState,
  on(appLoad, (state, { token, payload }): CommonState => ({
    ...state,
    token: token || null,
    appLoaded: true,
    currentUser: payload ? payload.user : null,
  })),
  on(redirect, (state): CommonState => ({ ...state, redirectTo: null })),
  on(logout, (state): CommonState => ({
    ...state,
    redirectTo: '/',
    token: null,
    currentUser: null,
  })),
  on(articleSubmitted, (state, { payload }): CommonState => ({
    ...state,
    redirectTo: `/article/${payload.article.slug}`,
  })),
  on(settingsSaved, (state, action): CommonState => ({
    ...state,
    redirectTo: action.error ? null : '/',
    currentUser: action.error ? null : (action.payload as UserResponse).user,
  })),
  on(login, register, (state, action): CommonState => ({
    ...state,
    redirectTo: action.error ? null : '/',
    token: action.error ? null : (action.payload as UserResponse).user.token,
    currentUser: action.error ? null : (action.payload as UserResponse).user,
  })),
  on(deleteArticle, (state): CommonState => ({ ...state, redirectTo: '/' })),
  on(
    articlePageUnloaded,
    editorPageUnloaded,
    homePageUnloaded,
    profilePageUnloaded,
    profileFavoritesPageUnloaded,
    settingsPageUnloaded,
    loginPageUnloaded,
    registerPageUnloaded,
    (state): CommonState => ({ ...state, viewChangeCounter: state.viewChangeCounter + 1 }),
  ),
);
