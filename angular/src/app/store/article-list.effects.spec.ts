import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Actions, provideEffects } from '@ngrx/effects';
import { Action, Store, provideStore } from '@ngrx/store';

import { API_ROOT } from '../core/api.service';
import { Article } from '../core/models';
import * as types from './action-types';
import {
  articleFavoritedRequested,
  articleUnfavoritedRequested,
  setPageRequested,
} from './article-list.actions';
import { articleListEffects } from './article-list.effects';
import { articleListReducer } from './article-list.reducer';
import { authReducer } from './auth.reducer';
import { commonReducer } from './common.reducer';
import { homeReducer } from './home.reducer';
import { selectArticles, selectCurrentPage } from './selectors';

const ROOT = 'https://conduit.productionready.io/api';

const article = (favorited = false, favoritesCount = 0): Article => ({
  slug: 'a',
  title: 'title a',
  description: 'description',
  createdAt: '2020-01-01T00:00:00.000Z',
  tagList: ['angular'],
  favorited,
  favoritesCount,
  author: { username: 'jane', image: 'jane.png', bio: null, following: false },
});

describe('article list effects', () => {
  let store: Store;
  let http: HttpTestingController;
  let dispatched: Action[];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore({
          auth: authReducer,
          common: commonReducer,
          home: homeReducer,
          articleList: articleListReducer,
        }),
        provideEffects(articleListEffects),
        { provide: API_ROOT, useValue: ROOT },
      ],
    });
    store = TestBed.inject(Store);
    http = TestBed.inject(HttpTestingController);
    dispatched = [];
    TestBed.inject(Actions).subscribe((action) => dispatched.push(action));
  });

  const types_of = () => dispatched.map((action) => action.type);

  it('pages through the active pager with the React offset arithmetic', () => {
    store.dispatch(setPageRequested({ page: 3, pager: { type: 'byTag', tag: 'angular' } }));

    http
      .expectOne({ method: 'GET', url: `${ROOT}/articles?tag=angular&limit=10&offset=30` })
      .flush({ articles: [article()], articlesCount: 42 });

    expect(types_of()).toEqual([
      types.SET_PAGE_REQUESTED,
      types.ASYNC_START,
      types.ASYNC_END,
      types.SET_PAGE,
    ]);
    let currentPage = -1;
    store.select(selectCurrentPage).subscribe((page) => (currentPage = page));
    expect(currentPage).toBe(3);
  });

  it('falls back to the global feed when no pager is set, as ListPagination did', () => {
    store.dispatch(setPageRequested({ page: 1, pager: null }));

    const request = http.expectOne({ method: 'GET', url: `${ROOT}/articles?limit=10&offset=10` });
    request.flush({ articles: [], articlesCount: 0 });

    expect(request.request.urlWithParams).toBe(`${ROOT}/articles?limit=10&offset=10`);
    expect(types_of()).toContain(types.SET_PAGE);
  });

  it('favorites with POST and updates the article in place', () => {
    store.dispatch(setPageRequested({ page: 0, pager: { type: 'all' } }));
    http
      .expectOne(`${ROOT}/articles?limit=10&offset=0`)
      .flush({ articles: [article()], articlesCount: 1 });
    dispatched = [];

    store.dispatch(articleFavoritedRequested({ slug: 'a' }));
    const request = http.expectOne(`${ROOT}/articles/a/favorite`);
    expect(request.request.method).toBe('POST');
    request.flush({ article: article(true, 1) });

    expect(types_of()).toEqual([
      types.ARTICLE_FAVORITED_REQUESTED,
      types.ASYNC_START,
      types.ASYNC_END,
      types.ARTICLE_FAVORITED,
    ]);
    const seen: (Article[] | null)[] = [];
    store.select(selectArticles).subscribe((next) => seen.push(next));
    expect(seen[0]).toEqual([article(true, 1)]);
  });

  it('unfavorites with DELETE', () => {
    store.dispatch(articleUnfavoritedRequested({ slug: 'a' }));

    const request = http.expectOne(`${ROOT}/articles/a/favorite`);
    expect(request.request.method).toBe('DELETE');
    request.flush({ article: article() });

    expect(types_of()).toEqual([
      types.ARTICLE_UNFAVORITED_REQUESTED,
      types.ASYNC_START,
      types.ASYNC_END,
      types.ARTICLE_UNFAVORITED,
    ]);
  });

  it('flags the failure path instead of updating the list', () => {
    store.dispatch(articleFavoritedRequested({ slug: 'a' }));

    http
      .expectOne(`${ROOT}/articles/a/favorite`)
      .flush(null, { status: 401, statusText: 'Unauthorized' });

    const favorited = dispatched.find(
      (action) => action.type === types.ARTICLE_FAVORITED,
    ) as unknown as { error?: boolean };
    expect(favorited.error).toBe(true);
  });
});
