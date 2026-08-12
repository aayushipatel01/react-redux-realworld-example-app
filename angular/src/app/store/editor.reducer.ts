import { createReducer, on } from '@ngrx/store';

import * as types from './action-types';
import { asyncStart } from './auth.actions';
import {
  addTag,
  articleSubmitFailed,
  articleSubmitted,
  editorPageLoaded,
  editorPageUnloaded,
  removeTag,
  updateFieldEditor,
} from './editor.actions';

/** Ported from src/reducers/editor.js. */
export interface EditorState {
  articleSlug?: string;
  title?: string;
  description?: string;
  body?: string;
  tagInput?: string;
  tagList?: string[];
  inProgress?: boolean | null;
  errors?: { [key: string]: string[] } | null;
}

export const editorInitialState: EditorState = {};

export const editorReducer = createReducer(
  editorInitialState,
  on(editorPageLoaded, (state, { payload }): EditorState => ({
    ...state,
    articleSlug: payload ? payload.article.slug : '',
    title: payload ? payload.article.title : '',
    description: payload ? payload.article.description : '',
    body: payload ? payload.article.body : '',
    tagInput: '',
    tagList: payload ? payload.article.tagList ?? [] : [],
  })),
  on(editorPageUnloaded, (): EditorState => ({})),
  on(articleSubmitted, (state): EditorState => ({ ...state, inProgress: null, errors: null })),
  on(articleSubmitFailed, (state, { payload }): EditorState => ({
    ...state,
    inProgress: null,
    errors: payload ? payload.errors : null,
  })),
  on(asyncStart, (state, { subtype }): EditorState =>
    subtype === types.ARTICLE_SUBMITTED ? { ...state, inProgress: true } : state,
  ),
  on(addTag, (state): EditorState => ({
    ...state,
    tagList: (state.tagList ?? []).concat([state.tagInput ?? '']),
    tagInput: '',
  })),
  on(removeTag, (state, { tag }): EditorState => ({
    ...state,
    tagList: (state.tagList ?? []).filter((existing) => existing !== tag),
  })),
  on(updateFieldEditor, (state, { key, value }): EditorState => ({ ...state, [key]: value })),
);
