import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Actions, provideEffects } from '@ngrx/effects';
import { Action, Store, provideStore } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';

import { routes } from '../app.routes';
import { API_ROOT } from '../core/api.service';
import { Article, Comment } from '../core/models';
import * as types from './action-types';
import {
  addCommentRequested,
  articlePageLoadedRequested,
  deleteArticleRequested,
  deleteCommentRequested,
} from './article.actions';
import { articleEffects } from './article.effects';
import { articleReducer } from './article.reducer';
import { authEffects } from './auth.effects';
import { authReducer } from './auth.reducer';
import { commonReducer } from './common.reducer';
import {
  selectArticle,
  selectArticleCommentErrors,
  selectArticleComments,
  selectRedirectTo,
} from './selectors';

const ROOT = 'https://conduit.productionready.io/api';
const author = { username: 'jane', image: 'jane.png', bio: null, following: false };

const article = {
  slug: 'my-slug',
  title: 'Title',
  description: 'desc',
  body: '# body',
  tagList: ['ng'],
  createdAt: '2020-01-01T00:00:00.000Z',
  updatedAt: '2020-01-01T00:00:00.000Z',
  favorited: false,
  favoritesCount: 0,
  author,
} satisfies Article;

const comment: Comment = {
  id: 1,
  body: 'nice',
  createdAt: '2020-01-01T00:00:00.000Z',
  updatedAt: '2020-01-01T00:00:00.000Z',
  author,
};

describe('article effects', () => {
  let store: Store;
  let http: HttpTestingController;
  let dispatched: Action[];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore({ article: articleReducer, auth: authReducer, common: commonReducer }),
        provideEffects(authEffects, articleEffects),
        { provide: API_ROOT, useValue: ROOT },
      ],
    });
    store = TestBed.inject(Store);
    http = TestBed.inject(HttpTestingController);
    dispatched = [];
    TestBed.inject(Actions).subscribe((action) => dispatched.push(action));
  });

  it('batches the article and its comments like Promise.all in Article.componentWillMount', async () => {
    store.dispatch(articlePageLoadedRequested({ slug: 'my-slug' }));

    const articleRequest = http.expectOne(`${ROOT}/articles/my-slug`);
    const commentsRequest = http.expectOne(`${ROOT}/articles/my-slug/comments`);
    expect(articleRequest.request.method).toBe('GET');
    expect(commentsRequest.request.method).toBe('GET');
    articleRequest.flush({ article });
    commentsRequest.flush({ comments: [comment] });

    expect(dispatched.map((action) => action.type)).toEqual([
      types.ARTICLE_PAGE_LOADED_REQUESTED,
      types.ASYNC_START,
      types.ASYNC_END,
      types.ARTICLE_PAGE_LOADED,
    ]);
    expect(await firstValueFrom(store.select(selectArticle))).toEqual(article);
    expect(await firstValueFrom(store.select(selectArticleComments))).toEqual([comment]);
  });

  it('leaves the article unset when the batched load fails', async () => {
    store.dispatch(articlePageLoadedRequested({ slug: 'my-slug' }));
    // forkJoin cancels the sibling request, exactly as a rejected Promise.all short-circuited.
    http.expectOne(`${ROOT}/articles/my-slug/comments`);
    http.expectOne(`${ROOT}/articles/my-slug`).flush(null, { status: 404, statusText: '' });

    expect(dispatched.map((action) => action.type)).toEqual([
      types.ARTICLE_PAGE_LOADED_REQUESTED,
      types.ASYNC_START,
      types.ASYNC_END,
      types.ARTICLE_PAGE_LOADED,
    ]);
    expect(await firstValueFrom(store.select(selectArticle))).toBeNull();
  });

  it('DELETEs the article and redirects home through the common reducer', async () => {
    store.dispatch(deleteArticleRequested({ slug: 'my-slug' }));

    const request = http.expectOne(`${ROOT}/articles/my-slug`);
    expect(request.request.method).toBe('DELETE');
    request.flush(null);

    expect(dispatched.map((action) => action.type)).toEqual([
      types.DELETE_ARTICLE_REQUESTED,
      types.ASYNC_START,
      types.ASYNC_END,
      types.DELETE_ARTICLE,
    ]);
    expect(await firstValueFrom(store.select(selectRedirectTo))).toBe('/');
  });

  it('POSTs the comment with the same body as agent.Comments.create', async () => {
    store.dispatch(addCommentRequested({ slug: 'my-slug', body: 'nice' }));

    const request = http.expectOne(`${ROOT}/articles/my-slug/comments`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ comment: { body: 'nice' } });
    request.flush({ comment });

    expect(dispatched.map((action) => action.type)).toEqual([
      types.ADD_COMMENT_REQUESTED,
      types.ASYNC_START,
      types.ASYNC_END,
      types.ADD_COMMENT,
    ]);
    expect(await firstValueFrom(store.select(selectArticleComments))).toEqual([comment]);
  });

  it('keeps the comment errors when the comment cannot be created', async () => {
    store.dispatch(addCommentRequested({ slug: 'my-slug', body: '' }));
    http
      .expectOne(`${ROOT}/articles/my-slug/comments`)
      .flush({ errors: { body: ["can't be blank"] } }, { status: 422, statusText: '' });

    expect(await firstValueFrom(store.select(selectArticleCommentErrors))).toEqual({
      body: ["can't be blank"],
    });
  });

  it('DELETEs the comment and drops it from the list', async () => {
    store.dispatch(articlePageLoadedRequested({ slug: 'my-slug' }));
    http.expectOne(`${ROOT}/articles/my-slug`).flush({ article });
    http.expectOne(`${ROOT}/articles/my-slug/comments`).flush({ comments: [comment] });

    store.dispatch(deleteCommentRequested({ slug: 'my-slug', commentId: 1 }));
    const request = http.expectOne(`${ROOT}/articles/my-slug/comments/1`);
    expect(request.request.method).toBe('DELETE');
    request.flush(null);

    expect(dispatched.map((action) => action.type).slice(-4)).toEqual([
      types.DELETE_COMMENT_REQUESTED,
      types.ASYNC_START,
      types.ASYNC_END,
      types.DELETE_COMMENT,
    ]);
    expect(await firstValueFrom(store.select(selectArticleComments))).toEqual([]);
  });
});
