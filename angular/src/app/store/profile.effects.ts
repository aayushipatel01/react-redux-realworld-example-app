import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { forkJoin } from 'rxjs';
import { switchMap } from 'rxjs/operators';

import { ProfileService } from '../core/profile.service';
import * as types from './action-types';
import { promiseEffect } from './promise-effect';
import {
  ProfilePageLoadedPayload,
  followUser,
  followUserRequested,
  profileFavoritesPageLoaded,
  profileFavoritesPageLoadedRequested,
  profilePageLoaded,
  profilePageLoadedRequested,
  unfollowUser,
  unfollowUserRequested,
} from './profile.actions';

/** src/components/Profile.js batched the two calls with `Promise.all`. */
export const profilePageLoadedEffect = createEffect(
  (actions$ = inject(Actions), store = inject(Store), profiles = inject(ProfileService)) =>
    actions$.pipe(
      ofType(profilePageLoadedRequested),
      switchMap(({ username }) =>
        promiseEffect<ProfilePageLoadedPayload>(store, {
          subtype: types.PROFILE_PAGE_LOADED,
          work: () =>
            forkJoin([profiles.get(username), profiles.articlesByAuthor(username)]),
          success: (payload) => profilePageLoaded({ payload }),
          failure: () => profilePageLoaded({ payload: null, error: true }),
        }),
      ),
    ),
  { functional: true },
);

/** src/components/ProfileFavorites.js, same batching against `Articles.favoritedBy`. */
export const profileFavoritesPageLoadedEffect = createEffect(
  (actions$ = inject(Actions), store = inject(Store), profiles = inject(ProfileService)) =>
    actions$.pipe(
      ofType(profileFavoritesPageLoadedRequested),
      switchMap(({ username }) =>
        promiseEffect<ProfilePageLoadedPayload>(store, {
          subtype: types.PROFILE_FAVORITES_PAGE_LOADED,
          work: () =>
            forkJoin([profiles.get(username), profiles.articlesFavoritedBy(username)]),
          success: (payload) => profileFavoritesPageLoaded({ payload }),
          failure: () => profileFavoritesPageLoaded({ payload: null, error: true }),
        }),
      ),
    ),
  { functional: true },
);

export const followUserEffect = createEffect(
  (actions$ = inject(Actions), store = inject(Store), profiles = inject(ProfileService)) =>
    actions$.pipe(
      ofType(followUserRequested),
      switchMap(({ username }) =>
        promiseEffect(store, {
          subtype: types.FOLLOW_USER,
          work: () => profiles.follow(username),
          success: (payload) => followUser({ payload }),
          failure: () => followUser({ payload: null, error: true }),
        }),
      ),
    ),
  { functional: true },
);

export const unfollowUserEffect = createEffect(
  (actions$ = inject(Actions), store = inject(Store), profiles = inject(ProfileService)) =>
    actions$.pipe(
      ofType(unfollowUserRequested),
      switchMap(({ username }) =>
        promiseEffect(store, {
          subtype: types.UNFOLLOW_USER,
          work: () => profiles.unfollow(username),
          success: (payload) => unfollowUser({ payload }),
          failure: () => unfollowUser({ payload: null, error: true }),
        }),
      ),
    ),
  { functional: true },
);

export const profileEffects = {
  profilePageLoadedEffect,
  profileFavoritesPageLoadedEffect,
  followUserEffect,
  unfollowUserEffect,
};
