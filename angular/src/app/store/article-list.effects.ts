import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { mergeMap, switchMap } from 'rxjs/operators';

import { ArticlesService } from '../core/articles.service';
import { Article, ArticleResponse, ArticlesResponse } from '../core/models';
import * as types from './action-types';
import {
  articleFavorited,
  articleFavoritedRequested,
  articleUnfavorited,
  articleUnfavoritedRequested,
  setPage,
  setPageRequested,
} from './article-list.actions';
import { promiseEffect } from './promise-effect';

/** `ListPagination` fell back to `Articles.all(page)` when no pager was supplied. */
export const setPageEffect = createEffect(
  (actions$ = inject(Actions), store = inject(Store), articles = inject(ArticlesService)) =>
    actions$.pipe(
      ofType(setPageRequested),
      switchMap(({ page, pager }) =>
        promiseEffect<ArticlesResponse>(store, {
          subtype: types.SET_PAGE,
          work: () => (pager ? articles.query(pager, page) : articles.all(page)),
          success: (payload) => setPage({ page, payload }),
          failure: () => setPage({ page, payload: null, error: true }),
        }),
      ),
    ),
  { functional: true },
);

/** Favoriting is per article, so requests run concurrently as they did in React. */
export const articleFavoritedEffect = createEffect(
  (actions$ = inject(Actions), store = inject(Store), articles = inject(ArticlesService)) =>
    actions$.pipe(
      ofType(articleFavoritedRequested),
      mergeMap(({ slug }) =>
        promiseEffect<ArticleResponse<Article>>(store, {
          subtype: types.ARTICLE_FAVORITED,
          work: () => articles.favorite(slug),
          success: (payload) => articleFavorited({ payload }),
          failure: () => articleFavorited({ payload: null, error: true }),
        }),
      ),
    ),
  { functional: true },
);

export const articleUnfavoritedEffect = createEffect(
  (actions$ = inject(Actions), store = inject(Store), articles = inject(ArticlesService)) =>
    actions$.pipe(
      ofType(articleUnfavoritedRequested),
      mergeMap(({ slug }) =>
        promiseEffect<ArticleResponse<Article>>(store, {
          subtype: types.ARTICLE_UNFAVORITED,
          work: () => articles.unfavorite(slug),
          success: (payload) => articleUnfavorited({ payload }),
          failure: () => articleUnfavorited({ payload: null, error: true }),
        }),
      ),
    ),
  { functional: true },
);

export const articleListEffects = {
  setPageEffect,
  articleFavoritedEffect,
  articleUnfavoritedEffect,
};
