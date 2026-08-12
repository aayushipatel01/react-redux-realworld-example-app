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
import { MainViewComponent } from './main-view.component';

describe('MainViewComponent', () => {
  let fixture: ComponentFixture<MainViewComponent>;
  let store: Store;
  let dispatched: Action[];

  const setup = (token: string | null, tab: string) => {
    TestBed.configureTestingModule({
      imports: [MainViewComponent],
      providers: [
        provideRouter([]),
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
    store.dispatch(
      homePageLoaded({
        tab,
        pager: { type: tab === 'feed' ? 'feed' : 'all' },
        payload: [{ tags: [] }, { articles: [], articlesCount: 0 }],
      }),
    );
    dispatched = [];
    spyOn(store, 'dispatch').and.callFake((action: Action) => dispatched.push(action));
    fixture = TestBed.createComponent(MainViewComponent);
    fixture.detectChanges();
  };

  const tabs = (): HTMLAnchorElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('.nav-item a'));

  it('hides Your Feed when there is no token', () => {
    setup(null, 'all');

    expect(tabs().map((tab) => tab.textContent!.trim())).toEqual(['Global Feed']);
    expect(tabs()[0].classList.contains('active')).toBe(true);
  });

  it('shows Your Feed as the active tab when signed in', () => {
    setup('jwt-token', 'feed');

    expect(tabs().map((tab) => tab.textContent!.trim())).toEqual(['Your Feed', 'Global Feed']);
    expect(tabs().map((tab) => tab.classList.contains('active'))).toEqual([true, false]);
  });

  it('dispatches CHANGE_TAB_REQUESTED with the matching pager', () => {
    setup('jwt-token', 'feed');

    tabs()[1].click();
    expect(dispatched).toEqual([
      jasmine.objectContaining({
        type: types.CHANGE_TAB_REQUESTED,
        tab: 'all',
        pager: { type: 'all' },
      }),
    ]);

    dispatched = [];
    tabs()[0].click();
    expect(dispatched).toEqual([
      jasmine.objectContaining({
        type: types.CHANGE_TAB_REQUESTED,
        tab: 'feed',
        pager: { type: 'feed' },
      }),
    ]);
  });
});
