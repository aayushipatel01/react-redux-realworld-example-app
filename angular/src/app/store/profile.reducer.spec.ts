import { ArticlesResponse } from '../core/models';
import {
  followUser,
  profileFavoritesPageLoaded,
  profileFavoritesPageUnloaded,
  profilePageLoaded,
  profilePageUnloaded,
  unfollowUser,
} from './profile.actions';
import { profileInitialState, profileReducer } from './profile.reducer';

const profile = { username: 'jane', bio: 'hi', image: null, following: false };
const articles: ArticlesResponse = { articles: [], articlesCount: 0 };

describe('profileReducer', () => {
  it('keeps only the profile from PROFILE_PAGE_LOADED payload[0]', () => {
    const state = profileReducer(
      profileInitialState,
      profilePageLoaded({ payload: [{ profile }, articles] }),
    );
    expect(state).toEqual(profile);
  });

  it('treats PROFILE_FAVORITES_PAGE_LOADED the same way', () => {
    const state = profileReducer(
      profileInitialState,
      profileFavoritesPageLoaded({ payload: [{ profile }, articles] }),
    );
    expect(state).toEqual(profile);
  });

  it('replaces the profile on FOLLOW_USER and UNFOLLOW_USER', () => {
    const followed = profileReducer(profile, followUser({ payload: { profile: { ...profile, following: true } } }));
    expect(followed.following).toBe(true);

    const unfollowed = profileReducer(followed, unfollowUser({ payload: { profile } }));
    expect(unfollowed.following).toBe(false);
  });

  it('keeps the previous profile when a request failed', () => {
    expect(profileReducer(profile, followUser({ payload: null, error: true }))).toEqual(profile);
    expect(profileReducer(profile, profilePageLoaded({ payload: null, error: true }))).toEqual(
      profile,
    );
  });

  it('resets on either page unload', () => {
    expect(profileReducer(profile, profilePageUnloaded())).toEqual({});
    expect(profileReducer(profile, profileFavoritesPageUnloaded())).toEqual({});
  });
});
