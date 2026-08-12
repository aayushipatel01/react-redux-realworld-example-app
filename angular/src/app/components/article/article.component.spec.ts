import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Action, Store, provideStore } from '@ngrx/store';

import { Article, Comment } from '../../core/models';
import * as types from '../../store/action-types';
import { articlePageLoaded } from '../../store/article.actions';
import { articleReducer } from '../../store/article.reducer';
import { appLoad } from '../../store/auth.actions';
import { authReducer } from '../../store/auth.reducer';
import { commonReducer } from '../../store/common.reducer';
import { ArticleComponent } from './article.component';

const author = { username: 'jane', image: 'jane.png', bio: null, following: false };

const article = {
  slug: 'my-slug',
  title: 'Title',
  description: 'desc',
  body: '# heading',
  tagList: ['ng'],
  createdAt: '2020-01-01T00:00:00.000Z',
  updatedAt: '2020-01-01T00:00:00.000Z',
  favorited: false,
  favoritesCount: 0,
  author,
} satisfies Article;

const comment: Comment = {
  id: 1,
  body: 'nice',
  createdAt: '2020-01-01T00:00:00.000Z',
  updatedAt: '2020-01-01T00:00:00.000Z',
  author,
};

const user = { email: 'j@b.c', token: 'jwt-token', username: 'jane', image: 'jane.png' };

describe('ArticleComponent', () => {
  let fixture: ComponentFixture<ArticleComponent>;
  let store: Store;
  let dispatched: Action[];

  const setUp = (currentUser: typeof user | null) => {
    TestBed.configureTestingModule({
      imports: [ArticleComponent],
      providers: [
        provideRouter([]),
        provideStore({ article: articleReducer, auth: authReducer, common: commonReducer }),
      ],
    });
    store = TestBed.inject(Store);
    store.dispatch(appLoad({ token: null, payload: currentUser ? { user: currentUser } : null }));
    store.dispatch(articlePageLoaded({ payload: [{ article }, { comments: [comment] }] }));
    dispatched = [];
    spyOn(store, 'dispatch').and.callFake((action: Action) => dispatched.push(action));
    fixture = TestBed.createComponent(ArticleComponent);
    fixture.componentRef.setInput('id', 'my-slug');
    fixture.detectChanges();
  };

  it('dispatches ARTICLE_PAGE_LOADED_REQUESTED with the route slug on init', () => {
    setUp(user);

    expect(dispatched).toEqual([
      jasmine.objectContaining({ type: types.ARTICLE_PAGE_LOADED_REQUESTED, slug: 'my-slug' }),
    ]);
  });

  it('renders the markdown body, the tags and the comments', () => {
    setUp(user);
    const html: string = fixture.nativeElement.innerHTML;

    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Title');
    expect(html).toContain('<h1>heading</h1>');
    expect(fixture.nativeElement.querySelector('.tag-list li').textContent).toContain('ng');
    expect(fixture.nativeElement.querySelector('.card-text').textContent).toContain('nice');
  });

  it('dispatches DELETE_ARTICLE_REQUESTED from the author-only delete button', () => {
    setUp(user);
    fixture.nativeElement.querySelector('.btn-outline-danger').click();

    expect(dispatched).toContain(
      jasmine.objectContaining({ type: types.DELETE_ARTICLE_REQUESTED, slug: 'my-slug' }),
    );
  });

  it('dispatches ADD_COMMENT_REQUESTED and clears the textarea on submit', () => {
    setUp(user);
    const textarea: HTMLTextAreaElement = fixture.nativeElement.querySelector('textarea');
    textarea.value = 'well said';
    textarea.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.comment-form button[type=submit]').click();
    fixture.detectChanges();

    expect(dispatched).toContain(
      jasmine.objectContaining({
        type: types.ADD_COMMENT_REQUESTED,
        slug: 'my-slug',
        body: 'well said',
      }),
    );
    expect(textarea.value).toBe('');
  });

  it('dispatches DELETE_COMMENT_REQUESTED from the comment author trash icon', () => {
    setUp(user);
    fixture.nativeElement.querySelector('.mod-options .ion-trash-a').click();

    expect(dispatched).toContain(
      jasmine.objectContaining({
        type: types.DELETE_COMMENT_REQUESTED,
        slug: 'my-slug',
        commentId: 1,
      }),
    );
  });

  it('hides the author controls and the comment form when signed out', () => {
    setUp(null);

    expect(fixture.nativeElement.querySelector('.btn-outline-danger')).toBeNull();
    expect(fixture.nativeElement.querySelector('.comment-form')).toBeNull();
    expect(fixture.nativeElement.querySelector('.mod-options')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('to add comments on this article.');
  });

  it('dispatches ARTICLE_PAGE_UNLOADED when destroyed', () => {
    setUp(user);
    fixture.destroy();

    expect(dispatched.map((action) => action.type)).toContain(types.ARTICLE_PAGE_UNLOADED);
  });
});
