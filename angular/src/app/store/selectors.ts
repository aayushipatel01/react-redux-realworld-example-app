import { createFeatureSelector, createSelector } from '@ngrx/store';

import { AuthState } from './auth.reducer';
import { CommonState } from './common.reducer';
import { EditorState } from './editor.reducer';
import { SettingsState } from './settings.reducer';

export const selectAuth = createFeatureSelector<AuthState>('auth');
export const selectCommon = createFeatureSelector<CommonState>('common');
export const selectSettings = createFeatureSelector<SettingsState>('settings');
export const selectEditor = createFeatureSelector<EditorState>('editor');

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

export const selectEditorArticleSlug = createSelector(selectEditor, (editor) => editor.articleSlug ?? '');
export const selectEditorTitle = createSelector(selectEditor, (editor) => editor.title ?? '');
export const selectEditorDescription = createSelector(
  selectEditor,
  (editor) => editor.description ?? '',
);
export const selectEditorBody = createSelector(selectEditor, (editor) => editor.body ?? '');
export const selectEditorTagInput = createSelector(selectEditor, (editor) => editor.tagInput ?? '');
export const selectEditorTagList = createSelector(selectEditor, (editor) => editor.tagList ?? []);
export const selectEditorInProgress = createSelector(selectEditor, (editor) => !!editor.inProgress);
export const selectEditorErrors = createSelector(selectEditor, (editor) => editor.errors ?? null);

export const selectAppName = createSelector(selectCommon, (common) => common.appName);
export const selectAppLoaded = createSelector(selectCommon, (common) => !!common.appLoaded);
export const selectCurrentUser = createSelector(selectCommon, (common) => common.currentUser ?? null);
export const selectRedirectTo = createSelector(selectCommon, (common) => common.redirectTo ?? null);
export const selectViewChangeCounter = createSelector(
  selectCommon,
  (common) => common.viewChangeCounter,
);
