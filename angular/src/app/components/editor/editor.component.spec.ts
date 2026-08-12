import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Action, Store, provideStore } from '@ngrx/store';

import * as types from '../../store/action-types';
import { authReducer } from '../../store/auth.reducer';
import { commonReducer } from '../../store/common.reducer';
import { editorPageLoaded } from '../../store/editor.actions';
import { editorReducer } from '../../store/editor.reducer';
import { EditorComponent } from './editor.component';

const article = {
  slug: 'how-to-train-your-dragon',
  title: 'How to train your dragon',
  description: 'Ever wonder how?',
  body: 'It takes a Jacobian',
  tagList: ['dragons'],
};

describe('EditorComponent', () => {
  let fixture: ComponentFixture<EditorComponent>;
  let store: Store;
  let dispatched: Action[];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [EditorComponent],
      providers: [
        provideRouter([]),
        provideStore({ auth: authReducer, common: commonReducer, editor: editorReducer }),
      ],
    });
    store = TestBed.inject(Store);
    dispatched = [];
  });

  const create = (slug?: string) => {
    const dispatch = store.dispatch.bind(store);
    spyOn(store, 'dispatch').and.callFake((action: Action) => {
      dispatched.push(action);
      dispatch(action);
    });
    fixture = TestBed.createComponent(EditorComponent);
    if (slug !== undefined) {
      fixture.componentRef.setInput('slug', slug);
    }
    fixture.detectChanges();
  };

  const fields = (): (HTMLInputElement | HTMLTextAreaElement)[] =>
    Array.from(fixture.nativeElement.querySelectorAll('input, textarea'));

  it('requests the page load without a slug on /editor', () => {
    create();

    expect(dispatched).toEqual([
      jasmine.objectContaining({ type: types.EDITOR_PAGE_LOADED_REQUESTED, slug: null }),
    ]);
  });

  it('requests the article when the route binds a slug, and reloads when it changes', () => {
    create('first');
    fixture.componentRef.setInput('slug', 'second');
    fixture.detectChanges();

    expect(dispatched).toEqual([
      jasmine.objectContaining({ type: types.EDITOR_PAGE_LOADED_REQUESTED, slug: 'first' }),
      jasmine.objectContaining({ type: types.EDITOR_PAGE_UNLOADED }),
      jasmine.objectContaining({ type: types.EDITOR_PAGE_LOADED_REQUESTED, slug: 'second' }),
    ]);
  });

  it('renders the store-held fields and tags', () => {
    store.dispatch(editorPageLoaded({ payload: { article } }));
    create();

    expect(fields().map((field) => field.value)).toEqual([
      article.title,
      article.description,
      article.body,
      '',
    ]);
    expect(fixture.nativeElement.querySelector('.tag-list').textContent).toContain('dragons');
  });

  it('dispatches UPDATE_FIELD_EDITOR as fields are typed into', () => {
    create();
    const title = fields()[0];
    title.value = 'T';
    title.dispatchEvent(new Event('input'));

    expect(dispatched.pop()).toEqual(
      jasmine.objectContaining({ type: types.UPDATE_FIELD_EDITOR, key: 'title', value: 'T' }),
    );
  });

  it('dispatches ADD_TAG on Enter in the tag input and REMOVE_TAG from the tag pill', () => {
    store.dispatch(editorPageLoaded({ payload: { article } }));
    create();

    fields()[3].dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter' }));
    fixture.nativeElement.querySelector('.tag-list i').click();

    expect(dispatched.map((action) => action.type)).toEqual([
      types.EDITOR_PAGE_LOADED_REQUESTED,
      types.ADD_TAG,
      types.REMOVE_TAG,
    ]);
  });

  it('submits an update with the loaded slug and a create without one', () => {
    store.dispatch(editorPageLoaded({ payload: { article } }));
    create();
    fixture.nativeElement.querySelector('button').click();

    expect(dispatched.pop()).toEqual(
      jasmine.objectContaining({
        type: types.ARTICLE_SUBMITTED_REQUESTED,
        slug: article.slug,
        article: {
          title: article.title,
          description: article.description,
          body: article.body,
          tagList: article.tagList,
        },
      }),
    );

    store.dispatch(editorPageLoaded({ payload: null }));
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button').click();

    expect(dispatched.pop()).toEqual(
      jasmine.objectContaining({
        type: types.ARTICLE_SUBMITTED_REQUESTED,
        slug: '',
        article: { title: '', description: '', body: '', tagList: [] },
      }),
    );
  });

  it('dispatches EDITOR_PAGE_UNLOADED when destroyed', () => {
    create();
    fixture.destroy();

    expect(dispatched.map((action) => action.type)).toContain(types.EDITOR_PAGE_UNLOADED);
  });
});
