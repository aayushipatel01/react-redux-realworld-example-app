import { Article, Comment } from '../core/models';
import {
  addComment,
  articlePageLoaded,
  articlePageUnloaded,
  deleteComment,
} from './article.actions';
import { articleInitialState, articleReducer } from './article.reducer';

const author = { username: 'jane', image: 'jane.png', bio: null, following: false };

const article = {
  slug: 'my-slug',
  title: 'Title',
  description: 'desc',
  body: '# body',
  tagList: ['ng'],
  createdAt: '2020-01-01T00:00:00.000Z',
  updatedAt: '2020-01-01T00:00:00.000Z',
  favorited: false,
  favoritesCount: 0,
  author,
} satisfies Article;

const comment = (id: number): Comment => ({
  id,
  body: `comment ${id}`,
  createdAt: '2020-01-01T00:00:00.000Z',
  updatedAt: '2020-01-01T00:00:00.000Z',
  author,
});

describe('articleReducer', () => {
  it('stores the article and comments from the batched ARTICLE_PAGE_LOADED payload', () => {
    const state = articleReducer(
      articleInitialState,
      articlePageLoaded({ payload: [{ article }, { comments: [comment(1)] }] }),
    );

    expect(state).toEqual({ article, comments: [comment(1)] });
  });

  it('keeps the state on a failed ARTICLE_PAGE_LOADED', () => {
    const state = articleReducer(
      { article, comments: [] },
      articlePageLoaded({ payload: null, error: true }),
    );

    expect(state).toEqual({ article, comments: [] });
  });

  it('resets on ARTICLE_PAGE_UNLOADED', () => {
    expect(articleReducer({ article, comments: [comment(1)] }, articlePageUnloaded())).toEqual({});
  });

  it('appends the new comment and clears the errors on ADD_COMMENT', () => {
    const state = articleReducer(
      { article, comments: [comment(1)] },
      addComment({ payload: { comment: comment(2) } }),
    );

    expect(state.comments).toEqual([comment(1), comment(2)]);
    expect(state.commentErrors).toBeNull();
  });

  it('keeps the errors and drops the comments on a failed ADD_COMMENT', () => {
    const state = articleReducer(
      { article, comments: [comment(1)] },
      addComment({ payload: { errors: { body: ["can't be blank"] } }, error: true }),
    );

    expect(state.comments).toBeNull();
    expect(state.commentErrors).toEqual({ body: ["can't be blank"] });
  });

  it('removes the deleted comment on DELETE_COMMENT', () => {
    const state = articleReducer(
      { article, comments: [comment(1), comment(2)] },
      deleteComment({ commentId: 1 }),
    );

    expect(state.comments).toEqual([comment(2)]);
  });
});
