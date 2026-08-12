import { createFeatureSelector, createSelector } from '@ngrx/store';

import { Profile } from '../core/models';
import { AuthState } from './auth.reducer';
import { CommonState } from './common.reducer';
import { ProfileState } from './profile.reducer';
import { SettingsState } from './settings.reducer';

export const selectAuth = createFeatureSelector<AuthState>('auth');
export const selectCommon = createFeatureSelector<CommonState>('common');
export const selectSettings = createFeatureSelector<SettingsState>('settings');
export const selectProfileState = createFeatureSelector<ProfileState>('profile');

/**
 * `state.profile` in src/components/Profile.js. React rendered nothing until the profile
 * had a username, which the empty initial state stands in for.
 */
export const selectProfile = createSelector(selectProfileState, (profile): Profile | null =>
  profile.username ? (profile as Profile) : null,
);

export const selectAuthErrors = createSelector(selectAuth, (auth) => auth.errors ?? null);
export const selectAuthInProgress = createSelector(selectAuth, (auth) => !!auth.inProgress);
export const selectAuthEmail = createSelector(selectAuth, (auth) => auth.email ?? '');
export const selectAuthPassword = createSelector(selectAuth, (auth) => auth.password ?? '');
export const selectAuthUsername = createSelector(selectAuth, (auth) => auth.username ?? '');

export const selectSettingsErrors = createSelector(
  selectSettings,
  (settings) => settings.errors ?? null,
);
export const selectSettingsInProgress = createSelector(
  selectSettings,
  (settings) => !!settings.inProgress,
);

export const selectAppName = createSelector(selectCommon, (common) => common.appName);
export const selectAppLoaded = createSelector(selectCommon, (common) => !!common.appLoaded);
export const selectCurrentUser = createSelector(selectCommon, (common) => common.currentUser ?? null);
export const selectRedirectTo = createSelector(selectCommon, (common) => common.redirectTo ?? null);
export const selectViewChangeCounter = createSelector(
  selectCommon,
  (common) => common.viewChangeCounter,
);
