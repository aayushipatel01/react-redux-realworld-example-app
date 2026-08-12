export interface User {
  email: string;
  token: string;
  username: string;
  bio?: string | null;
  image?: string | null;
}

export interface UserResponse {
  user: User;
}

/** Only the field the `common` reducer reads. */
export interface ArticleRef {
  slug: string;
}

export interface ArticleResponse<T extends ArticleRef = ArticleRef> {
  article: T;
}

/** Author shape returned inside articles and by the `/profiles` endpoints. */
export interface Profile {
  username: string;
  bio?: string | null;
  image?: string | null;
  following?: boolean;
}

/** Article as returned by the list endpoints in src/agent.js. */
export interface Article extends ArticleRef {
  title: string;
  description: string;
  body?: string;
  createdAt: string;
  updatedAt?: string;
  tagList: string[];
  favorited: boolean;
  favoritesCount: number;
  author: Profile;
}

export interface ArticlesResponse {
  articles: Article[];
  articlesCount: number;
}

export interface TagsResponse {
  tags: string[];
}

/**
 * React stored the `pager` function itself in the store (`state.articleList.pager`), which
 * NgRx state cannot hold; the equivalent serializable descriptor is resolved back into a
 * request by `ArticlesService.query`.
 */
export type Pager =
  | { type: 'all' }
  | { type: 'feed' }
  | { type: 'byTag'; tag: string };

export interface ErrorResponse {
  errors: { [key: string]: string[] };
}
