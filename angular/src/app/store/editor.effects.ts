import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

import { EditorService } from '../core/editor.service';
import { ArticleResponse, ErrorResponse } from '../core/models';
import * as types from './action-types';
import {
  articleSubmitFailed,
  articleSubmitted,
  articleSubmittedRequested,
  editorPageLoaded,
  editorPageLoadedRequested,
} from './editor.actions';
import { promiseEffect } from './promise-effect';

/**
 * `Editor.componentWillMount` dispatched EDITOR_PAGE_LOADED with either
 * `agent.Articles.get(slug)` or a plain `null`, so without a slug there is no request and
 * no ASYNC_START/ASYNC_END pair.
 */
export const editorPageLoadedEffect = createEffect(
  (actions$ = inject(Actions), store = inject(Store), editor = inject(EditorService)) =>
    actions$.pipe(
      ofType(editorPageLoadedRequested),
      switchMap(({ slug }) => {
        if (!slug) {
          return of(editorPageLoaded({ payload: null }));
        }
        return promiseEffect<ArticleResponse>(store, {
          subtype: types.EDITOR_PAGE_LOADED,
          work: () => editor.get(slug),
          // React passed the error body straight through, so the reducer read
          // `payload.article.slug` off it and threw; an empty form is loaded instead.
          success: (payload) => editorPageLoaded({ payload }),
          failure: () => editorPageLoaded({ payload: null }),
        });
      }),
    ),
  { functional: true },
);

export const articleSubmittedEffect = createEffect(
  (actions$ = inject(Actions), store = inject(Store), editor = inject(EditorService)) =>
    actions$.pipe(
      ofType(articleSubmittedRequested),
      switchMap(({ slug, article }) =>
        promiseEffect<ArticleResponse>(store, {
          subtype: types.ARTICLE_SUBMITTED,
          work: () => (slug ? editor.update(slug, article) : editor.create(article)),
          success: (payload) => articleSubmitted({ payload }),
          failure: (payload) => articleSubmitFailed({ payload: payload as ErrorResponse | null }),
        }),
      ),
    ),
  { functional: true },
);

export const editorEffects = { editorPageLoadedEffect, articleSubmittedEffect };
