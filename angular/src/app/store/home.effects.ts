import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { forkJoin } from 'rxjs';
import { switchMap } from 'rxjs/operators';

import { ArticlesService } from '../core/articles.service';
import { ArticlesResponse, Pager, TagsResponse } from '../core/models';
import { TagsService } from '../core/tags.service';
import * as types from './action-types';
import {
  applyTagFilter,
  applyTagFilterRequested,
  changeTab,
  changeTabRequested,
  homePageLoaded,
  homePageLoadedRequested,
} from './home.actions';
import { promiseEffect } from './promise-effect';

/** `Promise.all([Tags.getAll(), articlesPromise()])` in src/components/Home/index.js. */
export const homePageLoadedEffect = createEffect(
  (
    actions$ = inject(Actions),
    store = inject(Store),
    articles = inject(ArticlesService),
    tags = inject(TagsService),
  ) =>
    actions$.pipe(
      ofType(homePageLoadedRequested),
      switchMap(({ tab, pager }) =>
        promiseEffect<[TagsResponse, ArticlesResponse]>(store, {
          subtype: types.HOME_PAGE_LOADED,
          work: () => forkJoin([tags.getAll(), articles.query(pager)]),
          success: (payload) => homePageLoaded({ tab, pager, payload }),
          failure: () => homePageLoaded({ tab, pager, payload: null, error: true }),
        }),
      ),
    ),
  { functional: true },
);

export const changeTabEffect = createEffect(
  (actions$ = inject(Actions), store = inject(Store), articles = inject(ArticlesService)) =>
    actions$.pipe(
      ofType(changeTabRequested),
      switchMap(({ tab, pager }) =>
        promiseEffect<ArticlesResponse>(store, {
          subtype: types.CHANGE_TAB,
          work: () => articles.query(pager),
          success: (payload) => changeTab({ tab, pager, payload }),
          failure: () => changeTab({ tab, pager, payload: null, error: true }),
        }),
      ),
    ),
  { functional: true },
);

export const applyTagFilterEffect = createEffect(
  (actions$ = inject(Actions), store = inject(Store), articles = inject(ArticlesService)) =>
    actions$.pipe(
      ofType(applyTagFilterRequested),
      switchMap(({ tag }) => {
        const pager: Pager = { type: 'byTag', tag };

        return promiseEffect<ArticlesResponse>(store, {
          subtype: types.APPLY_TAG_FILTER,
          work: () => articles.query(pager),
          success: (payload) => applyTagFilter({ tag, pager, payload }),
          failure: () => applyTagFilter({ tag, pager, payload: null, error: true }),
        });
      }),
    ),
  { functional: true },
);

export const homeEffects = { homePageLoadedEffect, changeTabEffect, applyTagFilterEffect };
