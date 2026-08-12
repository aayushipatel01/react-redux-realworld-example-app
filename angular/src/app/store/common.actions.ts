import { createAction } from '@ngrx/store';

import * as types from './action-types';

/**
 * Actions the `common` reducer handles that are dispatched by feature slices not yet
 * migrated. They are declared here so the shell's global state is complete; the feature
 * components dispatching them arrive with their own slices.
 */
export const deleteArticle = createAction(types.DELETE_ARTICLE);

export const articlePageUnloaded = createAction(types.ARTICLE_PAGE_UNLOADED);
export const homePageUnloaded = createAction(types.HOME_PAGE_UNLOADED);
export const profilePageUnloaded = createAction(types.PROFILE_PAGE_UNLOADED);
export const profileFavoritesPageUnloaded = createAction(
  types.PROFILE_FAVORITES_PAGE_UNLOADED,
);
