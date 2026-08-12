import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Actions, provideEffects } from '@ngrx/effects';
import { Action, Store, provideStore } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';

import { routes } from '../app.routes';
import { API_ROOT } from '../core/api.service';
import * as types from './action-types';
import { authEffects } from './auth.effects';
import { authReducer } from './auth.reducer';
import { commonReducer } from './common.reducer';
import { articleSubmittedRequested, editorPageLoadedRequested } from './editor.actions';
import { editorEffects } from './editor.effects';
import { editorReducer } from './editor.reducer';
import { selectEditor, selectEditorErrors, selectRedirectTo } from './selectors';

const ROOT = 'https://conduit.productionready.io/api';
const article = {
  slug: 'how-to-train-your-dragon',
  title: 'How to train your dragon',
  description: 'Ever wonder how?',
  body: 'It takes a Jacobian',
  tagList: ['dragons'],
};
const fields = {
  title: article.title,
  description: article.description,
  body: article.body,
  tagList: article.tagList,
};

describe('editor effects', () => {
  let store: Store;
  let http: HttpTestingController;
  let dispatched: Action[];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore({ auth: authReducer, common: commonReducer, editor: editorReducer }),
        provideEffects(authEffects, editorEffects),
        { provide: API_ROOT, useValue: ROOT },
      ],
    });
    store = TestBed.inject(Store);
    http = TestBed.inject(HttpTestingController);
    dispatched = [];
    TestBed.inject(Actions).subscribe((action) => dispatched.push(action));
  });

  const types_of = () => dispatched.map((action) => action.type);

  it('GETs the article and seeds the form, as agent.Articles.get did', async () => {
    store.dispatch(editorPageLoadedRequested({ slug: article.slug }));

    const request = http.expectOne(`${ROOT}/articles/${article.slug}`);
    expect(request.request.method).toBe('GET');
    request.flush({ article });

    expect(types_of()).toEqual([
      types.EDITOR_PAGE_LOADED_REQUESTED,
      types.ASYNC_START,
      types.ASYNC_END,
      types.EDITOR_PAGE_LOADED,
    ]);
    expect(await firstValueFrom(store.select(selectEditor))).toEqual(
      jasmine.objectContaining({ articleSlug: article.slug, title: article.title, tagInput: '' }),
    );
  });

  it('makes no request and resets the form without a slug', async () => {
    store.dispatch(editorPageLoadedRequested({ slug: null }));
    http.expectNone(() => true);

    expect(types_of()).toEqual([types.EDITOR_PAGE_LOADED_REQUESTED, types.EDITOR_PAGE_LOADED]);
    expect(await firstValueFrom(store.select(selectEditor))).toEqual(
      jasmine.objectContaining({ articleSlug: '', title: '', tagList: [] }),
    );
  });

  it('POSTs /articles for a new article and redirects to it', async () => {
    store.dispatch(articleSubmittedRequested({ slug: '', article: fields }));

    const request = http.expectOne(`${ROOT}/articles`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ article: fields });
    request.flush({ article });

    expect(types_of()).toEqual([
      types.ARTICLE_SUBMITTED_REQUESTED,
      types.ASYNC_START,
      types.ASYNC_END,
      types.ARTICLE_SUBMITTED,
    ]);
    expect(await firstValueFrom(store.select(selectRedirectTo))).toBe(`/article/${article.slug}`);
  });

  it('PUTs /articles/:slug without the slug in the body when editing', () => {
    store.dispatch(articleSubmittedRequested({ slug: article.slug, article: fields }));

    const request = http.expectOne(`${ROOT}/articles/${article.slug}`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ article: { ...fields, slug: undefined } });
    expect(JSON.parse(JSON.stringify(request.request.body)).article.slug).toBeUndefined();
    request.flush({ article });
  });

  it('keeps the submit errors and does not redirect on failure', async () => {
    store.dispatch(articleSubmittedRequested({ slug: '', article: fields }));
    http
      .expectOne(`${ROOT}/articles`)
      .flush({ errors: { title: ["can't be blank"] } }, { status: 422, statusText: '' });

    expect(types_of()).toEqual([
      types.ARTICLE_SUBMITTED_REQUESTED,
      types.ASYNC_START,
      types.ASYNC_END,
      types.ARTICLE_SUBMIT_FAILED,
    ]);
    expect(await firstValueFrom(store.select(selectEditorErrors))).toEqual({
      title: ["can't be blank"],
    });
    expect(await firstValueFrom(store.select(selectRedirectTo))).toBeNull();
  });

  it('drops a stale article response when the view changed mid-flight', () => {
    store.dispatch(editorPageLoadedRequested({ slug: article.slug }));
    store.dispatch({ type: types.EDITOR_PAGE_UNLOADED });
    http.expectOne(`${ROOT}/articles/${article.slug}`).flush({ article });

    expect(types_of()).not.toContain(types.ASYNC_END);
  });
});
