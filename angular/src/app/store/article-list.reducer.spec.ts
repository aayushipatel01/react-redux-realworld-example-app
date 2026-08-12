import { Article, ArticlesResponse, TagsResponse } from '../core/models';
import {
  articleFavorited,
  articleUnfavorited,
  setPage,
} from './article-list.actions';
import { articleListInitialState, articleListReducer } from './article-list.reducer';
import { applyTagFilter, changeTab, homePageLoaded, homePageUnloaded } from './home.actions';

const article = (slug: string, favorited = false, favoritesCount = 0): Article => ({
  slug,
  title: `title ${slug}`,
  description: 'description',
  createdAt: '2020-01-01T00:00:00.000Z',
  tagList: ['angular'],
  favorited,
  favoritesCount,
  author: { username: 'jane', image: 'jane.png', bio: null, following: false },
});

const tags: TagsResponse = { tags: ['angular', 'ngrx'] };
const page = (slug: string, count = 42): ArticlesResponse => ({
  articles: [article(slug)],
  articlesCount: count,
});

describe('articleListReducer', () => {
  it('replaces the list, count and tab on HOME_PAGE_LOADED', () => {
    const state = articleListReducer(
      articleListInitialState,
      homePageLoaded({ tab: 'feed', pager: { type: 'feed' }, payload: [tags, page('a')] }),
    );

    expect(state).toEqual({
      pager: { type: 'feed' },
      tags: ['angular', 'ngrx'],
      articles: [article('a')],
      articlesCount: 42,
      currentPage: 0,
      tab: 'feed',
    });
  });

  it('resets on HOME_PAGE_UNLOADED', () => {
    expect(articleListReducer({ tab: 'all', articlesCount: 3 }, homePageUnloaded())).toEqual({});
  });

  it('swaps the tab and clears the tag on CHANGE_TAB', () => {
    const state = articleListReducer(
      { tab: 'all', tag: 'angular', currentPage: 3 },
      changeTab({ tab: 'feed', pager: { type: 'feed' }, payload: page('b', 7) }),
    );

    expect(state).toEqual({
      pager: { type: 'feed' },
      articles: [article('b')],
      articlesCount: 7,
      tab: 'feed',
      currentPage: 0,
      tag: null,
    });
  });

  it('clears the tab and sets the tag on APPLY_TAG_FILTER', () => {
    const state = articleListReducer(
      { tab: 'all', currentPage: 2 },
      applyTagFilter({ tag: 'ngrx', pager: { type: 'byTag', tag: 'ngrx' }, payload: page('c', 5) }),
    );

    expect(state).toEqual({
      pager: { type: 'byTag', tag: 'ngrx' },
      articles: [article('c')],
      articlesCount: 5,
      tab: null,
      tag: 'ngrx',
      currentPage: 0,
    });
  });

  it('keeps the tab and records the page on SET_PAGE', () => {
    const state = articleListReducer(
      { tab: 'all', pager: { type: 'all' }, currentPage: 0 },
      setPage({ page: 2, payload: page('d', 30) }),
    );

    expect(state).toEqual({
      tab: 'all',
      pager: { type: 'all' },
      articles: [article('d')],
      articlesCount: 30,
      currentPage: 2,
    });
  });

  it('updates only the toggled article in place on ARTICLE_FAVORITED/UNFAVORITED', () => {
    const initial = { articles: [article('a'), article('b')] };

    const favorited = articleListReducer(
      initial,
      articleFavorited({ payload: { article: article('b', true, 1) } }),
    );
    expect(favorited.articles).toEqual([article('a'), article('b', true, 1)]);

    const unfavorited = articleListReducer(
      favorited,
      articleUnfavorited({ payload: { article: article('b', false, 0) } }),
    );
    expect(unfavorited.articles).toEqual([article('a'), article('b')]);
  });

  it('leaves the state untouched when a request failed', () => {
    const initial = { articles: [article('a')], articlesCount: 1, currentPage: 0 };

    expect(articleListReducer(initial, setPage({ page: 1, payload: null, error: true }))).toEqual(
      initial,
    );
    expect(
      articleListReducer(initial, articleFavorited({ payload: null, error: true })),
    ).toEqual(initial);
  });
});
