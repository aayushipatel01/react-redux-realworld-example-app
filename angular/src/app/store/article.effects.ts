import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { forkJoin } from 'rxjs';
import { switchMap } from 'rxjs/operators';

import { ArticleService } from '../core/article.service';
import { CommentsService } from '../core/comments.service';
import { ArticleResponse, CommentResponse, CommentsResponse } from '../core/models';
import * as types from './action-types';
import {
  addComment,
  addCommentRequested,
  articlePageLoaded,
  articlePageLoadedRequested,
  deleteArticle,
  deleteArticleRequested,
  deleteComment,
  deleteCommentRequested,
} from './article.actions';
import { promiseEffect } from './promise-effect';

/** `Article.componentWillMount` batched both calls with `Promise.all`. */
export const articlePageLoadedEffect = createEffect(
  (
    actions$ = inject(Actions),
    store = inject(Store),
    articles = inject(ArticleService),
    comments = inject(CommentsService),
  ) =>
    actions$.pipe(
      ofType(articlePageLoadedRequested),
      switchMap(({ slug }) =>
        promiseEffect<[ArticleResponse, CommentsResponse]>(store, {
          subtype: types.ARTICLE_PAGE_LOADED,
          work: () => forkJoin([articles.get(slug), comments.forArticle(slug)]),
          success: (payload) => articlePageLoaded({ payload }),
          failure: () => articlePageLoaded({ payload: null, error: true }),
        }),
      ),
    ),
  { functional: true },
);

/** `ArticleActions.del`; the redirect to `/` comes from the `common` reducer. */
export const deleteArticleEffect = createEffect(
  (actions$ = inject(Actions), store = inject(Store), articles = inject(ArticleService)) =>
    actions$.pipe(
      ofType(deleteArticleRequested),
      switchMap(({ slug }) =>
        promiseEffect<void>(store, {
          subtype: types.DELETE_ARTICLE,
          work: () => articles.del(slug),
          success: () => deleteArticle(),
          failure: () => deleteArticle(),
        }),
      ),
    ),
  { functional: true },
);

/** `CommentInput.createComment`. */
export const addCommentEffect = createEffect(
  (actions$ = inject(Actions), store = inject(Store), comments = inject(CommentsService)) =>
    actions$.pipe(
      ofType(addCommentRequested),
      switchMap(({ slug, body }) =>
        promiseEffect<CommentResponse>(store, {
          subtype: types.ADD_COMMENT,
          work: () => comments.create(slug, { body }),
          success: (payload) => addComment({ payload }),
          failure: (payload) => addComment({ payload: payload as never, error: true }),
        }),
      ),
    ),
  { functional: true },
);

/** `DeleteButton.del`, which carried the `commentId` alongside the promise. */
export const deleteCommentEffect = createEffect(
  (actions$ = inject(Actions), store = inject(Store), comments = inject(CommentsService)) =>
    actions$.pipe(
      ofType(deleteCommentRequested),
      switchMap(({ slug, commentId }) =>
        promiseEffect<void>(store, {
          subtype: types.DELETE_COMMENT,
          work: () => comments.delete(slug, commentId),
          success: () => deleteComment({ commentId }),
          failure: () => deleteComment({ commentId }),
        }),
      ),
    ),
  { functional: true },
);

export const articleEffects = {
  articlePageLoadedEffect,
  deleteArticleEffect,
  addCommentEffect,
  deleteCommentEffect,
};
