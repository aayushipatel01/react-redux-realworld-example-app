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

/**
 * Only the field the `common` reducer reads; the article feature slice fills in the rest
 * when it is migrated.
 */
export interface Article {
  slug: string;
}

export interface ArticleResponse {
  article: Article;
}

/** The list envelope every `/articles?...` query returns in src/agent.js. */
export interface ArticlesResponse {
  articles: Article[];
  articlesCount: number;
}

/** Shape of `/profiles/:username` as read by src/reducers/profile.js. */
export interface Profile {
  username: string;
  bio?: string | null;
  image?: string | null;
  following?: boolean;
}

export interface ProfileResponse {
  profile: Profile;
}

export interface ErrorResponse {
  errors: { [key: string]: string[] };
}
