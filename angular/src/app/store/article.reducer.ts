import { createReducer, on } from '@ngrx/store';

import { Article, Comment, CommentResponse, ErrorResponse } from '../core/models';
import {
  addComment,
  articlePageLoaded,
  articlePageUnloaded,
  deleteComment,
} from './article.actions';

/** Ported from src/reducers/article.js. */
export interface ArticleState {
  article?: Article;
  comments?: Comment[] | null;
  commentErrors?: { [key: string]: string[] } | null;
}

export const articleInitialState: ArticleState = {};

export const articleReducer = createReducer(
  articleInitialState,
  /**
   * React read `action.payload[0]` unconditionally, so a failed load threw inside the
   * reducer; a failed load is ignored here instead.
   */
  on(articlePageLoaded, (state, action): ArticleState =>
    action.error || !action.payload
      ? state
      : {
          ...state,
          article: action.payload[0].article,
          comments: action.payload[1].comments,
        },
  ),
  on(articlePageUnloaded, (): ArticleState => ({})),
  on(addComment, (state, action): ArticleState => ({
    ...state,
    commentErrors: action.error ? (action.payload as ErrorResponse | null)?.errors ?? null : null,
    // React used `concat`, so a new comment lands at the end of the list.
    comments: action.error
      ? null
      : (state.comments ?? []).concat([(action.payload as CommentResponse).comment]),
  })),
  on(deleteComment, (state, { commentId }): ArticleState => ({
    ...state,
    comments: (state.comments ?? []).filter((comment) => comment.id !== commentId),
  })),
);
