import * as types from './action-types';
import { asyncStart } from './auth.actions';
import {
  addTag,
  articleSubmitFailed,
  articleSubmitted,
  editorPageLoaded,
  editorPageUnloaded,
  removeTag,
  updateFieldEditor,
} from './editor.actions';
import { editorInitialState, editorReducer } from './editor.reducer';

const article = {
  slug: 'how-to-train-your-dragon',
  title: 'How to train your dragon',
  description: 'Ever wonder how?',
  body: 'It takes a Jacobian',
  tagList: ['dragons', 'training'],
};

describe('editorReducer', () => {
  it('seeds the form from the loaded article on EDITOR_PAGE_LOADED', () => {
    const state = editorReducer(editorInitialState, editorPageLoaded({ payload: { article } }));

    expect(state).toEqual({
      articleSlug: article.slug,
      title: article.title,
      description: article.description,
      body: article.body,
      tagInput: '',
      tagList: article.tagList,
    });
  });

  it('resets the form when EDITOR_PAGE_LOADED has no payload', () => {
    const loaded = editorReducer(editorInitialState, editorPageLoaded({ payload: { article } }));
    const state = editorReducer(loaded, editorPageLoaded({ payload: null }));

    expect(state).toEqual({
      articleSlug: '',
      title: '',
      description: '',
      body: '',
      tagInput: '',
      tagList: [],
    });
  });

  it('empties the state on EDITOR_PAGE_UNLOADED', () => {
    const loaded = editorReducer(editorInitialState, editorPageLoaded({ payload: { article } }));
    expect(editorReducer(loaded, editorPageUnloaded())).toEqual({});
  });

  it('sets inProgress on ASYNC_START for ARTICLE_SUBMITTED only', () => {
    expect(
      editorReducer(editorInitialState, asyncStart({ subtype: types.ARTICLE_SUBMITTED })).inProgress,
    ).toBe(true);
    expect(
      editorReducer(editorInitialState, asyncStart({ subtype: types.EDITOR_PAGE_LOADED })),
    ).toEqual(editorInitialState);
  });

  it('clears inProgress and errors on ARTICLE_SUBMITTED', () => {
    const state = editorReducer({ inProgress: true }, articleSubmitted({ payload: { article } }));
    expect(state).toEqual({ inProgress: null, errors: null });
  });

  it('keeps the errors of a failed submission', () => {
    const errors = { title: ["can't be blank"] };
    const state = editorReducer({ inProgress: true }, articleSubmitFailed({ payload: { errors } }));
    expect(state).toEqual({ inProgress: null, errors });

    expect(editorReducer({ inProgress: true }, articleSubmitFailed({ payload: null }))).toEqual({
      inProgress: null,
      errors: null,
    });
  });

  it('appends the tag input on ADD_TAG and clears it', () => {
    const withInput = editorReducer(
      { tagList: ['dragons'] },
      updateFieldEditor({ key: 'tagInput', value: 'training' }),
    );
    const state = editorReducer(withInput, addTag());

    expect(state).toEqual({ tagList: ['dragons', 'training'], tagInput: '' });
  });

  it('drops the tag on REMOVE_TAG', () => {
    const state = editorReducer({ tagList: ['dragons', 'training'] }, removeTag({ tag: 'dragons' }));
    expect(state.tagList).toEqual(['training']);
  });

  it('writes the named field on UPDATE_FIELD_EDITOR', () => {
    expect(editorReducer(editorInitialState, updateFieldEditor({ key: 'title', value: 'T' }))).toEqual(
      { title: 'T' },
    );
  });
});
