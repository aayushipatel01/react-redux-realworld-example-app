import { createReducer, on } from '@ngrx/store';

import { homePageLoaded, homePageUnloaded } from './home.actions';

/** Ported from src/reducers/home.js. */
export interface HomeState {
  tags?: string[];
}

export const homeInitialState: HomeState = {};

export const homeReducer = createReducer(
  homeInitialState,
  on(homePageLoaded, (state, action): HomeState =>
    // React read `action.payload[0].tags` unconditionally and crashed when the request
    // failed; the failure now leaves the state untouched.
    action.error || !action.payload ? state : { ...state, tags: action.payload[0].tags },
  ),
  on(homePageUnloaded, (): HomeState => ({})),
);
