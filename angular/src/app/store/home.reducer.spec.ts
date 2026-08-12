import { ArticlesResponse, TagsResponse } from '../core/models';
import { homePageLoaded, homePageUnloaded } from './home.actions';
import { homeInitialState, homeReducer } from './home.reducer';

const tags: TagsResponse = { tags: ['angular', 'ngrx'] };
const articles: ArticlesResponse = { articles: [], articlesCount: 0 };

describe('homeReducer', () => {
  it('stores the tags from the first element of the HOME_PAGE_LOADED payload', () => {
    const state = homeReducer(
      homeInitialState,
      homePageLoaded({ tab: 'all', pager: { type: 'all' }, payload: [tags, articles] }),
    );

    expect(state.tags).toEqual(['angular', 'ngrx']);
  });

  it('resets on HOME_PAGE_UNLOADED', () => {
    expect(homeReducer({ tags: ['angular'] }, homePageUnloaded())).toEqual({});
  });

  it('leaves the state untouched when HOME_PAGE_LOADED failed', () => {
    const state = homeReducer(
      { tags: ['angular'] },
      homePageLoaded({ tab: 'all', pager: { type: 'all' }, payload: null, error: true }),
    );

    expect(state).toEqual({ tags: ['angular'] });
  });
});
