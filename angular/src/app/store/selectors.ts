import { createFeatureSelector, createSelector } from '@ngrx/store';

import { ArticleListState } from './article-list.reducer';
import { AuthState } from './auth.reducer';
import { CommonState } from './common.reducer';
import { HomeState } from './home.reducer';
import { SettingsState } from './settings.reducer';

export const selectAuth = createFeatureSelector<AuthState>('auth');
export const selectCommon = createFeatureSelector<CommonState>('common');
export const selectSettings = createFeatureSelector<SettingsState>('settings');
export const selectHome = createFeatureSelector<HomeState>('home');
export const selectArticleList = createFeatureSelector<ArticleListState>('articleList');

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

export const selectHomeTags = createSelector(selectHome, (home) => home.tags ?? null);

export const selectArticles = createSelector(
  selectArticleList,
  (articleList) => articleList.articles ?? null,
);
export const selectArticlesCount = createSelector(
  selectArticleList,
  (articleList) => articleList.articlesCount ?? 0,
);
export const selectCurrentPage = createSelector(
  selectArticleList,
  (articleList) => articleList.currentPage ?? 0,
);
export const selectTab = createSelector(selectArticleList, (articleList) => articleList.tab ?? null);
export const selectTag = createSelector(selectArticleList, (articleList) => articleList.tag ?? null);
export const selectPager = createSelector(
  selectArticleList,
  (articleList) => articleList.pager ?? null,
);

export const selectToken = createSelector(selectCommon, (common) => common.token);
export const selectAppName = createSelector(selectCommon, (common) => common.appName);
export const selectAppLoaded = createSelector(selectCommon, (common) => !!common.appLoaded);
export const selectCurrentUser = createSelector(selectCommon, (common) => common.currentUser ?? null);
export const selectRedirectTo = createSelector(selectCommon, (common) => common.redirectTo ?? null);
export const selectViewChangeCounter = createSelector(
  selectCommon,
  (common) => common.viewChangeCounter,
);
