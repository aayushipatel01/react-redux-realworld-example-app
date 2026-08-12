import { createAction, props } from '@ngrx/store';

import { ArticlesResponse, ProfileResponse } from '../core/models';
import * as types from './action-types';

/** Payload order matches React's `Promise.all([agent.Profile.get, articlesFn])`. */
export type ProfilePageLoadedPayload = [ProfileResponse, ArticlesResponse];

export const profilePageLoadedRequested = createAction(
  types.PROFILE_PAGE_LOADED_REQUESTED,
  props<{ username: string }>(),
);

/**
 * React dispatched these with a rejected promise's body on failure, which made the
 * reducers read `payload[0].profile` off `undefined`; the `error` flag lets the reducers
 * skip a failed load instead of throwing.
 */
export const profilePageLoaded = createAction(
  types.PROFILE_PAGE_LOADED,
  props<{ payload: ProfilePageLoadedPayload | null; error?: boolean }>(),
);

export const profileFavoritesPageLoadedRequested = createAction(
  types.PROFILE_FAVORITES_PAGE_LOADED_REQUESTED,
  props<{ username: string }>(),
);

/**
 * src/components/ProfileFavorites.js dispatched PROFILE_PAGE_LOADED, leaving
 * PROFILE_FAVORITES_PAGE_LOADED (which src/reducers/articleList.js already handled
 * identically) unused. The favorites page dispatches its own type here; both reducers
 * treat the two types the same way, so state transitions are unchanged.
 */
export const profileFavoritesPageLoaded = createAction(
  types.PROFILE_FAVORITES_PAGE_LOADED,
  props<{ payload: ProfilePageLoadedPayload | null; error?: boolean }>(),
);

export const followUserRequested = createAction(
  types.FOLLOW_USER_REQUESTED,
  props<{ username: string }>(),
);

export const followUser = createAction(
  types.FOLLOW_USER,
  props<{ payload: ProfileResponse | null; error?: boolean }>(),
);

export const unfollowUserRequested = createAction(
  types.UNFOLLOW_USER_REQUESTED,
  props<{ username: string }>(),
);

export const unfollowUser = createAction(
  types.UNFOLLOW_USER,
  props<{ payload: ProfileResponse | null; error?: boolean }>(),
);

export const profilePageUnloaded = createAction(types.PROFILE_PAGE_UNLOADED);

export const profileFavoritesPageUnloaded = createAction(
  types.PROFILE_FAVORITES_PAGE_UNLOADED,
);
