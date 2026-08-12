import { createFeatureSelector, createSelector } from '@ngrx/store';

import { AuthState } from './auth.reducer';
import { CommonState } from './common.reducer';

export const selectAuth = createFeatureSelector<AuthState>('auth');
export const selectCommon = createFeatureSelector<CommonState>('common');

export const selectAuthErrors = createSelector(selectAuth, (auth) => auth.errors ?? null);
export const selectAuthInProgress = createSelector(selectAuth, (auth) => !!auth.inProgress);
export const selectAuthEmail = createSelector(selectAuth, (auth) => auth.email ?? '');
export const selectAuthPassword = createSelector(selectAuth, (auth) => auth.password ?? '');
export const selectAuthUsername = createSelector(selectAuth, (auth) => auth.username ?? '');

export const selectAppName = createSelector(selectCommon, (common) => common.appName);
export const selectAppLoaded = createSelector(selectCommon, (common) => !!common.appLoaded);
export const selectCurrentUser = createSelector(selectCommon, (common) => common.currentUser ?? null);
export const selectRedirectTo = createSelector(selectCommon, (common) => common.redirectTo ?? null);
export const selectViewChangeCounter = createSelector(
  selectCommon,
  (common) => common.viewChangeCounter,
);
