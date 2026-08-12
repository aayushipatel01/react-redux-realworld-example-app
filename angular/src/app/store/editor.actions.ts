import { createAction, props } from '@ngrx/store';

import { ArticleFields, ArticleResponse, ErrorResponse } from '../core/models';
import * as types from './action-types';

export const editorPageLoadedRequested = createAction(
  types.EDITOR_PAGE_LOADED_REQUESTED,
  props<{ slug: string | null }>(),
);

export const editorPageLoaded = createAction(
  types.EDITOR_PAGE_LOADED,
  props<{ payload: ArticleResponse | null }>(),
);

export const editorPageUnloaded = createAction(types.EDITOR_PAGE_UNLOADED);

export const articleSubmittedRequested = createAction(
  types.ARTICLE_SUBMITTED_REQUESTED,
  props<{ slug: string; article: ArticleFields }>(),
);

/** Moved here from common.actions.ts, which parked it until this slice was migrated. */
export const articleSubmitted = createAction(
  types.ARTICLE_SUBMITTED,
  props<{ payload: ArticleResponse }>(),
);

export const articleSubmitFailed = createAction(
  types.ARTICLE_SUBMIT_FAILED,
  props<{ payload: ErrorResponse | null }>(),
);

export const addTag = createAction(types.ADD_TAG);

export const removeTag = createAction(types.REMOVE_TAG, props<{ tag: string }>());

export const updateFieldEditor = createAction(
  types.UPDATE_FIELD_EDITOR,
  props<{ key: string; value: string }>(),
);
