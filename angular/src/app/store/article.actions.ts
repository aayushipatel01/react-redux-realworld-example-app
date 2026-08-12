import { createAction, props } from '@ngrx/store';

import { ArticleResponse, CommentResponse, CommentsResponse, ErrorResponse } from '../core/models';
import * as types from './action-types';

export const articlePageLoadedRequested = createAction(
  types.ARTICLE_PAGE_LOADED_REQUESTED,
  props<{ slug: string }>(),
);

/** The payload keeps React's tuple order: `[Articles.get, Comments.forArticle]`. */
export const articlePageLoaded = createAction(
  types.ARTICLE_PAGE_LOADED,
  props<{ payload: [ArticleResponse, CommentsResponse] | null; error?: boolean }>(),
);

export const articlePageUnloaded = createAction(types.ARTICLE_PAGE_UNLOADED);

export const deleteArticleRequested = createAction(
  types.DELETE_ARTICLE_REQUESTED,
  props<{ slug: string }>(),
);

export const deleteArticle = createAction(types.DELETE_ARTICLE);

export const addCommentRequested = createAction(
  types.ADD_COMMENT_REQUESTED,
  props<{ slug: string; body: string }>(),
);

export const addComment = createAction(
  types.ADD_COMMENT,
  props<{ payload: CommentResponse | ErrorResponse | null; error?: boolean }>(),
);

export const deleteCommentRequested = createAction(
  types.DELETE_COMMENT_REQUESTED,
  props<{ slug: string; commentId: number }>(),
);

export const deleteComment = createAction(
  types.DELETE_COMMENT,
  props<{ commentId: number }>(),
);
