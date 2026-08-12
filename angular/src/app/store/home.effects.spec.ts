import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Actions, provideEffects } from '@ngrx/effects';
import { Action, Store, provideStore } from '@ngrx/store';

import { API_ROOT } from '../core/api.service';
import { Article } from '../core/models';
import * as types from './action-types';
import { articleListReducer } from './article-list.reducer';
import { authReducer } from './auth.reducer';
import { commonReducer } from './common.reducer';
import {
  applyTagFilterRequested,
  changeTabRequested,
  homePageLoadedRequested,
} from './home.actions';
import { homeEffects } from './home.effects';
import { homeReducer } from './home.reducer';
import { selectArticles, selectHomeTags, selectTab, selectTag } from './selectors';

const ROOT = 'https://conduit.productionready.io/api';

const article: Article = {
  slug: 'a',
  title: 'title a',
  description: 'description',
  createdAt: '2020-01-01T00:00:00.000Z',
  tagList: ['angular'],
  favorited: false,
  favoritesCount: 0,
  author: { username: 'jane', image: 'jane.png', bio: null, following: false },
};
const articles = { articles: [article], articlesCount: 1 };

describe('home effects', () => {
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
        provideEffects(homeEffects),
        { provide: API_ROOT, useValue: ROOT },
      ],
    });
    store = TestBed.inject(Store);
    http = TestBed.inject(HttpTestingController);
    dispatched = [];
    TestBed.inject(Actions).subscribe((action) => dispatched.push(action));
  });

  const types_of = () => dispatched.map((action) => action.type);
  const snapshot = <T>(selector: (state: object) => T): T => {
    let value!: T;
    store.select(selector).subscribe((next) => (value = next)).unsubscribe();
    return value;
  };

  it('requests tags and the global feed together on HOME_PAGE_LOADED', () => {
    store.dispatch(homePageLoadedRequested({ tab: 'all', pager: { type: 'all' } }));

    http.expectOne({ method: 'GET', url: `${ROOT}/tags` }).flush({ tags: ['angular'] });
    http
      .expectOne({ method: 'GET', url: `${ROOT}/articles?limit=10&offset=0` })
      .flush(articles);

    expect(types_of()).toEqual([
      types.HOME_PAGE_LOADED_REQUESTED,
      types.ASYNC_START,
      types.ASYNC_END,
      types.HOME_PAGE_LOADED,
    ]);
    expect(snapshot(selectHomeTags)).toEqual(['angular']);
    expect(snapshot(selectArticles)).toEqual([article]);
    expect(snapshot(selectTab)).toBe('all');
  });

  it('requests the personal feed when the feed pager is used', () => {
    store.dispatch(homePageLoadedRequested({ tab: 'feed', pager: { type: 'feed' } }));

    http.expectOne(`${ROOT}/tags`).flush({ tags: [] });
    http
      .expectOne({ method: 'GET', url: `${ROOT}/articles/feed?limit=10&offset=0` })
      .flush(articles);

    expect(snapshot(selectTab)).toBe('feed');
  });

  it('refetches the list on CHANGE_TAB', () => {
    store.dispatch(changeTabRequested({ tab: 'feed', pager: { type: 'feed' } }));

    http.expectOne(`${ROOT}/articles/feed?limit=10&offset=0`).flush(articles);

    expect(types_of()).toEqual([
      types.CHANGE_TAB_REQUESTED,
      types.ASYNC_START,
      types.ASYNC_END,
      types.CHANGE_TAB,
    ]);
    expect(snapshot(selectTab)).toBe('feed');
  });

  it('encodes the tag and stores it as the active tab on APPLY_TAG_FILTER', () => {
    store.dispatch(applyTagFilterRequested({ tag: 'c#' }));

    http
      .expectOne({ method: 'GET', url: `${ROOT}/articles?tag=c%23&limit=10&offset=0` })
      .flush(articles);

    expect(types_of()).toEqual([
      types.APPLY_TAG_FILTER_REQUESTED,
      types.ASYNC_START,
      types.ASYNC_END,
      types.APPLY_TAG_FILTER,
    ]);
    expect(snapshot(selectTag)).toBe('c#');
    expect(snapshot(selectTab)).toBeNull();
  });

  it('marks HOME_PAGE_LOADED as failed without touching the state', () => {
    store.dispatch(homePageLoadedRequested({ tab: 'all', pager: { type: 'all' } }));

    const tagsRequest = http.expectOne(`${ROOT}/tags`);
    http.expectOne(`${ROOT}/articles?limit=10&offset=0`).flush(articles);
    tagsRequest.flush(null, { status: 500, statusText: '' });

    const loaded = dispatched.find(
      (action) => action.type === types.HOME_PAGE_LOADED,
    ) as unknown as { error?: boolean; payload: unknown };
    expect(loaded.error).toBe(true);
    expect(loaded.payload).toBeNull();
    expect(snapshot(selectHomeTags)).toBeNull();
  });
});
