import { createAction, props } from '@ngrx/store';

import { ArticlesResponse, Pager, TagsResponse } from '../core/models';
import * as types from './action-types';

/**
 * `Home.componentWillMount` dispatched HOME_PAGE_LOADED with
 * `Promise.all([Tags.getAll(), articlesPromise()])`, so the resolved payload stays a
 * two-element tuple in the same order.
 */
export const homePageLoadedRequested = createAction(
  types.HOME_PAGE_LOADED_REQUESTED,
  props<{ tab: string; pager: Pager }>(),
);

export const homePageLoaded = createAction(
  types.HOME_PAGE_LOADED,
  props<{
    tab: string;
    pager: Pager;
    payload: [TagsResponse, ArticlesResponse] | null;
    error?: boolean;
  }>(),
);

/** Moved here from common.actions.ts, the shell's parking spot for unmigrated slices. */
export const homePageUnloaded = createAction(types.HOME_PAGE_UNLOADED);

/** Ported from the tab click handlers in src/components/Home/MainView.js. */
export const changeTabRequested = createAction(
  types.CHANGE_TAB_REQUESTED,
  props<{ tab: string; pager: Pager }>(),
);

export const changeTab = createAction(
  types.CHANGE_TAB,
  props<{ tab: string; pager: Pager; payload: ArticlesResponse | null; error?: boolean }>(),
);

/** Ported from the tag click handler in src/components/Home/Tags.js. */
export const applyTagFilterRequested = createAction(
  types.APPLY_TAG_FILTER_REQUESTED,
  props<{ tag: string }>(),
);

export const applyTagFilter = createAction(
  types.APPLY_TAG_FILTER,
  props<{ tag: string; pager: Pager; payload: ArticlesResponse | null; error?: boolean }>(),
);
