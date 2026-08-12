import { createAction, props } from '@ngrx/store';

import { Article, ArticleResponse, ArticlesResponse, Pager } from '../core/models';
import * as types from './action-types';

/**
 * Dispatched by the shared list components (src/components/ListPagination.js and
 * src/components/ArticlePreview.js), which the home and profile feeds both render.
 */
export const setPageRequested = createAction(
  types.SET_PAGE_REQUESTED,
  props<{ page: number; pager: Pager | null }>(),
);

export const setPage = createAction(
  types.SET_PAGE,
  props<{ page: number; payload: ArticlesResponse | null; error?: boolean }>(),
);

export const articleFavoritedRequested = createAction(
  types.ARTICLE_FAVORITED_REQUESTED,
  props<{ slug: string }>(),
);

export const articleFavorited = createAction(
  types.ARTICLE_FAVORITED,
  props<{ payload: ArticleResponse<Article> | null; error?: boolean }>(),
);

export const articleUnfavoritedRequested = createAction(
  types.ARTICLE_UNFAVORITED_REQUESTED,
  props<{ slug: string }>(),
);

export const articleUnfavorited = createAction(
  types.ARTICLE_UNFAVORITED,
  props<{ payload: ArticleResponse<Article> | null; error?: boolean }>(),
);
