import { createReducer, on } from '@ngrx/store';

import { Article, Pager } from '../core/models';
import {
  articleFavorited,
  articleUnfavorited,
  setPage,
} from './article-list.actions';
import { applyTagFilter, changeTab, homePageLoaded, homePageUnloaded } from './home.actions';

/**
 * Ported from src/reducers/articleList.js. The PROFILE_PAGE_LOADED /
 * PROFILE_FAVORITES_PAGE_LOADED (and their unload) cases belong to the profile slice and
 * are added there; every home-owned case below matches the React reducer field for field.
 */
export interface ArticleListState {
  pager?: Pager;
  articles?: Article[];
  articlesCount?: number;
  currentPage?: number;
  tab?: string | null;
  tag?: string | null;
  /** The React reducer also copied the tag list into this slice on HOME_PAGE_LOADED. */
  tags?: string[];
}

export const articleListInitialState: ArticleListState = {};

const updateFavorite = (state: ArticleListState, article: Article): ArticleListState => ({
  ...state,
  articles: (state.articles ?? []).map((current) =>
    current.slug === article.slug
      ? { ...current, favorited: article.favorited, favoritesCount: article.favoritesCount }
      : current,
  ),
});

export const articleListReducer = createReducer(
  articleListInitialState,
  on(articleFavorited, articleUnfavorited, (state, action): ArticleListState =>
    action.error || !action.payload ? state : updateFavorite(state, action.payload.article),
  ),
  on(setPage, (state, action): ArticleListState =>
    action.error || !action.payload
      ? state
      : {
          ...state,
          articles: action.payload.articles,
          articlesCount: action.payload.articlesCount,
          currentPage: action.page,
        },
  ),
  on(applyTagFilter, (state, action): ArticleListState =>
    action.error || !action.payload
      ? state
      : {
          ...state,
          pager: action.pager,
          articles: action.payload.articles,
          articlesCount: action.payload.articlesCount,
          tab: null,
          tag: action.tag,
          currentPage: 0,
        },
  ),
  on(homePageLoaded, (state, action): ArticleListState =>
    action.error || !action.payload
      ? state
      : {
          ...state,
          pager: action.pager,
          tags: action.payload[0].tags,
          articles: action.payload[1].articles,
          articlesCount: action.payload[1].articlesCount,
          currentPage: 0,
          tab: action.tab,
        },
  ),
  on(homePageUnloaded, (): ArticleListState => ({})),
  on(changeTab, (state, action): ArticleListState =>
    action.error || !action.payload
      ? state
      : {
          ...state,
          pager: action.pager,
          articles: action.payload.articles,
          articlesCount: action.payload.articlesCount,
          tab: action.tab,
          currentPage: 0,
          tag: null,
        },
  ),
);
