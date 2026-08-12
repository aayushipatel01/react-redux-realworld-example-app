import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Action, Store, provideStore } from '@ngrx/store';

import * as types from '../../store/action-types';
import { appLoad } from '../../store/auth.actions';
import { authReducer } from '../../store/auth.reducer';
import { commonReducer } from '../../store/common.reducer';
import { profilePageLoaded } from '../../store/profile.actions';
import { profileReducer } from '../../store/profile.reducer';
import { ProfileComponent } from './profile.component';

const profile = { username: 'jane', bio: 'hi', image: 'jane.png', following: false };
const currentUser = { email: 'a@b.c', token: 't', username: 'jane', bio: null, image: null };

describe('ProfileComponent', () => {
  let fixture: ComponentFixture<ProfileComponent>;
  let store: Store;
  let dispatched: Action[];

  const create = (favorites: boolean, signedInAs?: typeof currentUser) => {
    store = TestBed.inject(Store);
    if (signedInAs) {
      store.dispatch(appLoad({ token: 't', payload: { user: signedInAs } }));
    }
    store.dispatch(profilePageLoaded({ payload: [{ profile }, { articles: [], articlesCount: 0 }] }));
    dispatched = [];
    spyOn(store, 'dispatch').and.callFake((action: Action) => dispatched.push(action));
    fixture = TestBed.createComponent(ProfileComponent);
    fixture.componentRef.setInput('username', 'jane');
    fixture.componentRef.setInput('favorites', favorites);
    fixture.detectChanges();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ProfileComponent],
      providers: [
        provideRouter([]),
        provideStore({ auth: authReducer, common: commonReducer, profile: profileReducer }),
      ],
    });
  });

  it('loads the authored articles page and unloads it on destroy', () => {
    create(false);
    expect(dispatched).toEqual([
      jasmine.objectContaining({
        type: types.PROFILE_PAGE_LOADED_REQUESTED,
        username: 'jane',
      }),
    ]);

    fixture.destroy();
    expect(dispatched.map((action) => action.type)).toContain(types.PROFILE_PAGE_UNLOADED);
  });

  it('loads the favorites page and unloads it on destroy', () => {
    create(true);
    expect(dispatched[0].type).toBe(types.PROFILE_FAVORITES_PAGE_LOADED_REQUESTED);

    fixture.destroy();
    expect(dispatched.map((action) => action.type)).toContain(
      types.PROFILE_FAVORITES_PAGE_UNLOADED,
    );
  });

  it('renders the follow button and dispatches FOLLOW_USER_REQUESTED for another user', () => {
    create(false, { ...currentUser, username: 'someone-else' });
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button.action-btn');
    expect(button.textContent).toContain('Follow jane');

    button.click();
    expect(dispatched.map((action) => action.type)).toContain(types.FOLLOW_USER_REQUESTED);
  });

  it('replaces the follow button with the settings link for the current user', () => {
    create(false, currentUser);
    expect(fixture.nativeElement.querySelector('button.action-btn')).toBeNull();
    expect(fixture.nativeElement.querySelector('a.action-btn').textContent).toContain(
      'Edit Profile Settings',
    );
  });

  it('marks the tab matching the page as active', () => {
    create(true);
    const active: HTMLAnchorElement = fixture.nativeElement.querySelector('.nav-link.active');
    expect(active.textContent).toContain('Favorited Articles');
  });
});
