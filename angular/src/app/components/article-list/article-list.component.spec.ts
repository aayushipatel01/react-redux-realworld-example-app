import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Action, Store, provideStore } from '@ngrx/store';

import { Article } from '../../core/models';
import * as types from '../../store/action-types';
import { articleListReducer } from '../../store/article-list.reducer';
import { authReducer } from '../../store/auth.reducer';
import { commonReducer } from '../../store/common.reducer';
import { homeReducer } from '../../store/home.reducer';
import { ArticleListComponent } from './article-list.component';

const article = (slug: string, favorited = false): Article => ({
  slug,
  title: `title ${slug}`,
  description: 'description',
  createdAt: '2020-01-01T00:00:00.000Z',
  tagList: ['angular'],
  favorited,
  favoritesCount: favorited ? 1 : 0,
  author: { username: 'jane', image: 'jane.png', bio: null, following: false },
});

describe('ArticleListComponent', () => {
  let fixture: ComponentFixture<ArticleListComponent>;
  let store: Store;
  let dispatched: Action[];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ArticleListComponent],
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
    dispatched = [];
    spyOn(store, 'dispatch').and.callFake((action: Action) => dispatched.push(action));
    fixture = TestBed.createComponent(ArticleListComponent);
  });

  it('renders the React loading and empty states', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Loading...');

    fixture.componentRef.setInput('articles', []);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No articles are here... yet.');
  });

  it('renders one preview per article with its favorite button state', () => {
    fixture.componentRef.setInput('articles', [article('a'), article('b', true)]);
    fixture.componentRef.setInput('articlesCount', 2);
    fixture.detectChanges();

    const buttons: HTMLButtonElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('.article-preview button'),
    );
    expect(buttons.length).toBe(2);
    expect(buttons[0].classList.contains('btn-outline-primary')).toBe(true);
    expect(buttons[1].classList.contains('btn-primary')).toBe(true);
    expect(fixture.nativeElement.querySelector('.pagination')).toBeNull();
  });

  it('dispatches ARTICLE_FAVORITED_REQUESTED / ARTICLE_UNFAVORITED_REQUESTED on click', () => {
    fixture.componentRef.setInput('articles', [article('a'), article('b', true)]);
    fixture.detectChanges();

    const buttons: HTMLButtonElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('.article-preview button'),
    );
    buttons[0].click();
    buttons[1].click();

    expect(dispatched).toEqual([
      jasmine.objectContaining({ type: types.ARTICLE_FAVORITED_REQUESTED, slug: 'a' }),
      jasmine.objectContaining({ type: types.ARTICLE_UNFAVORITED_REQUESTED, slug: 'b' }),
    ]);
  });

  it('paginates once past the page size and dispatches SET_PAGE_REQUESTED with the pager', () => {
    fixture.componentRef.setInput('articles', [article('a')]);
    fixture.componentRef.setInput('articlesCount', 25);
    fixture.componentRef.setInput('currentPage', 1);
    fixture.componentRef.setInput('pager', { type: 'byTag', tag: 'angular' });
    fixture.detectChanges();

    const pages: HTMLLIElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('.page-item'),
    );
    expect(pages.map((page) => page.textContent!.trim())).toEqual(['1', '2', '3']);
    expect(pages.map((page) => page.classList.contains('active'))).toEqual([false, true, false]);

    pages[2].click();
    expect(dispatched).toEqual([
      jasmine.objectContaining({
        type: types.SET_PAGE_REQUESTED,
        page: 2,
        pager: { type: 'byTag', tag: 'angular' },
      }),
    ]);
  });
});
