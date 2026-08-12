import { createFeatureSelector, createSelector } from '@ngrx/store';

import { ArticleState } from './article.reducer';
import { AuthState } from './auth.reducer';
import { CommonState } from './common.reducer';
import { SettingsState } from './settings.reducer';

export const selectAuth = createFeatureSelector<AuthState>('auth');
export const selectCommon = createFeatureSelector<CommonState>('common');
export const selectSettings = createFeatureSelector<SettingsState>('settings');
export const selectArticleState = createFeatureSelector<ArticleState>('article');

export const selectArticle = createSelector(
  selectArticleState,
  (article) => article.article ?? null,
);
export const selectArticleComments = createSelector(
  selectArticleState,
  (article) => article.comments ?? [],
);
export const selectArticleCommentErrors = createSelector(
  selectArticleState,
  (article) => article.commentErrors ?? null,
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
