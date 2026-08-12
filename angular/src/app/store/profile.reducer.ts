import { createReducer, on } from '@ngrx/store';

import { Profile } from '../core/models';
import {
  followUser,
  profileFavoritesPageLoaded,
  profileFavoritesPageUnloaded,
  profilePageLoaded,
  profilePageUnloaded,
  unfollowUser,
} from './profile.actions';

/**
 * Ported from src/reducers/profile.js: the reducer stored the profile object itself, so
 * every field is optional until a page load fills it in.
 */
export type ProfileState = Partial<Profile>;

export const profileInitialState: ProfileState = {};

export const profileReducer = createReducer(
  profileInitialState,
  on(
    profilePageLoaded,
    // React only listed PROFILE_PAGE_LOADED because ProfileFavorites reused that type.
    profileFavoritesPageLoaded,
    (state, { payload, error }): ProfileState =>
      error || !payload ? state : { ...payload[0].profile },
  ),
  on(profilePageUnloaded, profileFavoritesPageUnloaded, (): ProfileState => ({})),
  on(
    followUser,
    unfollowUser,
    (state, { payload, error }): ProfileState =>
      error || !payload ? state : { ...payload.profile },
  ),
);
