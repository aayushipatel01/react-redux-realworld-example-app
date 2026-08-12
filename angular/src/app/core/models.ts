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

export interface ErrorResponse {
  errors: { [key: string]: string[] };
}
