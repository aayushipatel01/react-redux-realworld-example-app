import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Action, Store, provideStore } from '@ngrx/store';

import * as types from '../../store/action-types';
import { articleListReducer } from '../../store/article-list.reducer';
import { appLoad } from '../../store/auth.actions';
import { authReducer } from '../../store/auth.reducer';
import { commonReducer } from '../../store/common.reducer';
import { homePageLoaded } from '../../store/home.actions';
import { homeReducer } from '../../store/home.reducer';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let fixture: ComponentFixture<HomeComponent>;
  let store: Store;
  let dispatched: Action[];

  const setup = (token: string | null) => {
    TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore({
          auth: authReducer,
          common: commonReducer,
          home: homeReducer,
          articleList: articleListReducer,
        }),
      ],
    });
    store = TestBed.inject(Store);
    store.dispatch(appLoad({ token, payload: null }));
    dispatched = [];
    spyOn(store, 'dispatch').and.callFake((action: Action) => dispatched.push(action));
    fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
  };

  it('loads the global feed and shows the banner when signed out', () => {
    setup(null);

    expect(dispatched).toEqual([
      jasmine.objectContaining({
        type: types.HOME_PAGE_LOADED_REQUESTED,
        tab: 'all',
        pager: { type: 'all' },
      }),
    ]);
    expect(fixture.nativeElement.querySelector('.banner')).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Loading Tags...');
  });

  it('defaults to the personal feed and hides the banner when signed in', () => {
    setup('jwt-token');

    expect(dispatched).toEqual([
      jasmine.objectContaining({
        type: types.HOME_PAGE_LOADED_REQUESTED,
        tab: 'feed',
        pager: { type: 'feed' },
      }),
    ]);
    expect(fixture.nativeElement.querySelector('.banner')).toBeNull();
    expect(fixture.nativeElement.querySelector('.nav-item a').textContent).toContain('Your Feed');
  });

  it('dispatches APPLY_TAG_FILTER_REQUESTED when a popular tag is clicked', () => {
    setup(null);
    (store.dispatch as jasmine.Spy).and.callThrough();
    store.dispatch(
      homePageLoaded({
        tab: 'all',
        pager: { type: 'all' },
        payload: [{ tags: ['angular'] }, { articles: [], articlesCount: 0 }],
      }),
    );
    fixture.detectChanges();
    dispatched = [];
    (store.dispatch as jasmine.Spy).and.callFake((action: Action) => dispatched.push(action));

    const tag: HTMLAnchorElement = fixture.nativeElement.querySelector('.tag-list a');
    expect(tag.textContent).toContain('angular');
    tag.click();

    expect(dispatched).toEqual([
      jasmine.objectContaining({ type: types.APPLY_TAG_FILTER_REQUESTED, tag: 'angular' }),
    ]);
  });

  it('dispatches HOME_PAGE_UNLOADED when destroyed', () => {
    setup(null);
    fixture.destroy();

    expect(dispatched.map((action) => action.type)).toContain(types.HOME_PAGE_UNLOADED);
  });
});
