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
import { authReducer } from './auth.reducer';
import { commonReducer } from './common.reducer';
import {
  followUserRequested,
  profileFavoritesPageLoadedRequested,
  profilePageLoadedRequested,
  unfollowUserRequested,
} from './profile.actions';
import { profileEffects } from './profile.effects';
import { profileReducer } from './profile.reducer';
import { selectProfile } from './selectors';

const ROOT = 'https://conduit.productionready.io/api';
const profile = { username: 'jane', bio: 'hi', image: null, following: false };
const articles = { articles: [], articlesCount: 0 };

describe('profile effects', () => {
  let store: Store;
  let http: HttpTestingController;
  let dispatched: Action[];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore({ auth: authReducer, common: commonReducer, profile: profileReducer }),
        provideEffects(profileEffects),
        { provide: API_ROOT, useValue: ROOT },
      ],
    });
    store = TestBed.inject(Store);
    http = TestBed.inject(HttpTestingController);
    dispatched = [];
    TestBed.inject(Actions).subscribe((action) => dispatched.push(action));
  });

  it('batches the profile and its authored articles, like agent.Profile.get + Articles.byAuthor', async () => {
    store.dispatch(profilePageLoadedRequested({ username: 'jane' }));

    const profileRequest = http.expectOne(`${ROOT}/profiles/jane`);
    const articlesRequest = http.expectOne(`${ROOT}/articles?author=jane&limit=5&offset=0`);
    expect(profileRequest.request.method).toBe('GET');
    expect(articlesRequest.request.method).toBe('GET');
    profileRequest.flush({ profile });
    articlesRequest.flush(articles);

    expect(dispatched.map((action) => action.type)).toEqual([
      types.PROFILE_PAGE_LOADED_REQUESTED,
      types.ASYNC_START,
      types.ASYNC_END,
      types.PROFILE_PAGE_LOADED,
    ]);
    expect(await firstValueFrom(store.select(selectProfile))).toEqual(profile);
  });

  it('queries favorited articles for the favorites page', async () => {
    store.dispatch(profileFavoritesPageLoadedRequested({ username: 'jane doe' }));

    http.expectOne(`${ROOT}/profiles/jane doe`).flush({ profile });
    http
      .expectOne(`${ROOT}/articles?favorited=jane%20doe&limit=5&offset=0`)
      .flush(articles);

    expect(dispatched.map((action) => action.type)).toEqual([
      types.PROFILE_FAVORITES_PAGE_LOADED_REQUESTED,
      types.ASYNC_START,
      types.ASYNC_END,
      types.PROFILE_FAVORITES_PAGE_LOADED,
    ]);
  });

  it('POSTs and DELETEs the follow endpoint and stores the returned profile', async () => {
    store.dispatch(followUserRequested({ username: 'jane' }));
    const follow = http.expectOne(`${ROOT}/profiles/jane/follow`);
    expect(follow.request.method).toBe('POST');
    expect(follow.request.body).toEqual({});
    follow.flush({ profile: { ...profile, following: true } });

    expect(dispatched.map((action) => action.type)).toEqual([
      types.FOLLOW_USER_REQUESTED,
      types.ASYNC_START,
      types.ASYNC_END,
      types.FOLLOW_USER,
    ]);
    expect(await firstValueFrom(store.select(selectProfile))).toEqual({
      ...profile,
      following: true,
    });

    store.dispatch(unfollowUserRequested({ username: 'jane' }));
    const unfollow = http.expectOne(`${ROOT}/profiles/jane/follow`);
    expect(unfollow.request.method).toBe('DELETE');
    unfollow.flush({ profile });

    expect(await firstValueFrom(store.select(selectProfile))).toEqual(profile);
  });

  it('still ends the async cycle and leaves the profile alone when a load fails', async () => {
    store.dispatch(profilePageLoadedRequested({ username: 'ghost' }));
    http.expectOne(`${ROOT}/profiles/ghost`).flush(
      { errors: { profile: ['not found'] } },
      { status: 404, statusText: 'Not Found' },
    );
    // forkJoin cancels the sibling request, exactly as a rejected Promise.all did.
    expect(http.expectOne(`${ROOT}/articles?author=ghost&limit=5&offset=0`).cancelled).toBe(true);

    expect(dispatched.map((action) => action.type)).toEqual([
      types.PROFILE_PAGE_LOADED_REQUESTED,
      types.ASYNC_START,
      types.ASYNC_END,
      types.PROFILE_PAGE_LOADED,
    ]);
    expect(await firstValueFrom(store.select(selectProfile))).toBeNull();
  });
});
